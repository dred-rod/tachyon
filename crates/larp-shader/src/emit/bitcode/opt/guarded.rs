//! Recover structured fast-skip branches around expensive private lighting,
//! shadow, and material dependency cones feeding one or more `Select` ops in
//! compute shaders.
//!
//! Adapted from VODKA Continued (`guarded.rs`, @frizzynero / Whiskey v0.1.1)
//! to Tachyon's `OptContext` + `PassConfig` pipeline.
//!
//! Safety invariants:
//! - Only pure ALU/math intrinsics and explicit-LOD read-only resource loads
//!   move into the gated arm.
//! - Implicit-LOD `Sample`/`SampleBias`/`SampleCmp`, derivatives, quad ops,
//!   wave ops, UAV/memory stores, atomics, barriers, and `discard` are never
//!   moved and act as hard collection fences.
//! - Dynamic wave skipping (`dx.op.waveAnyTrue(113, pred)`) runs only in
//!   compute shaders (never in pixel shaders, preserving helper lanes and
//!   screen-space derivatives). Inside `arm`, exact per-lane `Select(cond, t, f)`
//!   is preserved so mixed waves produce bit-identical results.

use crate::det::HashMap;

use super::{
    Attr, Bin, Effect, Inst, Module, Op, Term, TypeDef, V, for_each_operand, successors,
};

/// Weighted cost thresholds for hoisting a private dependency cone into a branch.
const WAVE_SKIP_MIN_COST: u32 = 24;
const WAVE_SKIP_MIN_PURE_INSTS: usize = 18;
const MAX_GROUP_SELECTS: usize = 16;
const MAX_SCAN_BACK: usize = 192;
const MAX_GATES_PER_SHADER: usize = 16;
const MAX_BLOCKS_FOR_GATING: usize = 2048;

struct Gate {
    condition: V,
    take_true: bool,
    start: usize,
    end: usize,
    moved: Vec<u32>,
}

#[derive(Clone, Copy)]
struct ConeStats {
    cost: u32,
    tex_ops: u32,
    mem_ops: u32,
    insts: usize,
}

fn env_off(name: &str) -> bool {
    std::env::var(name).ok().as_deref().map(str::trim).is_some_and(|v| {
        v == "0" || v.eq_ignore_ascii_case("off") || v.eq_ignore_ascii_case("false")
    })
}

pub(crate) fn wave_fast_skip_enabled() -> bool {
    static ON: std::sync::OnceLock<bool> = std::sync::OnceLock::new();
    *ON.get_or_init(|| !env_off("LARP_WAVE_FAST_SKIP"))
}

pub(crate) fn lighting_gates_enabled() -> bool {
    static ON: std::sync::OnceLock<bool> = std::sync::OnceLock::new();
    *ON.get_or_init(|| !env_off("LARP_LIGHTING_GATES") && wave_fast_skip_enabled())
}

impl Module {
    /// Wrap expensive private compute dependency cones feeding `Select` groups
    /// in `dx.op.waveAnyTrue(113, pred)` fast-skip branches.
    /// Returns the number of gates inserted.
    pub(crate) fn guard_material_work_compute(&mut self) -> usize {
        if !lighting_gates_enabled()
            || self.pixel
            || self.blocks.is_empty()
            || self.blocks.len() > MAX_BLOCKS_FOR_GATING
        {
            return 0;
        }
        let effects = self.effects();
        let mut uses = vec![0usize; self.insts.len()];
        for block in &self.blocks {
            for &id in block.phis.iter().chain(&block.body) {
                for_each_operand(&self.insts[id as usize].op, |v| {
                    if let V::Inst(i) = v {
                        uses[i as usize] += 1;
                    }
                });
            }
            if let Some(Term::CondBr(V::Inst(i), ..)) = block.term {
                uses[i as usize] += 1;
            }
        }

        let mut remaining = MAX_GATES_PER_SHADER;
        let mut inserted = 0usize;
        let orig_blocks = self.blocks.len();
        for b in 0..orig_blocks {
            if remaining == 0 {
                break;
            }
            if self.blocks[b].term.is_none() {
                continue;
            }
            let body = &self.blocks[b].body;
            let mut best: Option<(u32, Gate)> = None;
            let mut start = 0;
            while start < body.len() {
                let Op::Select(cond @ V::Inst(_), _, _) = self.insts[body[start] as usize].op else {
                    start += 1;
                    continue;
                };
                let mut end = start + 1;
                while end < body.len()
                    && end - start < MAX_GROUP_SELECTS
                    && matches!(self.insts[body[end] as usize].op, Op::Select(c, ..) if c == cond)
                {
                    end += 1;
                }
                let types_ok = body[start..end].iter().all(|&id| {
                    matches!(
                        self.types[self.insts[id as usize].ty.0 as usize],
                        TypeDef::Int(32) | TypeDef::Int(1) | TypeDef::Float
                    )
                });
                if types_ok {
                    for take_true in [true, false] {
                        if let Some((moved, stats)) = self.private_material_arm(
                            body,
                            start,
                            end,
                            take_true,
                            &uses,
                            &effects,
                        ) {
                            if best.as_ref().is_none_or(|(c, _)| stats.cost > *c) {
                                best = Some((
                                    stats.cost,
                                    Gate {
                                        condition: cond,
                                        take_true,
                                        start,
                                        end,
                                        moved,
                                    },
                                ));
                            }
                        }
                    }
                }
                start = end;
            }
            if let Some((_, gate)) = best {
                self.split_material_arm(b, gate);
                remaining -= 1;
                inserted += 1;
            }
        }
        inserted
    }

