//! PostFX shader strips for `dark_edges` (`LARP_DARK_EDGES=0`, screen gradient)
//! and `heat_haze` (`LARP_HEAT_HAZE=0`).
//!
//! The console code is patched before IR translation, and only where a program
//! has the exact instruction pattern; programs with a `by_hash` code rule are
//! left untouched.

use super::Container;
use crate::dxbc::FourCC;
use crate::gfx10::{self, Fields, Operand};
use crate::native::{HwStage, NativeProgram};

/// Which effects a translation leaves out.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct Strips {
    pub gradient: bool,
    pub heat_haze: bool,
}

impl Strips {
    pub fn any(self) -> bool {
        self != Strips::default()
    }
}

thread_local! {
    /// What this thread's translations leave out.
    static STRIPS: std::cell::Cell<Strips> = const {
        std::cell::Cell::new(Strips {
            gradient: false,
            heat_haze: false,
        })
    };
}

/// Runs `f` with `strips` left out of what it translates. The strips before
/// are put back when `f` returns or unwinds.
pub fn with_postfx_strips<R>(strips: Strips, f: impl FnOnce() -> R) -> R {
    struct Restore(Strips);
    impl Drop for Restore {
        fn drop(&mut self) {
            STRIPS.set(self.0);
        }
    }
    let _restore = Restore(STRIPS.replace(strips));
    f()
}

/// The PostFX composite's screen gradient (`LARP_DARK_EDGES=0`): in
/// `PS_Composite*`, top-to-bottom (`0x290`, 16 dwords, lerped on `v5`) and
/// left-to-right (`0x2d0`, lerped on `v4`) gradients are multiplied into the
/// scene colour via six one-word `v_mul_legacy_f32` instructions before the
/// first `s_cbranch_scc1`. Replaces those six multiplies with multiplies by
/// `1.0` so the colour passes through unchanged.
fn find_postfx_gradient_muls(native: &NativeProgram) -> Option<[(usize, u32); 6]> {
    if native.stage != HwStage::Ps {
        return None;
    }
    let insns = gfx10::decode(&native.code).ok()?;
    let load16 = |i: &gfx10::Instruction, at: i32| {
        i.name() == Some("s_buffer_load_dwordx16")
            && matches!(i.fields(native.wave64), Fields::Smem { data: Some(Operand::Scalar { dwords: 16, .. }), offset, .. } if offset == at)
    };
    let start = insns.iter().position(|i| load16(i, 0x290))?;
    let horizontal = start + insns[start..].iter().position(|i| load16(i, 0x2d0))?;
    let end = horizontal
        + insns[horizontal..]
            .iter()
            .position(|i| i.name() == Some("s_cbranch_scc1"))?;
    let last_writer = |k: usize, r: u32| (start..k).rev().find(|&j| writes_vgpr(&insns[j], r));
    let lerp_on = |k: usize, r: u32, uv: u32| {
        last_writer(k, r).is_some_and(
            |j| matches!(insns[j].words.as_slice(), &[w] if w >> 25 == 0x2b && (w >> 9) & 0xff == uv),
        )
    };
    // (vdst, vsrc1, src0 as a VGPR) of a one-word VOP2 v_mul_legacy_f32.
    let mul = |i: &gfx10::Instruction| -> Option<(u32, u32, u32)> {
        let &[w] = i.words.as_slice() else {
            return None;
        };
        let src0 = w & 0x1ff;
        (i.name() == Some("v_mul_legacy_f32") && w >> 25 == 0x07 && src0 >= 256)
            .then(|| ((w >> 17) & 0xff, (w >> 9) & 0xff, src0 - 256))
    };
    let mut firsts: Vec<(usize, u32, u32)> = Vec::new();
    let mut seconds: Vec<(usize, u32, u32, usize)> = Vec::new();
    for k in horizontal..end {
        let Some((d, s1, s0)) = mul(&insns[k]) else {
            continue;
        };
        let pair = [(s0, s1), (s1, s0)];
        if let Some(&(_, c)) = pair
            .iter()
            .find(|&&(g, c)| lerp_on(k, g, 5) && !lerp_on(k, c, 5))
        {
            firsts.push((k, d, c));
        } else if let Some((a, j)) = pair.iter().find_map(|&(a, h)| {
            let j = last_writer(k, a)?;
            (lerp_on(k, h, 4) && firsts.iter().any(|f| f.0 == j)).then_some((a, j))
        }) {
            seconds.push((k, d, a, j));
        }
    }
    if firsts.len() != 3 || seconds.len() != 3 {
        return None;
    }
    let mut paired: Vec<usize> = seconds.iter().map(|s| s.3).collect();
    paired.sort_unstable();
    paired.dedup();
    if paired.len() != 3 {
        return None;
    }
    const ONE: u32 = 0xf2; // the inline constant 1.0
    let op = |vdst: u32, vsrc1: u32| 0x0e00_0000 | (vdst << 17) | (vsrc1 << 9) | ONE;
    let mut out = [(0, 0); 6];
    for (n, (k, d, src)) in firsts
        .iter()
        .copied()
        .chain(seconds.iter().map(|&(k, d, a, _)| (k, d, a)))
        .enumerate()
    {
        out[n] = (insns[k].offset, op(d, src));
    }
    Some(out)
}

