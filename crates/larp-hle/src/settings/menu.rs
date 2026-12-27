//! The settings menu over the game: toggled with F10, driven by a pad's
//! d-pad or left stick, A and B and the shoulders, or by the keyboard's
//! arrows, Enter, Escape, Tab and the page keys (`crate::modules::gameinput`
//! gives the buttons held at each of its polls). While it is open, and
//! until everything is let go after it closes, the title is given no pad
//! or keyboard input. Drawn by `larp_gpu::overlay`.

use std::time::{Duration, Instant};
use std::sync::atomic::{AtomicU32, Ordering};

use larp_game::settings::{Target, When};
use larp_gpu::overlay;

use crate::modules::gameinput::mnk;

use super::{Pick, QUEUED, State, save, share, state};

/// The menu's actions, as bits of what is held.
pub const UP: u32 = 1;
pub const DOWN: u32 = 2;
pub const LEFT: u32 = 4;
pub const RIGHT: u32 = 8;
pub const CONFIRM: u32 = 0x10;
pub const BACK: u32 = 0x20;
pub const PREV_PAGE: u32 = 0x40;
pub const NEXT_PAGE: u32 = 0x80;
pub const TOGGLE: u32 = 0x100;
/// Not the menu's: F7 switches the `first_person` option, menu open or not.
pub const FIRST_PERSON: u32 = 0x200;
/// The row picked back to its default (X on a pad, Space).
pub const RESET: u32 = 0x400;
/// Every option of the tab back to its default, asked first (Y on a pad, F).
pub const RESET_ALL: u32 = 0x800;

static FULL_ASKED: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);

pub(super) fn ask_full() -> bool {
    let ready = state().is_some();
    if ready {
        FULL_ASKED.store(true, std::sync::atomic::Ordering::Release);
    }
    ready
}

/// Whether the in-game overlay handed over to the full menu since the last poll.
pub fn full_asked() -> bool {
    FULL_ASKED.load(std::sync::atomic::Ordering::Acquire)
}

/// Opens the full settings menu when the in-game overlay handed over to it
/// since the last poll; what is held then fires nothing until let go.
pub fn open_asked_full() -> bool {
    FULL_ASKED.swap(false, std::sync::atomic::Ordering::AcqRel) && state().as_mut().map(open_full).is_some()
}

pub(super) fn open_full(s: &mut State) {
    s.menu.held = !0;
    if !s.menu.open {
        s.menu.open = true;
        super::set_menu_open(true);
        s.menu.swallow = false;
        super::look::opened(s);
        show(s);
    }
}

/// Whether the last press came from a pad (the new look shows its buttons).
pub fn from_pad(pad: bool) {
    if let Some(s) = state().as_mut() {
        s.menu.look.pad = pad;
    }
}

const DIRECTIONS: u32 = UP | DOWN | LEFT | RIGHT;
/// A direction held repeats after this, then this often.
const REPEAT_AFTER: Duration = Duration::from_millis(350);
const REPEAT_EVERY: Duration = Duration::from_millis(90);

#[derive(Clone, Copy)]
struct Rebind {
    control_idx: usize,
    /// Wait for the Enter/A press that started rebinding to be released first.
    wait_release: bool,
}

#[derive(Default)]
pub(super) struct Menu {
    pub(super) open: bool,
    /// While waiting for the user to press a key to rebind.
    rebind: Option<Rebind>,
    /// Ignore navigation keys until all keys are released after a rebind finishes.
    rebind_swallow: bool,
    /// After the import's file dialog closed: the menu and the title get no
    /// input until every key has been up this long (the dialog's Enter / Esc
    /// may still be down, or its focus not yet back).
    dialog_release: Option<Instant>,
    /// What was held at the last poll.
    pub(super) held: u32,
    /// The direction repeating and when it repeats next.
    repeat: Option<(u32, Instant)>,
    /// Closed, and the title gets nothing until all is let go.
    swallow: bool,
    /// A line for the next panel (a confirmation or refused change).
    pub(super) note: Option<String>,
    /// The menu's own file (the start options and panel settings), as key
    /// and value; `None` until read.
    values: Option<std::collections::BTreeMap<String, String>>,
    /// The start-option values that were in effect when the menu first
    /// changed one. Used to show "Next start" for changes that are saved
    /// but not applied until the title starts again.
    pub(super) applied_values: Option<std::collections::BTreeMap<String, String>>,
    /// Where the cursor is in the new look.
    pub(super) look: super::look::Place,
}

