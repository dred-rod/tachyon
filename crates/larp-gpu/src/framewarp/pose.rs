use super::Input;
use crate::dlssfg::{View, perspective_lh, single};

type V3 = [f64; 3];
type Q = [f64; 4];

fn dot<const N: usize>(a: [f64; N], b: [f64; N]) -> f64 {
    a.into_iter().zip(b).map(|(a, b)| a * b).sum()
}

fn xyz(row: [f64; 4]) -> V3 {
    [row[0], row[1], row[2]]
}

fn cross(a: V3, b: V3) -> V3 {
    [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    ]
}

fn difference(a: V3, b: V3) -> V3 {
    std::array::from_fn(|i| a[i] - b[i])
}

fn axis_rotation(v: V3, axis: V3, angle: f64) -> V3 {
    let (s, c) = angle.sin_cos();
    let perp = cross(axis, v);
    let along = dot(axis, v) * (1.0 - c);
    std::array::from_fn(|i| c * v[i] + s * perp[i] + along * axis[i])
}

fn normalize(q: Q) -> Q {
    let n = dot(q, q).sqrt();
    q.map(|x| x / n)
}

fn quaternion(view: View) -> Q {
    // Basis vectors are rows in our view; extracting a quaternion uses the
    // equivalent column-vector rotation. Flip the left-handed forward axis.
    let [x, y, z, _] = view.to_world.map(xyz);
    let m = [
        [x[0], y[0], -z[0]],
        [x[1], y[1], -z[1]],
        [x[2], y[2], -z[2]],
    ];
    let trace = m[0][0] + m[1][1] + m[2][2];
    if trace > 0.0 {
        let s = (1.0 + trace).sqrt() * 2.0;
        return normalize([
            (m[2][1] - m[1][2]) / s,
            (m[0][2] - m[2][0]) / s,
            (m[1][0] - m[0][1]) / s,
            s * 0.25,
        ]);
    }
    let i = (0..3).max_by(|&i, &j| m[i][i].total_cmp(&m[j][j])).unwrap();
    let (j, k) = ((i + 1) % 3, (i + 2) % 3);
    let s = (1.0 + m[i][i] - m[j][j] - m[k][k]).sqrt() * 2.0;
    let mut q = [0.0; 4];
    q[i] = s * 0.25;
    q[j] = (m[j][i] + m[i][j]) / s;
    q[k] = (m[k][i] + m[i][k]) / s;
    q[3] = (m[k][j] - m[j][k]) / s;
    normalize(q)
}

fn slerp(a: Q, mut b: Q, t: f64) -> Q {
    let mut cosine = dot(a, b);
    if cosine < 0.0 {
        b = b.map(|v| -v);
        cosine = -cosine;
    }
    if cosine > 0.9995 {
        return normalize(std::array::from_fn(|i| a[i] + t * (b[i] - a[i])));
    }
    let theta = cosine.clamp(-1.0, 1.0).acos();
    let (a_weight, b_weight) = (
        ((1.0 - t) * theta).sin() / theta.sin(),
        (t * theta).sin() / theta.sin(),
    );
    std::array::from_fn(|i| a[i] * a_weight + b[i] * b_weight)
}

fn rotate(q: Q, v: V3) -> V3 {
    let axis = xyz(q);
    let uv = cross(axis, v);
    let uuv = cross(axis, uv);
    std::array::from_fn(|i| v[i] + 2.0 * (q[3] * uv[i] + uuv[i]))
}

fn with_basis(mut view: View, basis: [V3; 3], pos: V3) -> View {
    let [right, up, forward] = basis;
    view.to_world = [
        [right[0], right[1], right[2], 0.0],
        [up[0], up[1], up[2], 0.0],
        [forward[0], forward[1], forward[2], 0.0],
        [pos[0], pos[1], pos[2], 1.0],
    ];
    view.from_world = [
        [right[0], up[0], forward[0], 0.0],
        [right[1], up[1], forward[1], 0.0],
        [right[2], up[2], forward[2], 0.0],
        [-dot(pos, right), -dot(pos, up), -dot(pos, forward), 1.0],
    ];
    view
}

