use super::layout::*;
use super::{Control, Row, Setting, SettingsView, Target, SIZE};
use crate::text::{baseline, fit, measure, Face, TextStyle};
use crate::widgets::{self, ButtonLook, Stepper};
use crate::{brand, Canvas, Picture, Point, Rect, Rgb, Theme};

pub(super) fn panel(view: &SettingsView, theme: &Theme, scale: f32, opacity: u32) -> Picture {
    let mut canvas = Canvas::panel(SIZE, scale, theme.bg, opacity);
    canvas.surface(Rect::new(0.0, 0.0, DIVIDER_X, SIZE.height - FOOT.height), 0.0, theme.bg.mix(Rgb::hex(0x040910), 0.45));
    canvas.glow(Point::new(110.0, 20.0), 330.0, Rgb::hex(0x0a84ff), 0.17);
    canvas.glow(Point::new(SIZE.width - 90.0, SIZE.height - 10.0), 280.0, Rgb::hex(0xbf5af2), 0.07);
    header(&mut canvas, theme, view);
    canvas.fill(Rect::new(DIVIDER_X, 0.0, 1.0, SIZE.height - FOOT.height), theme.line);
    lead(&mut canvas, theme, view);
    list(&mut canvas, theme, view);
    choices(&mut canvas, theme, view);
    footer(&mut canvas, theme, view);
    canvas.outline(PANEL, 30.0, 1.0, theme.line_strong);
    canvas.finish(30.0)
}

fn text(c: &mut Canvas, x: f32, y: f32, s: &str, style: TextStyle, colour: Rgb) -> f32 {
    c.text(Point::new(x, baseline(y, style)), s, style, colour)
}

fn centred(c: &mut Canvas, rect: Rect, s: &str, style: TextStyle, colour: Rgb) {
    let s = fit(s, style, rect.width);
    text(c, rect.center().x - measure(&s, style) / 2.0, rect.center().y, &s, style, colour);
}

fn tab_icon(i: usize) -> crate::icons::Category {
    match i {
        0 => crate::icons::Category::Sliders,
        1 => crate::icons::Category::Monitor,
        2 => crate::icons::Category::Mouse,
        3 => crate::icons::Category::Keyboard,
        4 => crate::icons::Category::Gamepad,
        5 => crate::icons::Category::DualSense,
        6 => crate::icons::Category::Layout,
        _ => crate::icons::Category::Gear,
    }
}

fn header(c: &mut Canvas, t: &Theme, view: &SettingsView) {
    // The supplied Tachyon artwork replaces the old wordmark in the header.
    let _ = brand::logo(c, EDGE + 116.0, 38.0, 116.0);
    for (i, rect) in tabs(view) {
        let colour = if i == view.tab {
            c.rounded(rect, 15.0, t.accent);
            t.on_accent
        } else if view.hover == Some(Target::Tab(i)) {
            t.fg
        } else {
            t.muted
        };
        let inner = rect.inset(5.0);
        let kind = tab_icon(i);
        let icon_colour = if i == view.tab { t.on_accent } else { Rgb::hex(0xf5f7fb) };
        crate::icons::category(c, kind, inner.x + 9.0, inner.center().y - 9.0, 18.0, icon_colour);
        let label = fit(&view.tabs[i], TAB, inner.width - 46.0);
        text(c, inner.x + 35.0, inner.center().y, &label, TAB, colour);
    }
    let hover = view.hover == Some(Target::Close);
    let bg = if hover { Rgb::hex(0x401d28) } else { t.surface.mix(t.panel, 0.35) };
    let border = if hover { Rgb::hex(0xff5a6e) } else { t.line_strong };
    let icon_col = if hover { Rgb::hex(0xffd6dc) } else { t.muted };
    c.rounded(CLOSE, 10.0, bg);
    c.outline(CLOSE, 10.0, 1.0, border);
    let cx = CLOSE.center().x;
    let cy = CLOSE.center().y;
    let r = 4.6;
    c.line(&[Point::new(cx - r, cy - r), Point::new(cx + r, cy + r)], 1.65, icon_col);
    c.line(&[Point::new(cx + r, cy - r), Point::new(cx - r, cy + r)], 1.65, icon_col);
}