/// The menu's own file as it stands: read once, then as changed.
fn values(s: &State) -> std::collections::BTreeMap<String, String> {
    s.menu.values.clone().unwrap_or_else(|| super::menu_values(&s.path))
}

/// A value of the menu's own file.
pub(super) fn value(s: &State, key: &str) -> Option<String> {
    match &s.menu.values {
        Some(v) => v.get(key).cloned(),
        None => super::menu_values(&s.path).remove(key),
    }
}

/// A value of the menu's own file set (`None`: taken out) and the file written.
pub(super) fn set_value(s: &mut State, key: &str, to: Option<&str>) {
    if let Err(e) = write_value(s, key, to) {
        println!("settings       menu: menu file not written ({e})");
    }
}

pub(super) fn write_value(s: &mut State, key: &str, to: Option<&str>) -> std::io::Result<()> {
    let mut v = values(s);
    s.menu.applied_values.get_or_insert_with(|| v.clone());
    match to {
        Some(to) => v.insert(key.to_owned(), to.to_owned()),
        None => v.remove(key),
    };
    let text: String = v.iter().map(|(k, x)| format!("{k} = {x}\n")).collect();
    s.menu.values = Some(v);
    save(&super::menu_path(&s.path), &text)
}

/// Where `pick` stands in an option's picks: the default first.
pub(super) fn index(pick: Pick) -> usize {
    pick.map_or(0, |i| i + 1)
}

pub(super) fn pick(index: usize) -> Pick {
    index.checked_sub(1)
}

/// Whether the menu is shown (the map's mouse stays out of the way while it is).
pub fn is_open() -> bool {
    super::menu_open() || larp_gpu::overlay::ingame::is_open()
}

const DIALOG_RELEASE: Duration = Duration::from_millis(300);

/// One poll while the menu waits for the keys to come up after the file
/// dialog: the deadline to keep waiting for, or `None` when it is over. A key
/// down (the dialog's Enter, Esc, a click) puts the deadline off again.
fn release_step(until: Instant, now: Instant, anything: bool) -> Option<Instant> {
    if anything {
        Some(now + DIALOG_RELEASE)
    } else if now >= until {
        None
    } else {
        Some(until)
    }
}

/// Legacy signature kept for callers/tests without raw key list.
#[allow(dead_code)]
pub fn input(held: u32, anything: bool) -> bool {
    input_with_keys(held, anything, &[])
}

/// The menu's share of a poll of the input: `held` actions, `anything` pressed,
/// and `raw_vks` (currently held keyboard virtual keys for live key rebinding).
/// Returns true if the title is to get no input from this poll.
pub fn input_with_keys(held: u32, anything: bool, raw_vks: &[u8]) -> bool {
    let mut guard = state();
    let Some(s) = guard.as_mut() else { return false };
    let blocked = step(s, held, anything, raw_vks);
    blocked
}

pub(super) fn start_rebind(s: &mut State, control_idx: usize) {
    mnk::set_capturing_rebind(true);
    s.menu.rebind = Some(Rebind {
        control_idx,
        wait_release: true,
    });
}

pub(super) fn rebind_control_idx(s: &State) -> Option<usize> {
    s.menu.rebind.map(|rb| rb.control_idx)
}