fn interpolate(a: View, b: View, t: f64, inverted: bool) -> View {
    let q = slerp(quaternion(a), quaternion(b), t);
    let basis = [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, -1.0]].map(|axis| rotate(q, axis));
    let (a_pos, b_pos) = (xyz(a.to_world[3]), xyz(b.to_world[3]));
    let pos = std::array::from_fn(|i| a_pos[i] + t * (b_pos[i] - a_pos[i]));
    let mut view = with_basis(b, basis, pos);
    let lerp = |a: f32, b: f32| f64::from(a) + t * (f64::from(b) - f64::from(a));
    let fov = lerp(a.fov, b.fov);
    let aspect = lerp(a.aspect, b.aspect);
    if let Some((p, inv, far)) = perspective_lh(
        lerp(a.near, b.near),
        lerp(a.far, b.far),
        fov,
        aspect,
        inverted,
    ) {
        (
            view.to_clip,
            view.from_clip,
            view.far,
            view.fov,
            view.aspect,
        ) = (p, inv, far, fov as f32, aspect as f32);
    }
    view
}

fn recenter(view: View, pos: V3) -> View {
    let [r, u, f, _] = view.to_world.map(xyz);
    with_basis(view, [r, u, f], pos)
}

/// Radial deadzone + gentle quadratic curve for analog stick input (VODKA).
fn stick_curve([x, y]: [f64; 2]) -> [f64; 2] {
    const DEADZONE: f64 = 0.12;
    let mag = x.hypot(y);
    if mag <= DEADZONE || !mag.is_finite() {
        return [0.0; 2];
    }
    let norm = ((mag - DEADZONE) / (1.0 - DEADZONE)).min(1.0);
    let shaped = norm * (0.45 + 0.55 * norm);
    let scale = shaped / mag;
    [x * scale, y * scale]
}

fn stick_lead(now: [f64; 2], tick: [f64; 2], omega: [f64; 2], elapsed: f64) -> [f64; 2] {
    let now = stick_curve(now);
    let tick = stick_curve(tick);
    if dot(now, tick) <= 0.0 {
        return [0.0; 2];
    }
    let ratio = (now[0].hypot(now[1]) / tick[0].hypot(tick[1]).max(0.10)).min(1.35);
    let gate = now[0].abs() > 2.5 * now[1].abs() && omega[1].abs() < 5.0_f64.to_radians();
    [
        omega[0] * ratio * elapsed,
        if gate {
            0.0
        } else {
            omega[1] * ratio * elapsed
        },
    ]
}

/// Smooth fade of predicted turn by angular speed (rad/s): none under 1 deg/s,
/// full from 4 deg/s, smoothstep between (VODKA Build 21).
fn slow_fade(speed: f64) -> f64 {
    let t = ((speed.to_degrees() - 1.0) / 3.0).clamp(0.0, 1.0);
    t * t * (3.0 - 2.0 * t)
}

#[derive(Clone, Copy)]
pub(crate) struct Stamp {
    pub view: View,
    pub input: Input,
}

#[derive(Clone, Copy)]
pub(crate) struct Motion {
    pub earlier: Stamp,
    pub current: Stamp,
    pub omega: [f64; 2],
    pub cut: bool,
}