/// The local-exposure grid's copy of the screen gradient
/// (`CS_ComputeLuminanceBilateralGrid`). Must match `find_postfx_gradient_muls`
/// so local-exposure brightness matches the un-darkened scene.
fn find_grid_gradient_muls(native: &NativeProgram) -> Option<[(usize, u32); 6]> {
    if native.stage != HwStage::Cs {
        return None;
    }
    let insns = gfx10::decode(&native.code).ok()?;
    let last_writer = |k: usize, r: u32| (0..k).rev().find(|&j| writes_vgpr(&insns[j], r));
    // The register a one-word `v_fmac_f32` that last wrote `r` lerps on.
    let lerp_on = |k: usize, r: u32| {
        last_writer(k, r).and_then(|j| match insns[j].words.as_slice() {
            &[w] if w >> 25 == 0x2b => Some((w >> 9) & 0xff),
            _ => None,
        })
    };
    let sampled = |k: usize, r: u32| {
        last_writer(k, r).is_some_and(|j| insns[j].words.first().is_some_and(|w| w >> 26 == 0x3c))
    };
    let mul = |i: &gfx10::Instruction| -> Option<(u32, u32, u32)> {
        let &[w] = i.words.as_slice() else {
            return None;
        };
        let src0 = w & 0x1ff;
        (i.name() == Some("v_mul_legacy_f32") && w >> 25 == 0x07 && src0 >= 256)
            .then(|| ((w >> 17) & 0xff, (w >> 9) & 0xff, src0 - 256))
    };
    // (index, vdst, colour, lerp register) and (index, vdst, product, its first's index, lerp register).
    let mut firsts: Vec<(usize, u32, u32, u32)> = Vec::new();
    let mut seconds: Vec<(usize, u32, u32, usize, u32)> = Vec::new();
    for k in 0..insns.len() {
        let Some((d, s1, s0)) = mul(&insns[k]) else {
            continue;
        };
        let pair = [(s0, s1), (s1, s0)];
        if let Some((c, x)) = pair
            .iter()
            .find_map(|&(g, c)| Some((c, lerp_on(k, g).filter(|_| sampled(k, c))?)))
        {
            firsts.push((k, d, c, x));
        } else if let Some((a, j, y)) = pair.iter().find_map(|&(a, h)| {
            let j = last_writer(k, a)?;
            firsts.iter().any(|f| f.0 == j).then_some(())?;
            Some((a, j, lerp_on(k, h)?))
        }) {
            seconds.push((k, d, a, j, y));
        }
    }
    if firsts.len() != 3 || seconds.len() != 3 {
        return None;
    }
    let (x, y) = (firsts[0].3, seconds[0].4);
    if x == y || firsts.iter().any(|f| f.3 != x) || seconds.iter().any(|s| s.4 != y) {
        return None;
    }
    let mut paired: Vec<usize> = seconds.iter().map(|s| s.3).collect();
    paired.sort_unstable();
    paired.dedup();
    if paired.len() != 3 {
        return None;
    }
    const ONE: u32 = 0xf2; // the inline constant 1.0
    let op = |vdst: u32, vsrc1: u32| 0x0e00_0000 | (vdst << 17) | (vsrc1 << 9) | ONE;
    let mut out = [(0, 0); 6];
    for (n, (k, d, src)) in firsts
        .iter()
        .map(|&(k, d, c, _)| (k, d, c))
        .chain(seconds.iter().map(|&(k, d, a, _, _)| (k, d, a)))
        .enumerate()
    {
        out[n] = (insns[k].offset, op(d, src));
    }
    Some(out)
}