fn lead(c: &mut Canvas, t: &Theme, view: &SettingsView) {
    for y in [LEAD.y, LEAD.bottom() - 1.0] {
        c.fill(rule(LEAD.x, y, LEAD.right()), t.line);
    }
    let middle = LEAD.center().y;
    let mut width = LEAD.width;
    if let Some(fps) = view.fps.filter(|v| v.is_finite() && *v >= 0.0) {
        let unit = TextStyle::new(Face::ItalicBold, 14.0);
        let number = TextStyle::new(Face::ItalicBlack, 32.0);
        let y = baseline(middle, number);
        let unit_x = LEAD.right() - measure("FPS", unit);
        let digits = format!("{fps:.0}");
        let x = unit_x - 6.0 - measure(&digits, number);
        c.text(Point::new(x, y), &digits, number, t.fg);
        c.text(Point::new(unit_x, y), "FPS", unit, t.muted);
        width = x - LEAD.x - 16.0;
    }
    if let Some(limit) = &view.limiter {
        let mut detail = String::new();
        for s in [&limit.figure, &limit.tip].into_iter().flatten().filter(|s| !s.is_empty()) {
            if !detail.is_empty() {
                detail.push(' ');
            }
            detail.push_str(s);
            if !s.ends_with(['.', '!', '?']) {
                detail.push('.');
            }
        }
        let y = if detail.is_empty() { middle } else { middle - 9.5 };
        let colour = if limit.urgent { t.warn } else { t.fg };
        text(c, LEAD.x, y, &fit(&limit.headline, TITLE, width), TITLE, colour);
        text(c, LEAD.x, middle + 11.5, &fit(&detail, NOTE, width), NOTE, t.muted);
    }
}

fn list(c: &mut Canvas, t: &Theme, view: &SettingsView) {
    let list = List::new(view);
    c.clipped(LIST, |c| {
        for (i, rect, line) in list.visible_rows() {
            match &view.rows[i] {
                Row::Heading { title, major, .. } => {
                    let style = if *major { TITLE } else { TextStyle::new(Face::Bold, 15.0) };
                    // Wait until the heading clears the footer, including descenders.
                    let y = rect.y + line.title_middle;
                    if y + NOTE_HEIGHT / 2.0 > LIST.bottom() {
                        break;
                    }
                    let right = rect.right() - (LABEL_X - rect.x);
                    if *major {
                        c.fill(rule(LABEL_X, rect.y, right), t.line);
                    }
                    text(c, LABEL_X, y, &fit(title, style, right - LABEL_X), style, t.accent);
                    let mut y = rect.y + line.note_top;
                    for note in &line.notes {
                        text(c, LABEL_X, y + NOTE_HEIGHT / 2.0, note, NOTE, t.muted);
                        y += NOTE_HEIGHT;
                    }
                }
                Row::Setting(setting) => row(c, t, view, i, rect, setting),
            }
        }
    });
    if let Some(thumb) = list.thumb() {
        let hover = matches!(view.hover, Some(Target::Scrollbar(_)));
        c.rounded(thumb, 2.0, if hover { t.muted } else { t.line_strong });
    }
}

fn choices(c: &mut Canvas, t: &Theme, view: &SettingsView) {
    let Some(rect) = choice_rect(view) else { return };
    c.rounded(Rect::new(rect.x + 2.0, rect.y + 5.0, rect.width, rect.height), 14.0, Rgb::hex(0x05090f));
    c.rounded(rect, 12.0, t.panel);
    c.outline(rect, 12.0, 1.0, t.line_strong);
    let style = TextStyle::new(Face::SemiBold, 13.5);
    let badge_style = TextStyle::new(Face::Bold, 9.5);
    let (start, vis) = super::layout::choice_window(view);
    for (slot, i) in (start..start + vis).enumerate() {
        let raw_label = &view.choices[i];
        let (label, is_default) = match raw_label.strip_suffix("\x00default") {
            Some(clean) => (clean, true),
            None => (raw_label.as_str(), false),
        };
        let row = Rect::new(rect.x + 5.0, rect.y + 4.0 + slot as f32 * 34.0, rect.width - 10.0, 32.0);
        let current = view.choosing == Some(i);
        if current {
            c.rounded(row, 8.0, t.surface);
            c.circle(Point::new(row.right() - 14.0, row.center().y), 3.0, t.accent);
        }
        let mut right_reserve = 28.0;
        if is_default {
            let bw = measure("default", badge_style) + 12.0;
            let bx = row.right() - 26.0 - bw;
            let badge = Rect::new(bx, row.center().y - 8.5, bw, 17.0);
            c.rounded(badge, 8.5, t.panel.mix(t.accent, 0.16));
            c.outline(badge, 8.5, 1.0, t.accent.mix(t.line_strong, 0.45));
            centred(c, badge, "default", badge_style, t.accent);
            right_reserve += bw + 6.0;
        }
        let text = fit(label, style, (row.width - 14.0 - right_reserve).max(40.0));
        c.text(Point::new(row.x + 10.0, baseline(row.center().y, style)), &text, style, if current { t.fg } else { t.muted });
    }
}