impl Motion {
    pub fn new(earlier: Stamp, current: Stamp, filtered: &mut [f64; 2], reset: bool) -> Self {
        let a = earlier.view;
        let b = current.view;
        let (f0, f1) = (xyz(a.to_world[2]), xyz(b.to_world[2]));
        let diff = difference(xyz(b.to_world[3]), xyz(a.to_world[3]));
        let dt = current.input.time_us.saturating_sub(earlier.input.time_us) as f64 / 1e6;
        let cut = reset
            || !(0.001..=0.150).contains(&dt)
            || !earlier.input.gameplay
            || !current.input.gameplay
            || earlier.input.first_person != current.input.first_person
            || dot(diff, diff) > 2.5 * 2.5
            || (a.fov - b.fov).abs() > 3.0_f32.to_radians()
            || dot(f0, f1) < 25.0_f64.to_radians().cos();
        if cut {
            *filtered = [0.0; 2];
        } else {
            let yaw = cross(f0, f1)[2].atan2(f0[0] * f1[0] + f0[1] * f1[1]);
            let pitch = f1[2].clamp(-1.0, 1.0).asin() - f0[2].clamp(-1.0, 1.0).asin();
            let raw = [yaw / dt, pitch / dt];
            let speed = raw[0].hypot(raw[1]).to_degrees();
            let blend = ((speed - 15.0) / 65.0).clamp(0.0, 1.0);
            let tau = (0.180 * (1.0 - blend) + dt * blend).max(dt);
            let alpha = 1.0 - (-dt / tau).exp();
            for (filtered, raw) in filtered.iter_mut().zip(raw) {
                let deadzone = ((raw.abs().to_degrees() - 2.5) / 2.5).clamp(0.0, 1.0);
                *filtered += (raw * deadzone - *filtered) * alpha;
            }
        }
        Self {
            earlier,
            current,
            omega: *filtered,
            cut,
        }
    }

    pub(super) fn predict(
        &self,
        now: Input,
        t: f64,
        inverted: bool,
        output_size: [u32; 2],
    ) -> Prediction {
        self.predict_with(now, t, inverted, output_size, false)
    }

    pub(super) fn predict_rotation_only(
        &self,
        now: Input,
        t: f64,
        inverted: bool,
        output_size: [u32; 2],
    ) -> Prediction {
        self.predict_with(now, t, inverted, output_size, true)
    }

    /// Rotation-only prediction with asymmetric temporal smoothing and smooth
    /// decay back to 0° when the camera pauses, preventing single-frame snap
    /// jumps and mouse-capture phase jitter at 20–40 FPS with DLSS FG 3×.
    pub(super) fn predict_rotation_smoothed(
        &self,
        now: Input,
        t: f64,
        inverted: bool,
        output_size: [u32; 2],
        smooth: &mut [f64; 2],
        last_time_us: &mut u64,
    ) -> Prediction {
        let a = self.earlier;
        let b = self.current;
        if self.cut
            || !now.gameplay
            || !b.input.gameplay
            || now.first_person != b.input.first_person
        {
            *smooth = [0.0; 2];
            *last_time_us = now.time_us;
            return Prediction::default();
        }
        let dt_s = if *last_time_us == 0 {
            0.033
        } else {
            (now.time_us.saturating_sub(*last_time_us) as f64 / 1e6).clamp(0.001, 0.150)
        };
        *last_time_us = now.time_us;

        let raw = self.predict_with(now, t, inverted, output_size, true);
        let (target_yaw, target_pitch) = if raw.active {
            (raw.yaw_deg.to_radians(), raw.pitch_deg.to_radians())
        } else {
            (0.0, 0.0)
        };
        // Smooth, jitter-free tracking on slow pans without snapping back on idle gaps.
        let tau = if raw.active { 0.055 } else { 0.110 };
        let alpha = 1.0 - (-dt_s / tau).exp();
        let next_yaw = smooth[0] + (target_yaw - smooth[0]) * alpha;
        let next_pitch = smooth[1] + (target_pitch - smooth[1]) * alpha;
        // Per-frame angular slew-rate clamp (<= 0.12° per frame) eliminates slow-pan
        // micro-judder and single-frame jolts with DLSS FG 3×.
        let max_step = 0.12_f64.to_radians();
        let dy = next_yaw - smooth[0];
        let dp = next_pitch - smooth[1];
        let step = dy.hypot(dp);
        if step > max_step {
            let k = max_step / step;
            smooth[0] += dy * k;
            smooth[1] += dp * k;
        } else {
            smooth[0] = next_yaw;
            smooth[1] = next_pitch;
        }

        let mut yaw = smooth[0];
        let mut pitch = smooth[1];
        let angle = yaw.hypot(pitch);
        if angle < 0.02_f64.to_radians() {
            if !raw.active {
                *smooth = [0.0; 2];
            }
            return Prediction::default();
        }
        let limit = super::max_degrees(now.first_person).to_radians();
        let angle_clamped = limit * (angle / limit).tanh();
        if angle > 0.0 {
            yaw *= angle_clamped / angle;
            pitch *= angle_clamped / angle;
        }
        let mut source = interpolate(a.view, b.view, t, inverted);
        let [r, u, f, _pos] = source.to_world.map(xyz);
        let mut target_basis = [r, u, f].map(|v| axis_rotation(v, [0.0, 0.0, 1.0], yaw));
        let pitch_axis = target_basis[0];
        target_basis = target_basis.map(|v| axis_rotation(v, pitch_axis, pitch));
        source = recenter(source, [0.0; 3]);
        let target = with_basis(source, target_basis, [0.0; 3]);
        let previous = recenter(a.view, [0.0; 3]);
        let mut out = raw;
        out.matrices = [
            single(&target.clip_to_clip_of(&source)),
            single(&source.clip_to_clip_of(&target)),
            single(&target.clip_to_clip_of(&previous)),
        ];
        out.active = true;
        out.parallax = false;
        out.degrees = angle_clamped.to_degrees();
        out.yaw_deg = yaw.to_degrees();
        out.pitch_deg = pitch.to_degrees();
        out
    }