    /// Returns `(cost, is_tex, is_mem)` if `id` is a side-effect-free,
    /// derivative-free, wave-independent operation safe to move into a
    /// guarded branch arm. Returns `None` for any disallowed operation.
    fn safe_speculative_op(&self, id: u32, effects: &[Effect]) -> Option<(u32, bool, bool)> {
        if matches!(self.class(effects, id), Effect::Writes | Effect::Lanes) {
            return None;
        }
        match &self.insts[id as usize].op {
            Op::Bin(Bin::SDiv | Bin::UDiv | Bin::URem, ..) => Some((2, false, false)),
            Op::Bin(..) | Op::Cast(..) | Op::Cmp(..) | Op::Extract(..) | Op::Select(..) => {
                Some((1, false, false))
            }
            Op::Call(f, args) => {
                let name = self.funcs[*f as usize].name.as_str();
                if name.starts_with("dx.op.textureLoad.")
                    || name.starts_with("dx.op.sampleLevel.")
                    || name.starts_with("dx.op.sampleCmpLevelZero.")
                    || name.starts_with("dx.op.textureGather.")
                    || name.starts_with("dx.op.textureGatherCmp.")
                {
                    return Some((10, true, true));
                }
                if name.starts_with("dx.op.rawBufferLoad.") || name.starts_with("dx.op.bufferLoad.")
                {
                    return Some((4, false, true));
                }
                if name.starts_with("dx.op.cbufferLoadLegacy.")
                    || name.starts_with("dx.op.cbufferLoad.")
                {
                    return Some((2, false, true));
                }
                if matches!(
                    name,
                    "dx.op.createHandleFromBinding"
                        | "dx.op.createHandleFromHeap"
                        | "dx.op.annotateHandle"
                        | "dx.op.getDimensions"
                ) {
                    return Some((1, false, false));
                }
                if matches!(
                    name,
                    "dx.op.dot2.f32"
                        | "dx.op.dot3.f32"
                        | "dx.op.dot4.f32"
                        | "dx.op.tertiary.f32"
                ) {
                    return Some((2, false, false));
                }
                if name == "dx.op.unary.f32" {
                    let code = args.first().and_then(|&v| self.int_k(v)).map(|(_, k)| k);
                    if matches!(code, Some(83..=86)) {
                        return None;
                    }
                    let cost = if matches!(code, Some(12..=25)) { 2 } else { 1 };
                    return Some((cost, false, false));
                }
                if matches!(
                    name,
                    "dx.op.binary.f32"
                        | "dx.op.unary.i32"
                        | "dx.op.binary.i32"
                        | "dx.op.tertiary.i32"
                        | "dx.op.unaryBits.i32"
                        | "dx.op.isSpecialFloat.f32"
                        | "dx.op.legacyF16ToF32"
                        | "dx.op.legacyF32ToF16"
                        | "dx.op.makeDouble"
                        | "dx.op.splitDouble"
                ) {
                    return Some((1, false, false));
                }
                None
            }
            _ => None,
        }
    }