fn row(c: &mut Canvas, t: &Theme, view: &SettingsView, i: usize, rect: Rect, setting: &Setting) {
    let selected = view.selected == i;
    let hovered = matches!(
        view.hover,
        Some(
            Target::Row(r)
                | Target::Previous(r)
                | Target::Next(r)
                | Target::Switch(r)
                | Target::Slider(r, _)
                | Target::Press(r)
        ) if r == i
    );
    let card = Rect::new(rect.x, rect.y + 2.0, rect.width, (rect.height - 4.0).max(1.0));
    if selected {
        c.surface(card, 14.0, t.panel.mix(t.surface, 0.65));
        c.outline(card, 14.0, 1.0, t.accent.mix(t.line_strong, 0.5));
    } else if hovered {
        c.surface(card, 14.0, t.panel.mix(t.surface, 0.45));
        c.outline(card, 14.0, 1.0, t.line_strong.mix(t.accent, 0.3));
    } else {
        c.surface(card, 14.0, t.panel);
        c.outline(card, 14.0, 1.0, t.line);
    }
    let y = rect.center().y;
    let control = control_rect(&setting.control, y);
    let label = label(setting, control);
    text(c, LABEL_X, y, &label.text, LABEL, t.fg);
    if let (Some(tag), Some(bounds)) = (&setting.tag, label.tag) {
        // Locked is information, not an alarm: a quiet Lumen pill instead of
        // the old square amber warning box.
        let radius = bounds.height * 0.5;
        c.rounded(bounds, radius, t.surface);
        c.outline(bounds, radius, 1.0, t.line_strong);
        centred(c, bounds.inset(4.0), &tag.text, TAG, t.muted);
    }
    if let Some(dot) = label.dot {
        c.circle(dot, DOT_RADIUS, t.accent);
    }

    let hover = view.hover;
    let pressed = hover == Some(Target::Press(i));
    match &setting.control {
        Control::Stepper { value, index, count } => {
            let hover = match hover {
                Some(Target::Previous(n)) if n == i => -1,
                Some(Target::Next(n)) if n == i => 1,
                _ => 0,
            };
            let stepper = Stepper {
                value, pips: (*index, *count), previous: *index > 0, next: *index < count.saturating_sub(1),
                hover, selected,
            };
            widgets::stepper(c, t, control, &stepper);
        }
        Control::Switch(on) => {
            if hover == Some(Target::Switch(i)) {
                c.rounded(highlight(control), 16.0, t.hover);
            }
            widgets::switch(c, t, control, *on);
        }
        Control::Slider { value, fraction } => {
            if matches!(hover, Some(Target::Slider(n, _)) if n == i) {
                c.rounded(highlight(control), 7.0, t.hover);
            }
            widgets::slider(c, t, control, *fraction);
            let bounds = slider_value(control);
            let s = fit(value, VALUE, bounds.width);
            text(c, bounds.right() - measure(&s, VALUE), y, &s, VALUE, t.fg);
        }
        Control::Key { text, listening } => {
            let look = if *listening { ButtonLook::Listening } else { ButtonLook::Key };
            widgets::button(c, t, control, text, look, pressed, selected);
        }
        Control::Button(text) => widgets::button(c, t, control, text, ButtonLook::Plain, pressed, selected),
        Control::Pad { buttons, look } => {
            c.rounded(control, 9.0, t.surface);
            c.outline(control, 9.0, 1.0, if selected { t.line_strong } else { t.line });
            let row = crate::pad::row_width(buttons, *look, super::PAD_ICON, super::PAD_GAP);
            let x = control.x + (control.width - row).max(0.0) / 2.0;
            crate::pad::draw_row(c, x, y, super::PAD_ICON, super::PAD_GAP, buttons, *look);
        }
        Control::Fixed(value) => centred(c, control, value, VALUE, t.muted),
    }
}

fn footer(c: &mut Canvas, t: &Theme, view: &SettingsView) {
    c.surface(FOOT, 0.0, t.panel);
    c.fill(rule(FOOT.x, FOOT.y, FOOT.right()), t.line);
    let style = TextStyle::new(Face::SemiBold, 14.0);
    let y = FOOT.center().y;
    let version = fit(&view.version, style, 240.0);
    let left = EDGE + text(c, EDGE, y, &version, style, t.muted) + 22.0;
    let mut x = FOOT.right() - EDGE;
    for hint in view.hints.iter().rev() {
        let start = x - widgets::key_hint_width(hint);
        if start < left {
            break;
        }
        widgets::key_hint(c, t, Point::new(start, y), hint);
        x = start - 15.0;
    }
    if let Some(status) = &view.status {
        let s = fit(&status.text, style, (x - left - 7.0).max(0.0));
        text(c, left, y, &s, style, if status.problem { t.danger } else { t.fg });
    }
}

#[cfg(test)]
mod tests {
    use super::tab_icon;
    use crate::icons::Category;

    #[test]
    fn every_settings_tab_has_its_own_icon_and_an_unknown_tab_has_the_gear() {
        let expected = [
            Category::Sliders,
            Category::Monitor,
            Category::Mouse,
            Category::Keyboard,
            Category::Gamepad,
            Category::DualSense,
            Category::Layout,
        ];
        for (i, kind) in expected.into_iter().enumerate() {
            assert!(std::mem::discriminant(&tab_icon(i)) == std::mem::discriminant(&kind), "tab {i}");
        }
        for i in [7, 8, 100, usize::MAX] {
            assert!(matches!(tab_icon(i), Category::Gear), "tab {i}");
        }
    }
}