    fn predict_with(
        &self,
        now: Input,
        t: f64,
        inverted: bool,
        output_size: [u32; 2],
        pure_rotation: bool,
    ) -> Prediction {
        let a = self.earlier;
        let b = self.current;
        let mut out = Prediction::default();
        if self.cut
            || !now.gameplay
            || !b.input.gameplay
            || now.first_person != b.input.first_person
        {
            return out;
        }
        let interval = b.input.time_us.saturating_sub(a.input.time_us) as f64;
        let elapsed =
            (now.time_us.saturating_sub(b.input.time_us) as f64 + (1.0 - t) * interval) / 1e6;
        if elapsed > 0.180 {
            return out;
        }
        // Smooth fade-out before the 180 ms cutoff (VODKA slow_fade equivalent)
        // so brief hitches taper prediction to zero instead of snapping hard.
        let freshness = ((0.180 - elapsed) / 0.070).clamp(0.0, 1.0);
        // Validate each stamp's anchor against its own capture timestamp so
        // 30-45 FPS frames do not falsely invalidate `a`'s anchor (`#109`).
        let valid_mouse = a.input.anchor.valid(a.input.time_us)
            && b.input.anchor.valid(b.input.time_us)
            && now.anchor.valid(now.time_us)
            && a.input.anchor.epoch == b.input.anchor.epoch
            && b.input.anchor.epoch == now.anchor.epoch;
        let (f0, f1) = (xyz(a.view.to_world[2]), xyz(b.view.to_world[2]));
        let view_delta = [
            cross(f0, f1)[2].atan2(f0[0] * f1[0] + f0[1] * f1[1]),
            f1[2].clamp(-1.0, 1.0).asin() - f0[2].clamp(-1.0, 1.0).asin(),
        ];
        let mouse_active = valid_mouse
            && (now.mouse != b.input.anchor.counts
                || b.input.anchor.counts != a.input.anchor.counts
                || now.mouse_phase != [0.0; 2]);
        let stale_anchor = b.input.anchor.time_us == a.input.anchor.time_us;
        let mouse_delta: [f64; 2] = std::array::from_fn(|i| {
            if !mouse_active {
                return 0.0;
            }
            let mut late_counts = f64::from(now.mouse[i].wrapping_sub(b.input.anchor.counts[i]));
            // Smooth linear taper on sub-count phase (1.0 up to 2 counts -> 0.0 at 4 counts)
            // eliminates the hard jump previously triggered at `|counts| == 3.0` (#109).
            let taper = ((4.0 - late_counts.abs()) / 2.0).clamp(0.0, 1.0);
            if taper > 0.0 && late_counts * now.mouse_phase[i] > 0.0 {
                late_counts += now.mouse_phase[i] * taper;
            }
            let late_rad = late_counts * b.input.anchor.gain[i];
            if stale_anchor {
                // `b.anchor` did not advance past `a`'s tick, so `late_rad` already
                // spans from `a.view` to `now`; subtract `t * view_delta` without
                // snapping behind `b.view` so subframes never double-count or stutter.
                let target_from_a = if late_rad * view_delta[i] > 0.0 && late_rad.abs() < view_delta[i].abs() {
                    view_delta[i]
                } else {
                    late_rad
                };
                target_from_a - t * view_delta[i]
            } else {
                // Use exact camera `view_delta` for the `(1 - t)` bridge from `source(t)`
                // to `b.view` instead of `(b.anchor - a.anchor) * gain`, removing async
                // tick-phase sawtooth jitter on slow mouse pans (#109).
                (1.0 - t) * view_delta[i] + late_rad
            }
        });
        let used_mouse = mouse_active && mouse_delta != [0.0; 2];
        let [mut yaw, mut pitch] = if used_mouse {
            mouse_delta
        } else {
            // In StreamlineWarp (`t == 1.0`), `now - b` is often only 1–2 ms (upscale→present),
            // which shrinks `stick_lead` below the activation threshold. Use 0.75× frame interval
            // as the stick prediction horizon so gamepad pans stay visibly active and smooth.
            let stick_elapsed = if t >= 0.999 {
                (interval / 1e6 * 0.75).clamp(0.016, 0.035)
            } else {
                elapsed
            };
            stick_lead(now.stick, b.input.stick, self.omega, stick_elapsed)
        };
        let mouse_age_s = now.time_us.saturating_sub(now.mouse_us) as f64 / 1e6;
        let mouse_fresh = if used_mouse {
            ((0.140 - mouse_age_s) / 0.080).clamp(0.0, 1.0)
        } else {
            1.0
        };
        let raw_angle = yaw.hypot(pitch);
        let speed_fade = slow_fade(raw_angle / elapsed.max(1e-4));
        let fade = freshness * mouse_fresh * speed_fade;
        yaw *= fade;
        pitch *= fade;
        let angle = yaw.hypot(pitch);
        let limit = super::max_degrees(now.first_person).to_radians();
        let angle_clamped = limit * (angle / limit).tanh();
        if angle > 0.0 {
            yaw *= angle_clamped / angle;
            pitch *= angle_clamped / angle;
        }
        let parallax = !pure_rotation && now.first_person;
        let mut source = interpolate(a.view, b.view, t, inverted);
        let [r, u, f, pos] = source.to_world.map(xyz);
        let mut target_basis = [r, u, f].map(|v| axis_rotation(v, [0.0, 0.0, 1.0], yaw));
        let pitch_axis = target_basis[0];
        target_basis = target_basis.map(|v| axis_rotation(v, pitch_axis, pitch));
        let velocity = difference(xyz(b.view.to_world[3]), xyz(a.view.to_world[3]));
        let translation = if parallax && interval > 0.0 {
            let k = (elapsed * 1e6 / interval).min(2.0);
            let dist = dot(velocity, velocity).sqrt() * k;
            velocity.map(|v| v * k * if dist > 0.15 { 0.15 / dist } else { 1.0 })
        } else {
            [0.0; 3]
        };
        if angle == 0.0 && !visible_translation(translation, [r, u, f], source.to_clip, output_size)
        {
            return out;
        }
        source = recenter(source, [0.0; 3]);
        let target = with_basis(source, target_basis, translation);
        let previous_origin = if parallax {
            difference(xyz(a.view.to_world[3]), pos)
        } else {
            [0.0; 3]
        };
        let previous = recenter(a.view, previous_origin);
        out.matrices = [
            single(&target.clip_to_clip_of(&source)),
            single(&source.clip_to_clip_of(&target)),
            single(&target.clip_to_clip_of(&previous)),
        ];
        out.active = true;
        out.parallax = parallax;
        out.degrees = angle_clamped.to_degrees();
        out.yaw_deg = yaw.to_degrees();
        out.pitch_deg = pitch.to_degrees();
        out.valid_mouse = valid_mouse;
        out.used_mouse = used_mouse;
        out.mouse_age_us = now.time_us.saturating_sub(now.mouse_us);
        out.aim_us = if used_mouse {
            out.mouse_age_us
        } else {
            now.stick_age_us
        };
        out
    }
}