pub(super) fn step(s: &mut State, held: u32, anything: bool, raw_vks: &[u8]) -> bool {
    // The settings import's file dialog ran on a thread of its own: take its
    // result, and give the title and the menu nothing while it is open.
    if let Some(result) = share::take_picked() {
        let note = share::finish_pick(s, result);
        s.menu.note = Some(note);
        s.menu.held = held;
        s.menu.dialog_release = Some(Instant::now() + DIALOG_RELEASE);
        if s.menu.open {
            show(s);
        }
        return true;
    }
    if share::picking() {
        s.menu.held = held;
        return true;
    }
    if let Some(until) = s.menu.dialog_release {
        s.menu.dialog_release = release_step(until, Instant::now(), anything);
        // Whatever was down at the end counts as released: nothing fires from it.
        s.menu.held = if s.menu.dialog_release.is_some() { held } else { 0 };
        return true;
    }
    // While listening for a keybind press, capture the next keyboard key.
    if s.menu.open
        && let Some(mut rb) = s.menu.rebind
    {
        if rb.wait_release {
            let _ = mnk::take_rebind_mouse_vk();
            if rebind_release_seen(held, raw_vks, mnk::any_mouse_button_down()) {
                rb.wait_release = false;
                s.menu.rebind = Some(rb);
            }
            s.menu.held = held;
            return true;
        }
        // Prefer a side/middle mouse button click or non-modifier keyboard key
        // if multiple keys are held at once, while still allowing standalone
        // Shift / Ctrl / Alt bindings.
        let is_modifier = |vk: u8| matches!(vk, 0x10..=0x12 | 0xA0..=0xA5);
        let key_vk = mnk::take_rebind_mouse_vk()
            .or_else(|| {
                raw_vks
                    .iter()
                    .copied()
                    .find(|&vk| vk != 0x79 && !is_modifier(vk))
            })
            .or_else(|| raw_vks.iter().copied().find(|&vk| vk != 0x79));
        if let Some(vk) = key_vk {
            s.menu.rebind = None;
            mnk::set_capturing_rebind(false);
            s.menu.rebind_swallow = true;
            s.menu.held = held;
            let meta = mnk::CONTROLS[rb.control_idx];
            if vk == 0x1B {
                s.menu.note = Some("Rebind cancelled.".to_owned());
            } else if vk == 0x2E {
                match mnk::set_binding(meta.key, None) {
                    Ok(path) => {
                        s.menu.note = Some(format!(
                            "Cleared {} (saved to {}).",
                            meta.label,
                            path.file_name().unwrap_or_default().to_string_lossy()
                        ));
                    }
                    Err(e) => {
                        s.menu.note = Some(format!("Cleared {} (save failed: {e}).", meta.label));
                    }
                }
            } else {
                match mnk::set_binding(meta.key, Some(vk)).map(|p| (mnk::vk_name(vk), p)) {
                    Ok((name, path)) => {
                        println!(
                            "controls       rebound {} -> {} (written to {})",
                            meta.key,
                            name,
                            path.display()
                        );
                        s.menu.note = Some(format!(
                            "Bound {} -> {name} (saved to {}).",
                            meta.label,
                            path.file_name().unwrap_or_default().to_string_lossy()
                        ));
                    }
                    Err(e) => {
                        s.menu.note = Some(format!(
                            "Bound {} live, but could not save controls.ini ({e}).",
                            meta.label
                        ));
                    }
                }
            }
            show(s);
        }
        return true;
    }

    if s.menu.open && s.menu.rebind_swallow {
        if !anything {
            s.menu.rebind_swallow = false;
            s.menu.held = 0;
        } else {
            s.menu.held = held;
        }
        return true;
    }

    let pressed = held & !s.menu.held;
    s.menu.held = held;
    if pressed & FIRST_PERSON != 0
        && let Some(o) = s.opts.iter().position(|o| o.def.target == Target::FirstPerson)
    {
        // Its choices are off, on.
        change(s, o, Some(usize::from(!crate::firstperson::on())));
        if s.menu.open {
            show(s);
        }
    }
    if pressed & TOGGLE != 0 {
        if s.menu.open {
            close(s);
        } else {
        s.menu.open = true;
        super::set_menu_open(true);
        s.menu.swallow = false;
        super::look::opened(s);
        show(s);
        }
        return true;
    }
    if !s.menu.open {
        if s.menu.swallow && anything {
            return true;
        }
        s.menu.swallow = false;
        CLOSING_SOURCES.store(0, Ordering::Release);
        return false;
    }
    let now = Instant::now();
    let mut act = pressed;
    match s.menu.repeat {
        _ if pressed & DIRECTIONS != 0 => {
            let d = pressed & DIRECTIONS;
            s.menu.repeat = Some((d & d.wrapping_neg(), now + REPEAT_AFTER));
        }
        Some((d, _)) if held & d == 0 => s.menu.repeat = None,
        Some((d, at)) if now >= at => {
            act |= d;
            s.menu.repeat = Some((d, now + REPEAT_EVERY));
        }
        _ => {}
    }
    if act != 0 {
        act_on(s, act);
        if s.menu.open {
            show(s);
        }
    } else if super::look::poll_mouse(s) && s.menu.open {
        show(s);
    }
    true
}

/// Rebinding starts only after the press that opened it (Enter/A or the
/// click on the row) has been fully released. Without the mouse check a
/// mouse click that activated the row was captured as Mouse1.
fn rebind_release_seen(held: u32, raw_vks: &[u8], mouse_down: bool) -> bool {
    (held & CONFIRM) == 0 && raw_vks.is_empty() && !mouse_down
}

#[cfg(test)]
mod rebind_release_tests {
    use super::*;