/// Whether `i` may write VGPR `r` (by encoding; memory loads counted as
/// writing four registers, so that a doubt never makes a match).
fn writes_vgpr(i: &gfx10::Instruction, r: u32) -> bool {
    let Some(&w) = i.words.first() else {
        return false;
    };
    let w1 = i.words.get(1).copied().unwrap_or(0);
    let span = |base: u32, n: u32| (base..base + n).contains(&r);
    if w >> 31 == 0 {
        // VOP2, VOP1 (0x3f; v_readfirstlane writes an SGPR), VOPC (0x3e: VCC).
        return match w >> 25 {
            0x3e => false,
            0x3f => (w >> 9) & 0xff != 2 && (w >> 17) & 0xff == r,
            _ => (w >> 17) & 0xff == r,
        };
    }
    match w >> 26 {
        0x35 => (w >> 16) & 0x3ff >= 0x100 && w & 0xff == r, // VOP3 (compares write SGPRs)
        0x33 => w & 0xff == r,                               // VOP3P
        0x32 => (w >> 18) & 0xff == r,                       // VINTRP
        0x3c => span((w1 >> 8) & 0xff, ((w >> 8) & 0xf).count_ones().max(1)), // MIMG
        0x38 => span((w1 >> 8) & 0xff, 4),                   // MUBUF / MTBUF
        0x36 | 0x37 => span(w1 >> 24, 4),                    // DS, FLAT / GLOBAL
        _ => false,
    }
}

/// The gradient multiplies [`apply`] makes into multiplies by 1.0
/// in `native`: the composite's or the grid's.
fn gradient_muls(native: &NativeProgram) -> Option<[(usize, u32); 6]> {
    find_postfx_gradient_muls(native).or_else(|| find_grid_gradient_muls(native))
}

/// Heat haze (`LARP_HEAT_HAZE=0`) in `PS_EarlyComposite_HeatHaze_*`: turns the
/// conditional distortion guard `s_cbranch_vccnz +rel16` into an unconditional
/// `s_branch +rel16`, exporting clean undistorted UVs.
fn early_composite_heat_haze_branch(native: &NativeProgram) -> Option<(usize, u32)> {
    if native.stage != HwStage::Ps {
        return None;
    }
    let insns = gfx10::decode(&native.code).ok()?;
    insns.windows(11).find_map(|w| {
        let [load, wait, or, cmp, csel, mov_f, vcmp, mov_y, mov_x, andn2, branch] = w else {
            return None;
        };
        if load.name() != Some("s_buffer_load_dwordx2")
            || wait.name() != Some("s_waitcnt")
            || or.name() != Some("s_or_b32")
            || cmp.name() != Some("s_cmp_lg_u32")
            || csel.name() != Some("s_cselect_b32")
            || mov_f.name() != Some("v_mov_b32")
            || vcmp.name() != Some("v_cmp_eq_u32")
            || mov_y.name() != Some("v_mov_b32")
            || mov_x.name() != Some("v_mov_b32")
            || andn2.name() != Some("s_andn2_b64")
            || branch.name() != Some("s_cbranch_vccnz")
        {
            return None;
        }
        let Fields::Smem {
            data: Some(Operand::Scalar { dwords: 2, .. }),
            offset: 0x118,
            ..
        } = load.fields(native.wave64)
        else {
            return None;
        };
        let &[word] = branch.words.as_slice() else {
            return None;
        };
        let rel = word & 0xffff;
        if word >> 16 != 0xbf87 || rel == 0 || rel >= 0x8000 {
            return None;
        }
        Some((branch.offset, 0xbf82_0000 | rel))
    })
}