    fn private_material_arm(
        &self,
        body: &[u32],
        start: usize,
        end: usize,
        take_true: bool,
        uses: &[usize],
        effects: &[Effect],
    ) -> Option<(Vec<u32>, ConeStats)> {
    let mut needed: HashMap<u32, usize> = HashMap::default();
        for &id in &body[start..end] {
            let Op::Select(_, t, f) = self.insts[id as usize].op else {
                return None;
            };
            if [t, f]
                .iter()
                .any(|v| matches!(v, V::Inst(i) if body[start..end].contains(i)))
            {
                return None;
            }
            let chosen = if take_true { t } else { f };
            if let V::Inst(src) = chosen {
                *needed.entry(src).or_default() += 1;
            }
        }
        if needed.is_empty() {
            return None;
        }
        let mut moved = Vec::new();
        let mut cost = 0u32;
        let mut tex_ops = 0u32;
        let mut mem_ops = 0u32;
        for &id in body[..start].iter().rev().take(MAX_SCAN_BACK) {
            let Some((op_cost, is_tex, is_mem)) = self.safe_speculative_op(id, effects) else {
                break;
            };
            if needed.get(&id) != Some(&uses[id as usize]) {
                continue;
            }
            moved.push(id);
            cost = cost.saturating_add(op_cost);
            tex_ops += u32::from(is_tex);
            mem_ops += u32::from(is_mem);
            for_each_operand(&self.insts[id as usize].op, |v| {
                if let V::Inst(src) = v {
                    *needed.entry(src).or_default() += 1;
                }
            });
        }
        let stats = ConeStats {
            cost,
            tex_ops,
            mem_ops,
            insts: moved.len(),
        };
        let worthwhile = stats.cost >= WAVE_SKIP_MIN_COST
            && (stats.tex_ops >= 1
                || stats.mem_ops >= 3
                || stats.insts >= WAVE_SKIP_MIN_PURE_INSTS);
        if !worthwhile {
            return None;
        }
        moved.reverse();
        Some((moved, stats))
    }