    #[test]
    fn rebinding_waits_for_the_opening_key_and_mouse_to_lift() {
        assert!(!rebind_release_seen(CONFIRM, &[], false), "Enter/A is still held");
        assert!(!rebind_release_seen(0, &[0x57], false), "a key is still held");
        assert!(!rebind_release_seen(0, &[], true), "the opening mouse click is still held");
        assert!(rebind_release_seen(0, &[], false));
    }
}

pub(super) fn close(s: &mut State) {
    s.menu.open = false;
    s.menu.look.choosing = None;
    super::set_menu_open(false);
    s.menu.rebind = None;
    s.menu.rebind_swallow = false;
    s.menu.dialog_release = None;
    mnk::set_capturing_rebind(false);
    s.menu.repeat = None;
    s.menu.note = None;
    s.menu.swallow = true;
    CLOSING_SOURCES.store(s.menu.held & (TOGGLE | BACK), Ordering::Release);
    overlay::hide();
}

static CLOSING_SOURCES: AtomicU32 = AtomicU32::new(0);

/// The source bits still held after the menu closed (F10 and back/escape).
pub fn closing_sources() -> u32 {
    CLOSING_SOURCES.load(Ordering::Acquire)
}

fn act_on(s: &mut State, act: u32) {
    super::look::act_on(s, act);
}

pub(super) fn set_keyboard_driving(s: &mut State, on: bool) {
    let result = mnk::set_keyboard_driving(on).map(|p| {
        let value = larp_core::i18n::text(if on { "menu.choice.on" } else { "menu.choice.off" });
        let file = p.file_name().unwrap_or_default().to_string_lossy();
        larp_core::i18n::format("controls.saved.keyboard_driving", &[&value, &file])
    });
    match result {
        Ok(msg) => {
            println!("controls       menu: {msg}");
            s.menu.note = Some(msg);
        }
        Err(e) => {
            s.menu.note = Some(format!("Applied live, but failed to save bindings.ini ({e})."));
        }
    }
}

pub(super) fn change(s: &mut State, o: usize, to: Pick) {
    let opt = &s.opts[o];
    if opt.wanted == to {
        return;
    }
    let (was, def) = (opt.text(opt.wanted), opt.def);
    let when = apply_pick(s, o, to);
    let saved = match persist_pick(s, o) {
        Ok(()) => format!("written to {}", s.path.display()),
        Err(e) => format!("not written to {} ({e})", s.path.display()),
    };
    let when = match when {
        When::Now if !def.target.in_block() => "at once, by the layer".to_owned(),
        When::Reset if !def.target.in_block() => "at the title's frame reset, which the layer asks for".to_owned(),
        When::Now => "at once".to_owned(),
        When::Reset => "at once, by the title's frame reset".to_owned(),
        When::Start(why) => format!("at the next start ({why})"),
    };
    println!(
        "settings       menu: {} {} -> {}, {when}; {saved}",
        def.key,
        was,
        s.opts[o].text(to)
    );
}

pub(super) fn apply_pick(s: &mut State, o: usize, to: Pick) -> When {
    let opt = &mut s.opts[o];
    let def = opt.def;
    opt.wanted = to;
    let when = opt.when(s.live);
    match when {
        When::Now | When::Reset if !def.target.in_block() => {
            opt.running = to;
            super::ours(def.target, to.map(|i| def.choices[i].value));
        }
        When::Now | When::Reset => {
            opt.queued = Some(to);
            QUEUED.store(true, std::sync::atomic::Ordering::Release);
        }
        When::Start(_) => {}
    }
    when
}

pub(super) fn persist_pick(s: &mut State, o: usize) -> std::io::Result<()> {
    let def = s.opts[o].def;
    let text = s.opts[o].wanted.map_or("default", |i| def.choices[i].text);
    s.file.set(def.key, text, def.page);
    save(&s.path, &s.file.text())
}

/// Words / characters of `text` in lines of at most `width` display columns.
pub(super) fn setting_label(def: &larp_game::settings::Setting) -> &str {
    let key = format!("setting.{}.label", def.key);
    larp_core::i18n::lookup(&key).unwrap_or(def.label)
}

pub(super) fn setting_about(def: &larp_game::settings::Setting) -> &str {
    let key = format!("setting.{}.about", def.key);
    larp_core::i18n::lookup(&key).unwrap_or(def.about)
}

/// The menu as it stands, shown from the next present.
fn show(s: &State) {
    let _ = super::look::show(s);
}