/// Heat haze (`LARP_HEAT_HAZE=0`) in `CS_ApplyDiffusionInScattering_HeatHaze`
/// and `CS_IndirectApplyDiffusionInScattering_HeatHaze`: forces every active
/// lane into the zero-haze branch while leaving atmospheric scattering intact.
fn scattering_heat_haze_guard(native: &NativeProgram) -> Option<(usize, u32)> {
    const THRESHOLD: u32 = 0x3727_c5ac; // 1e-5f heat-haze amplitude threshold
    const NOP: u32 = 0xbf80_0000;
    if native.stage != HwStage::Cs {
        return None;
    }
    let insns = gfx10::decode(&native.code).ok()?;
    let has_threshold = insns.iter().any(|i| {
        i.name() == Some("v_cmpx_lt_f32") && matches!(i.words.as_slice(), [_, THRESHOLD])
    });
    if !has_threshold {
        return None;
    }
    insns.windows(6).find_map(|w| {
        let [guard, skip_if, zero, wait, flip, skip_else] = w else {
            return None;
        };
        if skip_if.name() != Some("s_cbranch_execz")
            || skip_if.words.first().copied() != Some(0xbf88_0002)
            || zero.name() != Some("v_mov_b32")
            || !matches!(zero.words.as_slice(), &[z] if z & 0xfe01_ffff == 0x7e00_0280)
            || wait.name() != Some("s_waitcnt")
            || flip.name() != Some("s_andn2_b64")
            || skip_else.name() != Some("s_cbranch_execz")
        {
            return None;
        }
        let &[else_w] = skip_else.words.as_slice() else {
            return None;
        };
        let rel = else_w & 0xffff;
        if else_w >> 16 != 0xbf88 || rel < 0x100 || rel >= 0x8000 {
            return None;
        }
        let &[gw] = guard.words.as_slice() else {
            return None;
        };
        if guard.name() == Some("s_and_saveexec_b64") && gw & 0xff80_ffff == 0xbe80_246a {
            let sdst = (gw >> 16) & 0x7f;
            // s_mov_b64 s[sdst:sdst+1], exec (preserves vcc and keeps all active lanes in `if`)
            return Some((guard.offset, 0xbe80_047e | (sdst << 16)));
        }
        if guard.name() == Some("v_cmpx_eq_u32") && gw & 0xfffe_00ff == 0x7da4_0080 {
            return Some((guard.offset, NOP));
        }
        None
    })
}

/// Heat haze patch for either early-composite pixel shaders or atmospheric
/// scattering compute shaders.
fn heat_haze_patch(native: &NativeProgram) -> Option<(usize, u32)> {
    early_composite_heat_haze_branch(native).or_else(|| scattering_heat_haze_guard(native))
}

/// Whether a code rule by hash applies to `native` on this host.
fn ruled(native: &NativeProgram) -> bool {
    super::by_hash::code_rules(&native.code).next().is_some()
}

/// Every word `strips` changes in `native`: byte offset and replacement.
fn patches(native: &NativeProgram, strips: Strips) -> Vec<(usize, u32)> {
    let mut out = Vec::new();
    if !strips.any() || ruled(native) {
        return out;
    }
    if strips.gradient {
        out.extend(gradient_muls(native).into_iter().flatten());
    }
    if strips.heat_haze {
        out.extend(heat_haze_patch(native));
    }
    out
}

/// Patches `native` with what [`with_postfx_strips`] asks.
pub(super) fn apply(native: &mut NativeProgram) {
    let found = patches(native, STRIPS.get());
    for &(at, word) in &found {
        native.code[at..at + 4].copy_from_slice(&word.to_le_bytes());
    }
}