// The 0.75 m depth mask excludes nearer view-model pixels. At that
// boundary, use the maximum projected translation over the screen corners.
fn visible_translation(
    translation: V3,
    basis: [V3; 3],
    clip: crate::dlssfg::M4,
    size: [u32; 2],
) -> bool {
    let [x, y, z] = basis.map(|axis| dot(axis, translation));
    let depth = 0.75 - z;
    let dx = (clip[0][0] * x).abs() + z.abs();
    let dy = (clip[1][1] * y).abs() + z.abs();
    (dx * f64::from(size[0])).hypot(dy * f64::from(size[1])) >= depth
}

#[cfg(test)]
#[test]
fn translation_only_requires_at_least_half_an_output_pixel_at_the_nearest_world_depth() {
    let basis = [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]];
    let clip = IDENTITY.map(|row| row.map(f64::from));
    let size = [1920, 1080];
    let half_pixel_sideways = 0.75 / f64::from(size[0]);
    assert!(!visible_translation([0.0; 3], basis, clip, size));
    assert!(!visible_translation(
        [0.99 * half_pixel_sideways, 0.0, 0.0],
        basis,
        clip,
        size
    ));
    assert!(visible_translation(
        [1.01 * half_pixel_sideways, 0.0, 0.0],
        basis,
        clip,
        size
    ));
    assert!(!visible_translation([0.0, 0.0, 0.0001], basis, clip, size));
    assert!(visible_translation([0.0, 0.0, 0.002], basis, clip, size));
}

