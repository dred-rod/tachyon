//! The title scales its own effects. At zero it can still submit nonzero
//! GameInput levels, trigger effects and PadHaptics audio. Mute all three,
//! without applying a second gain curve at any other slider position.
use std::sync::atomic::{AtomicU32, Ordering};

use super::{haptics, playstation};

// Even generations are audible. Invalidate requests on each edge so even
// a mute/unmute between worker ticks cannot replay a held effect.
static GENERATION: AtomicU32 = AtomicU32::new(0);

/// The slider, 0 to 10; anything else before the title has told it.
static STRENGTH: AtomicU32 = AtomicU32::new(u32::MAX);

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub(super) struct Feedback(u32);

impl Feedback {
    pub(super) fn current() -> Self {
        Self(GENERATION.load(Ordering::Acquire))
    }

    pub(super) fn enabled(self) -> bool {
        self.0 & 1 == 0
    }

    pub(super) fn allows(self) -> bool {
        self.enabled()
            && self == Self::current()
            && !super::keyboard_in_use()
            && menu_vibration_strength() > 0.0
    }

    fn with_strength(self, strength: u32) -> Self {
        if strength <= 10 && (strength != 0) != self.enabled() {
            Self(self.0.wrapping_add(1))
        } else {
            self
        }
    }

    pub(super) fn motors(self, low: u16, high: u16) -> Motors {
        self.motors_with_triggers(low, high, 0, 0)
    }

    pub(super) fn motors_with_triggers(self, low: u16, high: u16, left_trigger: u16, right_trigger: u16) -> Motors {
        if !self.enabled() {
            return Motors::default();
        }
        // Even generation leaves bit 32 available as a pending flag.
        Motors {
            body: (u64::from(self.0 | 1) << 32) | (u64::from(low) << 16) | u64::from(high),
            triggers: (u32::from(left_trigger) << 16) | u32::from(right_trigger),
        }
    }
}

/// What the title turns its pad shakes down by at `strength`; the last one is
/// its own for "off" (`0x145c90750`).
fn factor_at(strength: u32) -> f32 {
    match strength {
        0 => 1e-5,
        1..=10 => (strength as f32 * 0.1).powi(2),
        _ => 1.0,
    }
}

/// The slider's [`factor_at`].
pub(super) fn title_factor() -> f32 {
    factor_at(STRENGTH.load(Ordering::Acquire))
}

/// F10 / launcher `controller_vibration_strength` slider (`0.0..=1.0`), or
/// `1.0` when unset.
pub(super) fn menu_vibration_strength() -> f32 {
    super::options::chosen(larp_game::settings::ControllerOption::VibrationStrength)
        .unwrap_or(1.0)
        .clamp(0.0, 1.0)
}

/// Linear motor gain (`0.0..=1.0`) for regular XInput/SDL controllers,
/// combining the title's `block+0x230` setting with the F10/launcher
/// `controller_vibration_strength` slider (`off`..=`10`).
pub(super) fn xinput_gain() -> f32 {
    let title = match STRENGTH.load(Ordering::Acquire) {
        0 => 0.0,
        s @ 1..=10 => s as f32 * 0.1,
        _ => 1.0,
    };
    title * menu_vibration_strength()
}

/// Clear held DualSense trigger/haptic output when the F10/launcher
/// `controller_vibration_strength` slider is turned off.
pub(super) fn on_menu_vibration_change(value: Option<f32>) {
    if value == Some(0.0) {
        playstation::clear_triggers();
        haptics::clear_pending();
    }
}

/// Only the title's settings manager publishes this value. Hardware I/O
/// stays on the output threads, even when the title stops issuing requests.
pub(crate) fn set_feedback_strength(strength: u32) {
    if strength <= 10 {
        STRENGTH.store(strength, Ordering::Release);
    }
    let previous = Feedback::current();
    let next = previous.with_strength(strength);
    if previous != next {
        GENERATION.store(next.0, Ordering::Release);
        if !next.enabled() {
            playstation::clear_triggers();
            haptics::clear_pending();
        }
        tracing::info!(
            strength,
            muted = !next.enabled(),
            "controller feedback: applied in-game Vibration & Haptics Strength"
        );
    }
}

/// Latest motor request. Zero `body` is an empty mailbox, distinct from an
/// explicit stop. A stale request resolves to a stop at the output device.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub(super) struct Motors {
    pub(super) body: u64,
    pub(super) triggers: u32,
}

impl Motors {
    pub(super) fn speeds(self) -> (u16, u16) {
        if super::keyboard_in_use() || menu_vibration_strength() == 0.0 {
            return (0, 0);
        }
        self.at(Feedback::current())
    }