/// Which of `asked` change something in the program of `container`.
pub fn postfx_strips_for(container: &[u8], asked: Strips) -> Strips {
    const GRID: &[u8] = b"ComputeLuminanceBilateralGrid";
    let none = Strips::default();
    let composite = container.len() <= 16_384 && container.windows(9).any(|w| w == b"Composite");
    let grid = asked.gradient
        && container.len() <= 65_536
        && container.windows(GRID.len()).any(|w| w == GRID);
    let heat_haze = asked.heat_haze
        && container.len() <= 16_384
        && container.windows(8).any(|w| w == b"HeatHaze");
    if !asked.any() || (!composite && !grid && !heat_haze) {
        return none;
    }
    let Ok(c) = Container::parse(container) else {
        return none;
    };
    let Some(dxil) = c.part(FourCC::DXIL) else {
        return none;
    };
    let Ok(programs) = crate::native_programs(dxil.data) else {
        return none;
    };
    let has =
        |find: &dyn Fn(&NativeProgram) -> bool| programs.iter().filter(|p| !ruled(p)).any(find);
    Strips {
        gradient: asked.gradient
            && has(&|p| {
                composite && find_postfx_gradient_muls(p).is_some()
                    || grid && find_grid_gradient_muls(p).is_some()
            }),
        heat_haze: heat_haze && has(&|p| heat_haze_patch(p).is_some()),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const ENDPGM: u32 = 0xbf81_0000;
    const NOP: u32 = 0xbf80_0000;
    const WAIT: u32 = 0xbf8c_0000;
    const SCC1: u32 = 0xbf85_0000;
    const GRADIENT: Strips = Strips { gradient: true, heat_haze: false };
    const HEAT_HAZE: Strips = Strips { gradient: false, heat_haze: true };
    const ALL: Strips = Strips { gradient: true, heat_haze: true };

    fn program(stage: HwStage, words: &[u32]) -> NativeProgram {
        NativeProgram {
            stage,
            wave64: true,
            vgprs: 64,
            layout: Vec::new(),
            used: Vec::new(),
            io: Default::default(),
            code: words.iter().flat_map(|w| w.to_le_bytes()).collect(),
        }
    }

    fn load(op: u32, sdata: u32, offset: u32) -> [u32; 2] {
        [0xf400_0000 | op << 18 | sdata << 6, 0xfa00_0000 | offset]
    }

    fn vop2(op: u32, vdst: u32, src0: u32, vsrc1: u32) -> u32 {
        op << 25 | vdst << 17 | vsrc1 << 9 | (256 + src0)
    }

    fn composite() -> NativeProgram {
        let mut words = load(12, 16, 0x290).to_vec();
        words.extend(load(12, 32, 0x2d0));
        words.push(WAIT);
        for c in 0..3 {
            words.push(vop2(43, 10 + c, 20, 5));
            words.push(vop2(43, 13 + c, 21, 4));
        }
        for c in 0..3 {
            words.push(vop2(7, 30 + c, 10 + c, c));
            words.push(vop2(7, 33 + c, 30 + c, 13 + c));
        }
        words.extend([SCC1, ENDPGM]);
        program(HwStage::Ps, &words)
    }

    fn grid() -> NativeProgram {
        let mut words = vec![0xf080_0708, 0x0000_0008, WAIT];
        for c in 0..3 {
            words.push(vop2(43, 10 + c, 20, 40));
            words.push(vop2(43, 13 + c, 21, 41));
        }
        for c in 0..3 {
            words.push(vop2(7, 30 + c, 10 + c, c));
            words.push(vop2(7, 33 + c, 30 + c, 13 + c));
        }
        words.push(ENDPGM);
        program(HwStage::Cs, &words)
    }

    fn names(p: &NativeProgram, at: &[(usize, u32)]) -> Vec<&'static str> {
        let insns = gfx10::decode(&p.code).unwrap();
        at.iter()
            .map(|&(a, _)| {
                insns.iter().find(|i| i.offset == a).unwrap().name().unwrap()
            })
            .collect()
    }

    #[test]
    fn the_gradient_multiplies_become_multiplies_by_one() {
        for mut p in [composite(), grid()] {
            let found = patches(&p, GRADIENT);
            assert_eq!(found.len(), 6);
            assert_eq!(names(&p, &found), ["v_mul_legacy_f32"; 6]);
            assert!(found.iter().all(|&(_, w)| w & 0x1ff == 0xf2));
            let sources: Vec<u32> = found.iter().map(|&(_, w)| (w >> 9) & 0xff).collect();
            assert_eq!(sources, [0, 1, 2, 30, 31, 32]);
            with_postfx_strips(GRADIENT, || apply(&mut p));
            for &(at, w) in &found {
                assert_eq!(p.code[at..at + 4], w.to_le_bytes());
            }
            assert_eq!(names(&p, &found), ["v_mul_legacy_f32"; 6]);
        }
    }

    #[test]
    fn with_postfx_strips_restores_on_unwind() {
        let unwound = std::panic::catch_unwind(|| {
            with_postfx_strips(ALL, || -> usize { panic!("a translation that panics") })
        });
        assert!(unwound.is_err());
        assert_eq!(STRIPS.get(), Strips::default());
        with_postfx_strips(GRADIENT, || {
            with_postfx_strips(HEAT_HAZE, || assert_eq!(STRIPS.get(), HEAT_HAZE));
            assert_eq!(STRIPS.get(), GRADIENT);
        });
    }

    #[test]
    fn heat_haze_guards_skip_only_when_asked() {
        let padded = |stage: HwStage, head: &[u32], skip: usize| {
            let mut words = head.to_vec();
            words.resize(words.len() + skip, NOP);
            words.push(ENDPGM);
            program(stage, &words)
        };

        let mut ps = padded(
            HwStage::Ps,
            &[
                0xf424_0016,
                0xfa00_0118,
                WAIT,
                0x8800_0100,
                0xbf07_8000,
                0x8500_80c1,
                0x7e0a_0200,
                0x7d84_0ac1,
                0x7e0a_0302,
                0x7e0e_0300,
                0x8aea_6a7e,
                0xbf87_012a,
            ],
            0x12a,
        );
        assert!(patches(&ps, Strips { heat_haze: false, ..ALL }).is_empty());
        let found = patches(&ps, HEAT_HAZE);
        assert_eq!(found, [(44, 0xbf82_012a)]);
        with_postfx_strips(HEAT_HAZE, || apply(&mut ps));
        assert_eq!(names(&ps, &found), ["s_branch"]);

        let mut cs_direct = padded(
            HwStage::Cs,
            &[
                0xbeca_246a,
                0xbf88_0002,
                0x7e12_0280,
                0xbf8c_3f70,
                0x8afe_7e4a,
                0xbf88_015e,
                0x7c22_24ff,
                0x3727_c5ac,
            ],
            0x15e,
        );
        assert!(patches(&cs_direct, Strips { heat_haze: false, ..ALL }).is_empty());
        let found = patches(&cs_direct, HEAT_HAZE);
        assert_eq!(found, [(0, 0xbeca_047e)]);
        with_postfx_strips(HEAT_HAZE, || apply(&mut cs_direct));
        assert_eq!(names(&cs_direct, &found), ["s_mov_b64"]);

        let mut cs_indirect = padded(
            HwStage::Cs,
            &[
                0x7da4_1080,
                0xbf88_0002,
                0x7e14_0280,
                0xbf8c_3f70,
                0x8afe_7e4a,
                0xbf88_015d,
                0x7c22_26ff,
                0x3727_c5ac,
            ],
            0x15d,
        );
        assert!(patches(&cs_indirect, Strips { heat_haze: false, ..ALL }).is_empty());
        let found = patches(&cs_indirect, HEAT_HAZE);
        assert_eq!(found, [(0, NOP)]);
        with_postfx_strips(HEAT_HAZE, || apply(&mut cs_indirect));
        assert_eq!(names(&cs_indirect, &found), ["s_nop"]);
    }
}