pub(super) type Matrices = [[[f32; 4]; 4]; 3];
pub(super) const IDENTITY: [[f32; 4]; 4] = [
    [1.0, 0.0, 0.0, 0.0],
    [0.0, 1.0, 0.0, 0.0],
    [0.0, 0.0, 1.0, 0.0],
    [0.0, 0.0, 0.0, 1.0],
];

pub(super) struct Prediction {
    pub matrices: Matrices,
    pub active: bool,
    pub parallax: bool,
    pub degrees: f64,
    pub yaw_deg: f64,
    pub pitch_deg: f64,
    pub valid_mouse: bool,
    pub used_mouse: bool,
    pub mouse_age_us: u64,
    pub aim_us: u64,
}

impl Default for Prediction {
    fn default() -> Self {
        Self {
            matrices: [IDENTITY; 3],
            active: false,
            parallax: false,
            degrees: 0.0,
            yaw_deg: 0.0,
            pitch_deg: 0.0,
            valid_mouse: false,
            used_mouse: false,
            mouse_age_us: 0,
            aim_us: 0,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn controller_pitch_noise_and_release_have_zero_overshoot() {
        let omega = [0.4, 4.0_f64.to_radians()];
        let stick = [0.80, 0.1];
        let pan = stick_lead(stick, stick, omega, 0.02);
        assert!(pan[0] > 0.0);
        assert_eq!(pan[1], 0.0);
        assert_eq!(stick_lead([0.0; 2], stick, omega, 0.02), [0.0; 2]);
        assert_eq!(stick_lead([-0.8, -0.1], stick, omega, 0.02), [0.0; 2]);
    }

    #[test]
    fn subframe_slerp_moves_monotonically_on_the_short_arc() {
        let i = [1.0, 0.0, 0.0];
        let angle = 2.8_f64;
        let b = [0.0, 0.0, (angle / 2.0).sin(), (angle / 2.0).cos()];
        for count in 2..=6 {
            let mut prev = 0.0;
            for k in 1..=count {
                let t = f64::from(k) / f64::from(count);
                let [x, y, _] = rotate(slerp([0.0, 0.0, 0.0, 1.0], b, t), i);
                let yaw = y.atan2(x);
                assert!(yaw > prev);
                assert!((yaw - angle * t).abs() < 1e-12);
                prev = yaw;
            }
        }
    }

    fn yaw_view(yaw: f64) -> View {
        let (s, c) = yaw.sin_cos();
        let right = [c, s, 0.0];
        let forward = [-s, c, 0.0];
        let up = [0.0, 0.0, 1.0];
        let (to_clip, from_clip, far) =
            perspective_lh(0.1, 1000.0, 60.0_f64.to_radians(), 16.0 / 9.0, true).unwrap();
        let base = View {
            to_world: [[0.0; 4]; 4],
            from_world: [[0.0; 4]; 4],
            to_clip,
            from_clip,
            near: 0.1,
            far,
            fov: 60.0_f32.to_radians(),
            aspect: 16.0 / 9.0,
        };
        with_basis(base, [right, up, forward], [0.0; 3])
    }

    #[test]
    fn slow_mouse_pan_stays_monotonic_across_subframes_and_30fps_anchor_age() {
        use crate::framewarp::MouseAnchor;
        let gain = [0.002, 0.002];
        let a_anchor = MouseAnchor { counts: [100, 0], gain, time_us: 25_000, epoch: 1 };
        let b_anchor = MouseAnchor { counts: [101, 0], gain, time_us: 120_000, epoch: 1 };
        let a = Stamp {
            view: yaw_view(0.0),
            input: Input {
                mouse: [100, 0],
                mouse_phase: [0.0, 0.0],
                mouse_us: 99_000,
                anchor: a_anchor,
                stick: [0.0, 0.0],
                stick_age_us: 0,
                time_us: 100_000,
                gameplay: true,
                first_person: false,
            },
        };
        let b = Stamp {
            view: yaw_view(0.006),
            input: Input {
                mouse: [101, 0],
                mouse_phase: [0.0, 0.0],
                mouse_us: 132_000,
                anchor: b_anchor,
                stick: [0.0, 0.0],
                stick_age_us: 0,
                time_us: 133_000,
                gameplay: true,
                first_person: false,
            },
        };
        let mut omega = [0.0; 2];
        let motion = Motion::new(a, b, &mut omega, false);

        let mut prev_total = 0.0;
        for step in 1i32..=3 {
            let t = f64::from(step) / 3.0;
            let now = Input {
                mouse: [101 + step, 0],
                mouse_phase: [0.3, 0.0],
                mouse_us: 133_000 + (step as u64) * 10_000,
                anchor: b_anchor,
                stick: [0.0, 0.0],
                stick_age_us: 0,
                time_us: 133_000 + (step as u64) * 11_000,
                gameplay: true,
                first_person: false,
            };
            let pred = motion.predict(now, t, true, [2560, 1440]);
            assert!(pred.active && pred.valid_mouse && pred.used_mouse);
            let total_yaw = t * 0.006 + pred.yaw_deg.to_radians();
            assert!(
                total_yaw > prev_total,
                "step {step}: non-monotonic yaw {total_yaw} <= {prev_total}"
            );
            prev_total = total_yaw;
        }
    }
}