    pub(super) fn triggers(self) -> (u16, u16) {
        if super::keyboard_in_use() || menu_vibration_strength() == 0.0 {
            return (0, 0);
        }
        let now = Feedback::current();
        if now.enabled() && (self.body >> 32) as u32 == (now.0 | 1) {
            ((self.triggers >> 16) as u16, self.triggers as u16)
        } else {
            (0, 0)
        }
    }

    fn at(self, now: Feedback) -> (u16, u16) {
        if now.enabled() && (self.body >> 32) as u32 == (now.0 | 1) {
            ((self.body >> 16) as u16, self.body as u16)
        } else {
            (0, 0)
        }
    }

    pub(super) fn needs_send(self, previous: &mut Feedback, now: Feedback) -> bool {
        let changed = *previous != now;
        *previous = now;
        changed || self.body != 0
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::Mutex;

    // Both menu-vibration tests mutate the shared global `ControllerOption::VibrationStrength`.
    static MENU_VIB_LOCK: Mutex<()> = Mutex::new(());

    #[test]
    fn nonzero_strength_preserves_title_levels_and_invalid_values_do_nothing() {
        let initial = Feedback::default();
        let request = initial.motors(0x9876, 0xabcd);
        for strength in 1..=10 {
            assert_eq!(
                request.at(initial.with_strength(strength)),
                (0x9876, 0xabcd)
            );
        }
        let muted = initial.with_strength(0);
        assert_eq!(muted.with_strength(0), muted);
        assert_eq!(muted.with_strength(11), muted);
        assert_eq!(initial.with_strength(u32::MAX), initial);
    }

    #[test]
    fn the_shakes_factor_is_the_titles_own() {
        assert_eq!([0, 1, 5, 10, u32::MAX].map(|s| (factor_at(s) * 100.0).round()), [0.0, 1.0, 25.0, 100.0, 100.0]);
    }

    #[test]
    fn queued_and_held_requests_cannot_replay_after_mute() {
        let initial = Feedback::default();
        let request = initial.motors(1, u16::MAX);
        let muted = initial.with_strength(0);
        let resumed = muted.with_strength(1);
        assert_eq!(request.at(muted), (0, 0));
        assert_eq!(request.at(resumed), (0, 0));
        assert_eq!(muted.motors(1, 1).at(resumed), (0, 0));
        assert_eq!(resumed.motors(1, 2).at(resumed), (1, 2));
    }

    #[test]
    fn worker_sends_one_stop_even_without_another_title_request() {
        let mut seen = Feedback::default();
        let muted = seen.with_strength(0);
        let empty = Motors::default();
        assert!(empty.needs_send(&mut seen, muted));
        assert_eq!(empty.at(muted), (0, 0));
        assert!(!empty.needs_send(&mut seen, muted));
        let resumed = muted.with_strength(10);
        assert!(empty.needs_send(&mut seen, resumed));
        assert!(resumed.motors(0, 0).needs_send(&mut seen, resumed));
    }

    #[test]
    fn menu_vibration_strength_scales_gain_and_mutes_at_zero() {
        let _guard = MENU_VIB_LOCK.lock().unwrap_or_else(|e| e.into_inner());
        use larp_game::settings::ControllerOption;
        let opt = ControllerOption::VibrationStrength;
        let initial = Feedback::default();
        let req = initial.motors(10_000, 20_000);
        let prev_title = STRENGTH.swap(u32::MAX, Ordering::AcqRel);
        let prev_opt = super::super::options::chosen(opt);

        super::super::options::set(opt, Some(0.0));
        assert_eq!(xinput_gain(), 0.0);
        assert_eq!(req.speeds(), (0, 0));

        super::super::options::set(opt, Some(0.4));
        assert!((xinput_gain() - 0.4).abs() < 1e-6);

        super::super::options::set(opt, None);
        assert_eq!(xinput_gain(), 1.0);

        STRENGTH.store(prev_title, Ordering::Release);
        super::super::options::set(opt, prev_opt);
    }

    #[test]
    fn trigger_levels_roundtrip_and_mute_with_generation_or_menu_off() {
        let _guard = MENU_VIB_LOCK.lock().unwrap_or_else(|e| e.into_inner());
        use larp_game::settings::ControllerOption;
        let opt = ControllerOption::VibrationStrength;
        let prev_opt = super::super::options::chosen(opt);
        let initial = Feedback::current();
        let req = initial.motors_with_triggers(10, 20, 12_345, 54_321);

        super::super::options::set(opt, Some(1.0));
        if initial.enabled() {
            assert_eq!(req.triggers(), (12_345, 54_321));
        }

        super::super::options::set(opt, Some(0.0));
        assert_eq!(req.triggers(), (0, 0));

        super::super::options::set(opt, prev_opt);
    }
}