    fn split_material_arm(&mut self, b: usize, gate: Gate) {
        let arm = self.new_block();
        let join = self.new_block();
        let mut body = std::mem::take(&mut self.blocks[b].body);
        self.blocks[join].body = body.split_off(gate.end);
        let selects = body.split_off(gate.start);
        let mut moving = gate.moved.iter().copied().peekable();
        body.retain(|id| moving.next_if_eq(id).is_none());
        self.blocks[b].body = body;
        self.blocks[arm].body = gate.moved;

        let term = self.blocks[b].term.take();
        for &succ in successors(term).iter() {
            for &phi in &self.blocks[succ].phis {
                if let Op::Phi(ref mut incoming) = self.insts[phi as usize].op {
                    for (_, pred) in incoming {
                        if *pred == b {
                            *pred = join;
                        }
                    }
                }
            }
        }
        self.blocks[join].term = term;
        self.blocks[arm].term = Some(Term::Br(join));

        let i1_ty = self.int(1);
        let i32_ty = self.int(32);
        let vote_pred = if gate.take_true {
            gate.condition
        } else {
            let true_v = self.bool(true);
            let not_id = self.insts.len() as u32;
            self.insts.push(Inst {
                ty: i1_ty,
                op: Op::Bin(Bin::Xor, gate.condition, true_v, 0),
            });
            self.blocks[b].body.push(not_id);
            V::Inst(not_id)
        };
        let sig = self.func_ty(i1_ty, vec![i32_ty, i1_ty]);
        self.ptr(sig);
        let V::Func(f_any) =
            self.function("dx.op.waveAnyTrue", sig, Some(Attr::NoUnwind), false)
        else {
            unreachable!()
        };
        let op_any = self.i32(113);
        let any_id = self.insts.len() as u32;
        self.insts.push(Inst {
            ty: i1_ty,
            op: Op::Call(f_any, vec![op_any, vote_pred]),
        });
        self.blocks[b].body.push(any_id);
        self.blocks[b].term = Some(Term::CondBr(V::Inst(any_id), arm, join));

        for &id in &selects {
            let ty = self.insts[id as usize].ty;
            let Op::Select(cond, t, f) = self.insts[id as usize].op else {
                unreachable!()
            };
            let bypass = if gate.take_true { f } else { t };
            let arm_sel_id = self.insts.len() as u32;
            self.insts.push(Inst {
                ty,
                op: Op::Select(cond, t, f),
            });
            self.blocks[arm].body.push(arm_sel_id);
            self.insts[id as usize].op = Op::Phi(vec![(V::Inst(arm_sel_id), arm), (bypass, b)]);
        }
        self.blocks[join].phis = selects;
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::emit::bitcode::pred;

    /// One block with a lane condition, `chain_len` pure i32 additions and a
    /// Select whose chosen operand is the end of that chain.
    fn module_with_cone(chain_len: usize, cone_on_true: bool, pixel: bool) -> (Module, usize, V) {
        let mut m = Module::default();
        m.pixel = pixel;
        let b = m.new_block();
        let one = m.i32(1);
        let zero = m.i32(0);
        let cond = m.cmp(b, pred::NE, one, zero);
        let mut value = m.bin(b, Bin::Add, one, one);
        for _ in 1..chain_len {
            value = m.bin(b, Bin::Add, value, one);
        }
        if cone_on_true {
            m.select(b, cond, value, zero);
        } else {
            m.select(b, cond, zero, value);
        }
        m.terminate(b, Term::Ret);
        (m, b, cond)
    }

    #[test]
    fn a_cheap_pure_cone_is_not_gated() {
        let (mut m, b, _) = module_with_cone(17, true, false);
        let instructions = m.insts.len();
        let body = m.blocks[b].body.clone();
        assert_eq!(m.guard_material_work_compute(), 0);
        assert_eq!(m.blocks.len(), 1);
        assert_eq!(m.insts.len(), instructions);
        assert_eq!(m.blocks[b].body, body);
        assert!(matches!(m.blocks[b].term, Some(Term::Ret)));
    }

    #[test]
    fn an_expensive_pure_cone_moves_into_one_wave_skip_arm() {
        let (mut m, b, _) = module_with_cone(24, true, false);
        let select = *m.blocks[b].body.last().expect("the Select");
        assert_eq!(m.guard_material_work_compute(), 1);
        assert_eq!(m.blocks.len(), 3, "the gate adds an arm and a join");
        let (arm, join) = match m.blocks[b].term {
            Some(Term::CondBr(V::Inst(vote), arm, join)) => {
                let Op::Call(f, args) = &m.insts[vote as usize].op else {
                    panic!("the branch condition is not a call")
                };
                assert_eq!(m.funcs[*f as usize].name, "dx.op.waveAnyTrue");
                assert_eq!(args.len(), 2);
                (arm, join)
            }
            _ => panic!("the block did not end in the wave-vote branch"),
        };
        assert_eq!(arm, 1);
        assert_eq!(join, 2);
        let arm_body = &m.blocks[arm].body;
        assert_eq!(arm_body.len(), 25, "the whole cone and the arm's Select are behind the vote");
        assert!(arm_body[..24].iter().all(|&id| matches!(m.insts[id as usize].op, Op::Bin(Bin::Add, _, _, _))));
        assert!(matches!(m.insts[*arm_body.last().unwrap() as usize].op, Op::Select(..)));
        assert_eq!(m.blocks[join].phis, vec![select]);
        assert!(matches!(&m.insts[select as usize].op, Op::Phi(incoming) if incoming.len() == 2));
    }

    #[test]
    fn a_false_arm_gate_inverts_its_vote_and_pixel_shaders_are_never_gated() {
        let (mut m, b, cond) = module_with_cone(24, false, false);
        assert_eq!(m.guard_material_work_compute(), 1);
        let Some(Term::CondBr(V::Inst(vote), _, _)) = &m.blocks[b].term else {
            panic!("no wave-vote branch was inserted")
        };
        let Op::Call(_, args) = &m.insts[*vote as usize].op else { panic!() };
        let inverted = args[1];
        assert!(matches!(
            inverted,
            V::Inst(id) if matches!(m.insts[id as usize].op, Op::Bin(Bin::Xor, V::Inst(c), _, _) if V::Inst(c) == cond)
        ));

        let (mut pixel, pixel_block, _) = module_with_cone(24, true, true);
        let instructions = pixel.insts.len();
        let blocks = pixel.blocks.len();
        assert_eq!(pixel.guard_material_work_compute(), 0);
        assert_eq!(pixel.blocks.len(), blocks);
        assert_eq!(pixel.insts.len(), instructions);
        assert!(matches!(pixel.blocks[pixel_block].term, Some(Term::Ret)));
    }
}
