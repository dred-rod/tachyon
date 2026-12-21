//! The small performance panel: one line in the style of the others, the frame rate (and with frame
//! generation the rate shown), then unless hidden the frame time and the 1 % low.

use super::super::panels::{self, Part};
use super::canvas::{Align, Canvas};
use super::paint::{O_BG, O_BORDER, O_CYAN, O_LABEL, O_WHITE, Snapshot};

/// The reference's height: layouts are drawn for a screen of this many pixels and scaled to the
/// screen's own.
const REF_H: f32 = 941.0;

/// Reference units to pixels for a screen `height` high.
pub(super) fn scale(height: u32) -> f32 {
    (height as f32 / REF_H).max(0.5)
}

/// The small panel: one line in the medium panel's style, the frame rate (and with frame
/// generation the rate shown), then unless hidden the frame time and the 1 % low.
#[inline(never)]
pub(super) fn paint(s: &Snapshot, height: u32) -> Canvas {
    let k = scale(height) * panels::scale();
    let mut parts: Vec<(String, i32, [u8; 3])> = if s.generation.0 > 1 {
        vec![
            (format!("{:.0}", s.screen_fps), 600, O_WHITE),
            (format!("({:.0} real)", s.fps), 400, O_CYAN),
            ("fps".into(), 400, O_LABEL),
        ]
    } else {
        vec![
            (format!("{:.0}", s.fps), 600, O_WHITE),
            ("fps".into(), 400, O_LABEL),
        ]
    };
    if panels::shows(Part::SmallDetail) {
        parts.push((format!("{:.1}", s.frame_ms), 600, O_WHITE));
        parts.push(("ms".into(), 400, O_LABEL));
        if s.counted {
            parts.push(("1%".into(), 400, O_LABEL));
            parts.push((format!("{:.0}", s.low1_fps), 600, O_WHITE));
        }
    }
    let size = 18.0;
    let pad = 14.0;
    let gaps: Vec<f32> = parts
        .iter()
        .enumerate()
        .map(|(i, p)| {
            if i == 0 {
                0.0
            } else if p.1 == 600
                && parts[i - 1].1 == 400
                && parts[i - 1].0 != "FG"
                && parts[i - 1].0 != "1%"
            {
                14.0
            } else {
                6.0
            }
        })
        .collect();
    // Drawn on a wide picture first, then cut to what it took: the same room at both ends.
    let h = ((16.0 + 18.0) * k).ceil() as u32;
    let mut c = Canvas::new((1400.0 * k).ceil() as u32, h);
    c.k = k;
    let mut x = pad;
    for (i, (t, weight, colour)) in parts.iter().enumerate() {
        x += gaps[i];
        // (Each text's middle on the box's: the figures are drawn larger than the size asked,
        // `canvas::FIGURES`, and Bahnschrift sits a little lower in its cell.)
        let (drawn, lift) = if *weight >= 600 {
            (size * super::canvas::FIGURES, 1.5)
        } else {
            (size, 0.0)
        };
        let mid = (8.0 + 9.0) - lift;
        x += c.text(
            x * k,
            (mid - drawn * 0.62) * k,
            size * k,
            *weight,
            *colour,
            1.0,
            Align::Left,
            t,
        ) / k;
    }
    let w = (((x + pad) * k).ceil() as u32).min(c.w);
    let mut out = Canvas::new(w, h);
    out.k = k;
    let r = 8.0 * k;
    out.round_rect(0.0, 0.0, w as f32, h as f32, r, O_BG, 0.78);
    out.round_stroke(0.5, 0.5, w as f32 - 1.0, h as f32 - 1.0, r, 1.0, O_BORDER, 0.14);
    for row in 0..h {
        let from = (row * c.w * 4) as usize;
        let to = (row * w * 4) as usize;
        for col in 0..w as usize {
            let sp = &c.px[from + col * 4..from + col * 4 + 4];
            let sa = sp[3] as f32 / 255.0;
            if sa > 0.0 {
                let dp = &mut out.px[to + col * 4..to + col * 4 + 4];
                let inv = 1.0 - sa;
                dp[0] = (sp[0] as f32 + dp[0] as f32 * inv).round().min(255.0) as u8;
                dp[1] = (sp[1] as f32 + dp[1] as f32 * inv).round().min(255.0) as u8;
                dp[2] = (sp[2] as f32 + dp[2] as f32 * inv).round().min(255.0) as u8;
                dp[3] = (255.0 * sa + dp[3] as f32 * inv).round().min(255.0) as u8;
            }
        }
    }
    out
}
