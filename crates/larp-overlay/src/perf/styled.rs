//! Minimal alternative faces for the compact F9 panel (`LARP_PERF_STYLE`).
//!
//! These draw from the same [`PerfView`] the classic panel uses; none of the
//! numbers is made here. The three faces are deliberately different kinds of
//! object: a round instrument (Halo), a glowing glass slab (Lumen), and a
//! typeset poster (Editorial).

use super::{FrameWarp, Lows, PerfStyle, PerfView};
use crate::text::{Face, TextStyle, baseline, fit, measure};
use crate::{Canvas, Picture, Point, Rect, Rgb, Size};
use std::f32::consts::TAU;

const NIGHT: Rgb = Rgb::hex(0x0b0c11);
const NIGHT_LINE: Rgb = Rgb::hex(0x2a2b33);
const WHITE: Rgb = Rgb::hex(0xf5f5f7);
const MUTED: Rgb = Rgb::hex(0x8e8e93);
const BLUE: Rgb = Rgb::hex(0x64d2ff);
const VIOLET: Rgb = Rgb::hex(0xbf5af2);

const PAPER: Rgb = Rgb::hex(0xf7f7f4);
const INK: Rgb = Rgb::hex(0x161618);
const PAPER_INK: Rgb = Rgb::hex(0x6e6e73);
const PAPER_RULE: Rgb = Rgb::hex(0xcfcfca);
const APPLE_BLUE: Rgb = Rgb::hex(0x007aff);

fn left(c: &mut Canvas, x: f32, y: f32, text: &str, style: TextStyle, colour: Rgb) -> f32 {
    x + c.text(Point::new(x, baseline(y, style)), text, style, colour)
}

fn right(c: &mut Canvas, x: f32, y: f32, text: &str, style: TextStyle, colour: Rgb) -> f32 {
    let start = x - measure(text, style);
    left(c, start, y, text, style, colour);
    start
}

fn centered(c: &mut Canvas, x: f32, y: f32, text: &str, style: TextStyle, colour: Rgb) -> f32 {
    left(c, x - measure(text, style) / 2.0, y, text, style, colour)
}

fn shown(view: &PerfView) -> Option<f32> {
    view.frame_generation.as_ref().map(|fg| fg.fps).filter(|v| v.is_finite()).or(view.fps)
}

fn fps_text(value: Option<f32>) -> String {
    match value {
        Some(v) if v.is_finite() && v >= 0.0 => format!("{:.0}", v.min(9999.0)),
        _ => "—".to_owned(),
    }
}

fn low_fps(ms: f32) -> String {
    if ms.is_finite() && ms > 0.0 {
        format!("{:.0}", (1000.0 / ms).min(9999.0))
    } else {
        "—".to_owned()
    }
}

fn frame_ms(view: &PerfView) -> Option<f32> {
    view.frame_ms.filter(|v| v.is_finite() && *v >= 0.0)
}

fn frame_number(view: &PerfView) -> String {
    frame_ms(view).map_or("—".to_owned(), |v| format!("{v:.1}"))
}

fn generation_badge(view: &PerfView) -> Option<String> {
    let fg = view.frame_generation.as_ref()?;
    let name = if fg.backend.is_empty() { "Frame gen" } else { &fg.backend };
    Some(format!("{name} {:.0}×", fg.ratio))
}

fn low_pair(lows: Option<Lows>) -> (String, String) {
    let Some(l) = lows else { return ("—".into(), "—".into()) };
    (low_fps(l.one_percent_ms), low_fps(l.tenth_percent_ms))
}

/// Time-based resampling of the last `SPAN_MS` milliseconds of frame times.
/// Walking backwards from the newest frame keeps the scroll speed constant
/// regardless of FPS or buffer length and prevents spikes from sticking at the right edge.
fn trace(frames: &[f32], width: f32, fill: f32) -> Vec<f32> {
    const SPAN_MS: f32 = 4000.0;
    let buckets = ((width / 2.0).round() as usize).clamp(48, 160);
    let mut samples = vec![fill; buckets];
    let mut has_any = false;
    let dt = SPAN_MS / buckets as f32;

    let mut f_idx = frames.len();
    let mut f_end = 0.0f32;
    let mut f_val = fill;

    for b in 0..buckets {
        let b_start = b as f32 * dt;
        let b_end = b_start + dt;
        let mut weighted = 0.0f32;
        let mut covered = 0.0f32;

        while covered < dt - 1e-4 {
            let cur_t = b_start + covered;
            if cur_t >= f_end - 1e-4 {
                let mut found = false;
                while f_idx > 0 {
                    f_idx -= 1;
                    let v = frames[f_idx];
                    if v.is_finite() && v > 0.01 {
                        f_end += v;
                        f_val = v;
                        has_any = true;
                        found = true;
                        break;
                    }
                }
                if !found {
                    let rem = dt - covered;
                    weighted += fill * rem;
                    covered += rem;
                    break;
                }
            }
            let overlap_end = b_end.min(f_end);
            let span = (overlap_end - cur_t).max(0.0);
            if span <= 0.0 {
                break;
            }
            weighted += f_val * span;
            covered += span;
        }
        samples[buckets - 1 - b] = if covered > 0.0 { weighted / covered } else { fill };
    }

    if !has_any {
        samples.fill(fill);
    }
    samples
}

/// The points of the frame-time line across `r`, and its last point.
fn spark_points(r: Rect, frames: &[f32], frame_ms: Option<f32>) -> Vec<Point> {
    if frames.iter().filter(|v| v.is_finite() && **v >= 0.0).count() < 2 {
        return Vec::new();
    }
    let typical = frame_ms.filter(|v| v.is_finite() && *v > 0.0).unwrap_or(16.7).max(0.1);
    let samples = trace(frames, r.width, typical);
    let low = (typical * 0.4).max(0.0);
    let high = (typical * 1.8).max(low + 2.0);
    let span = high - low;
    let raw: Vec<Point> = samples
        .iter()
        .enumerate()
        .map(|(i, &v)| {
            let x = r.x + i as f32 / (samples.len() - 1) as f32 * r.width;
            let y = (r.bottom() - ((v - low) / span).clamp(0.0, 1.0) * r.height).clamp(r.y, r.bottom());
            Point::new(x, y)
        })
        .collect();
    smooth_path(&raw)
}

/// A second pass of Chaikin corner cutting. The line keeps its real peaks
/// but turns smoothly through them instead of gathering into a sharp kink.
fn smooth_path(points: &[Point]) -> Vec<Point> {
    let mut out = points.to_vec();
    for _ in 0..1 {
        if out.len() < 3 {
            return out;
        }
        let mut next = Vec::with_capacity(out.len() * 2);
        next.push(out[0]);
        for pair in out.windows(2) {
            let (a, b) = (pair[0], pair[1]);
            next.push(Point::new(a.x * 0.75 + b.x * 0.25, a.y * 0.75 + b.y * 0.25));
            next.push(Point::new(a.x * 0.25 + b.x * 0.75, a.y * 0.25 + b.y * 0.75));
        }
        next.push(*out.last().expect("at least three points"));
        out = next;
    }
    out
}

fn stroke_gradient(c: &mut Canvas, points: &[Point], width: f32, from: Rgb, to: Rgb) {
    let n = points.len().saturating_sub(1);
    for (i, pair) in points.windows(2).enumerate() {
        let t = if n == 0 { 0.0 } else { i as f32 / n as f32 };
        c.line(pair, width, from.mix(to, t));
    }
}

/// **Halo** — a round instrument. The frame-time history is a radial line
/// around the figure; there is no rectangle to read, just one number in the
/// middle of its own waveform.
pub(super) fn halo(view: &PerfView, scale: f32, opacity: u32) -> Picture {
    const D: f32 = 184.0;
    let centre = Point::new(D / 2.0, D / 2.0);
    let mut c = Canvas::panel(Size::new(D, D), scale, NIGHT, opacity);
    c.glow(centre, 92.0, Rgb::hex(0x0a84ff), 0.15);

    // The full circle the history is read against.
    let track: Vec<Point> = (0..=96)
        .map(|i| {
            let a = -std::f32::consts::FRAC_PI_2 + i as f32 / 96.0 * TAU;
            Point::new(centre.x + a.cos() * 83.0, centre.y + a.sin() * 83.0)
        })
        .collect();
    c.line(&track, 0.75, NIGHT_LINE);

    let samples = trace(&view.frames_ms, 288.0, view.frame_ms.filter(|v| v.is_finite() && *v > 0.0).unwrap_or(16.7));
    if samples.len() >= 2 {
        let longest = samples.iter().copied().fold(0.0, f32::max);
        let typical = frame_ms(view).unwrap_or(16.7);
        let top = (longest * 1.06).max(typical * 1.28).max(1.0);
        let n = samples.len();
        let points: Vec<Point> = (0..=n)
            .map(|i| {
                let value = samples[i % n];
                let radius = 64.0 + (value / top).clamp(0.0, 1.0) * 13.0;
                let a = -std::f32::consts::FRAC_PI_2 + i as f32 / n as f32 * TAU;
                Point::new(centre.x + a.cos() * radius, centre.y + a.sin() * radius)
            })
            .collect();
        for i in 0..n {
            let t = i as f32 / (n - 1).max(1) as f32;
            c.line(&[points[i], points[i + 1]], 1.55, BLUE.mix(VIOLET, t * 0.8));
        }
        let now = points[n - 1];
        c.glow(now, 11.0, BLUE, 0.9);
        c.circle(now, 1.9, WHITE);
    }

    let badge = view.frame_generation.as_ref().map(|fg| format!("FG {:.0}×", fg.ratio));
    if let Some(badge) = badge {
        centered(&mut c, centre.x, 43.0, &badge, TextStyle::new(Face::SemiBold, 9.0), BLUE);
    }
    let big = TextStyle::new(Face::Heading, 48.0);
    let number = fps_text(shown(view));
    centered(&mut c, centre.x, 82.0, &number, big, WHITE);
    centered(&mut c, centre.x, 104.0, "fps", TextStyle::new(Face::SemiBold, 10.5), MUTED);

    let detail = TextStyle::new(Face::SemiBold, 9.2);
    let real = view.fps.filter(|v| view.frame_generation.is_some() && v.is_finite());
    let line = match (real, frame_ms(view)) {
        (Some(real), Some(ms)) => format!("{real:.0} real · {ms:.1} ms"),
        (Some(real), None) => format!("{real:.0} real"),
        (None, Some(ms)) => format!("{ms:.1} ms"),
        _ => String::new(),
    };
    if !line.is_empty() {
        centered(&mut c, centre.x, 121.0, &line, detail, MUTED);
    }
    let (low1, low01) = low_pair(view.lows);
    centered(&mut c, centre.x, 135.0, &format!("1% {low1} · 0.1% {low01}"), TextStyle::new(Face::Regular, 8.6), WHITE.mix(MUTED, 0.45));

    c.outline(Rect::new(0.0, 0.0, D, D), D / 2.0, 1.0, NIGHT_LINE);
    c.finish(D / 2.0)
}

/// **Lumen** — one glowing slab in the spirit of Apple's liquid glass: the
/// scene shows through, a cold light blooms behind a single centred figure,
/// the figures underneath stay quiet and the graph is the only strong ink.
pub(super) fn lumen(view: &PerfView, scale: f32, opacity: u32) -> Picture {
    const W: f32 = 356.0;
    const H: f32 = 162.0;
    let mut c = Canvas::panel(Size::new(W, H), scale, Rgb::hex(0x070a12), opacity);
    c.glow(Point::new(W / 2.0, 30.0), 96.0, Rgb::hex(0x0a84ff), 0.25);
    c.glow(Point::new(W - 34.0, 76.0), 52.0, VIOLET, 0.10);
    let _ = crate::brand::logo_faded(&mut c, W - 16.0, H - 14.0, W * 0.26, 0.55);

    if let Some(badge) = generation_badge(view) {
        left(&mut c, 16.0, 14.0, &badge, TextStyle::new(Face::SemiBold, 11.0), BLUE);
    }
    if let Some((render, out)) = view.render {
        let res_txt = if render != out {
            format!("{}×{} → {}×{}", render[0], render[1], out[0], out[1])
        } else {
            format!("{}×{}", out[0], out[1])
        };
        right(&mut c, W - 16.0, 14.0, &res_txt, TextStyle::new(Face::SemiBold, 11.0), BLUE);
    }
    let hero = TextStyle::new(Face::Heading, 42.5);
    let number = fps_text(shown(view));
    let unit = TextStyle::new(Face::SemiBold, 12.5);
    let l = measure(&number, hero);
    let u = measure("fps", unit);
    let total = l + 5.0 + u;
    let x0 = (W - total) / 2.0;
    left(&mut c, x0, 30.5, &number, hero, WHITE);
    left(&mut c, x0 + l + 5.0, 40.0, "fps", unit, MUTED);

    let (low1, low01) = low_pair(view.lows);
    let real = view.fps.filter(|v| view.frame_generation.is_some() && v.is_finite());
    let mut parts: Vec<String> = Vec::new();
    if let Some(real) = real {
        parts.push(format!("{real:.0} real"));
    }
    if frame_ms(view).is_some() {
        parts.push(format!("{} ms", frame_number(view)));
    }
    parts.push(format!("1% {low1}"));
    parts.push(format!("0.1% {low01}"));
    let detail = TextStyle::new(Face::SemiBold, 11.5);
    let text = parts.join(" · ");
    centered(&mut c, W / 2.0, 56.0, &text, detail, WHITE.mix(MUTED, 0.45));

    let graph = Rect::new(16.0, 72.0, W - 32.0, 22.0);
    let base_y = (graph.bottom() - (0.6 / 1.4) * graph.height).round();
    c.line(&[Point::new(graph.x, base_y), Point::new(graph.right(), base_y)], 0.75, NIGHT_LINE);
    let pts = spark_points(graph, &view.frames_ms, view.frame_ms);
    if pts.len() >= 2 {
        let mut area = pts.clone();
        area.push(Point::new(graph.right(), graph.bottom()));
        area.push(Point::new(graph.x, graph.bottom()));
        c.polygon(&area, Rgb::hex(0x070a12).mix(BLUE, 0.16));
        stroke_gradient(&mut c, &pts, 1.45, BLUE, VIOLET);
        if let Some(&last) = pts.last() {
            c.glow(last, 12.0, BLUE, 0.85);
            c.circle(last, 1.8, WHITE);
        }
    }
    c.fill(Rect::new(16.0, 103.0, W - 32.0, 1.0), NIGHT_LINE);
    let gpu = view.full.as_deref().map_or("—".to_owned(), |f| percent(f.gpu_percent));
    let vram = view
        .full
        .as_deref()
        .and_then(|f| f.vram.as_ref())
        .map_or("—".to_owned(), |v| format!("{:.1} GB", gigabytes(v.used)));
    let cpu = view
        .full
        .as_deref()
        .map_or("—".to_owned(), |f| percent(f.cpu.as_ref().map(|cpu| cpu.own)));
    let label_st = TextStyle::new(Face::SemiBold, 11.5);
    let val_st = TextStyle::new(Face::SemiBold, 14.5);
    let stats = [("GPU", &gpu), ("VRAM", &vram), ("CPU", &cpu)];
    let col_w = (W - 32.0) / 3.0;
    for (i, (k, v)) in stats.iter().enumerate() {
        let x0 = 16.0 + i as f32 * col_w;
        let kw = measure(k, label_st);
        let vw = measure(v, val_st);
        let x = match i {
            0 => x0,
            1 => x0 + (col_w - (kw + 5.0 + vw)) / 2.0,
            _ => x0 + col_w - (kw + 5.0 + vw),
        };
        left(&mut c, x, 124.0, k, label_st, MUTED);
        left(&mut c, x + kw + 5.0, 124.0, v, val_st, WHITE);
    }
    c.outline(Rect::new(0.0, 0.0, W, H), 26.0, 1.0, Rgb::hex(0x243246));
    c.finish(26.0)
}

/// **Lumen Mini** — the smallest face: the shown frame rate and the strip.
/// Nothing else: no label, no lows, no box inside the box.
pub(super) fn lumen_mini(view: &PerfView, scale: f32, opacity: u32) -> Picture {
    const W: f32 = 356.0;
    const H: f32 = 70.0;
    let mut c = Canvas::panel(Size::new(W, H), scale, Rgb::hex(0x070a12), opacity);
    c.glow(Point::new(31.0, 18.0), 46.0, Rgb::hex(0x0a84ff), 0.24);
    let _ = crate::brand::logo_faded(&mut c, W - 12.0, 18.0, W * 0.24, 0.5);
    let hero = TextStyle::new(Face::Heading, 44.0);
    let unit = TextStyle::new(Face::SemiBold, 10.5);
    let number = fps_text(shown(view));
    let x = left(&mut c, 18.0, 35.0, &number, hero, WHITE);
    let end = left(&mut c, x + 5.0, 43.0, "fps", unit, MUTED);
    let gx = end + 16.0;
    let graph = Rect::new(gx, 21.0, (W - 20.0 - gx).max(0.0), 28.0);
    let base_y = (graph.bottom() - (0.6 / 1.4) * graph.height).round();
    c.line(&[Point::new(graph.x, base_y), Point::new(graph.right(), base_y)], 0.75, NIGHT_LINE);
    let pts = spark_points(graph, &view.frames_ms, view.frame_ms);
    if pts.len() >= 2 {
        stroke_gradient(&mut c, &pts, 1.15, BLUE, VIOLET);
        if let Some(&last) = pts.last() {
            c.glow(last, 7.0, BLUE, 0.8);
            c.circle(last, 1.3, WHITE);
        }
    }
    c.outline(Rect::new(0.0, 0.0, W, H), 24.0, 1.0, Rgb::hex(0x243246));
    c.finish(24.0)
}

fn percent(value: Option<f32>) -> String {
    match value {
        Some(v) if v.is_finite() => format!("{:.0}%", v.clamp(0.0, 999.0)),
        _ => "—".to_owned(),
    }
}

fn bar(c: &mut Canvas, x: f32, y: f32, w: f32, h: f32, fraction: f32, colour: Rgb, track: Rgb) {
    if w <= 0.0 || h <= 0.0 {
        return;
    }
    let value = if fraction.is_finite() { fraction.clamp(0.0, 1.0) } else { 0.0 };
    c.rounded(Rect::new(x, y, w, h), h / 2.0, track);
    if value > 0.0 {
        c.rounded(Rect::new(x, y, (w * value).max(h), h), h / 2.0, colour);
    }
}

fn gigabytes(bytes: u64) -> f32 {
    bytes as f32 / (1024.0 * 1024.0 * 1024.0)
}

/// **Lumen Full** — the complete window in the same glass language. The big
/// figure, its graph and the slow tail come first; the machine's figures sit
/// underneath in two columns with thin meters, no boxes inside the card.
pub(super) fn lumen_full(view: &PerfView, scale: f32, opacity: u32) -> Picture {
    const W: f32 = 356.0;
    const H: f32 = 540.0;
    const PAD: f32 = 18.0;
    let mut c = Canvas::panel(Size::new(W, H), scale, Rgb::hex(0x070a12), opacity);
    c.glow(Point::new(110.0, 50.0), 160.0, Rgb::hex(0x0a84ff), 0.13);
    c.glow(Point::new(290.0, 290.0), 130.0, VIOLET, 0.055);
    let _ = crate::brand::logo_faded(&mut c, W - PAD, H - 18.0, W * 0.30, 0.65);

    let cap = TextStyle::new(Face::Bold, 13.5);
    let hero = TextStyle::new(Face::Heading, 62.0);
    let unit = TextStyle::new(Face::SemiBold, 12.0);
    let val = TextStyle::new(Face::SemiBold, 16.5);
    let val_row = TextStyle::new(Face::SemiBold, 14.0);
    let tiny = TextStyle::new(Face::Regular, 13.0);
    let track = Rgb::hex(0x1b2634);

    if let Some(badge) = generation_badge(view) {
        left(&mut c, PAD, 15.0, &badge, cap, BLUE);
    } else {
        left(&mut c, PAD, 15.0, "PERFORMANCE", cap, MUTED);
    }
    if let Some((render, out)) = view.render {
        let res_txt = if render != out {
            format!("{}×{} → {}×{}", render[0], render[1], out[0], out[1])
        } else {
            format!("{}×{}", out[0], out[1])
        };
        right(&mut c, W - PAD, 15.0, &res_txt, TextStyle::new(Face::SemiBold, 11.5), BLUE);
    }

    let number = fps_text(shown(view));
    let x = left(&mut c, PAD - 1.0, 46.0, &number, hero, WHITE);
    left(&mut c, x + 4.0, 58.0, "fps", unit, MUTED);
    if let Some(real) = view.fps.filter(|v| v.is_finite()) {
        right(&mut c, W - PAD, 40.0, &format!("{real:.0} real"), TextStyle::new(Face::SemiBold, 19.5), WHITE);
    }
    if let Some(ms) = frame_ms(view) {
        right(&mut c, W - PAD, 57.0, &format!("{ms:.1} ms per frame"), TextStyle::new(Face::Regular, 13.5), MUTED);
    }

    let graph = Rect::new(PAD, 77.0, W - 2.0 * PAD, 28.0);
    let base_y = (graph.bottom() - (0.6 / 1.4) * graph.height).round();
    c.line(&[Point::new(graph.x, base_y), Point::new(graph.right(), base_y)], 0.75, NIGHT_LINE);
    let pts = spark_points(graph, &view.frames_ms, view.frame_ms);
    if pts.len() >= 2 {
        let mut area = pts.clone();
        area.push(Point::new(graph.right(), graph.bottom()));
        area.push(Point::new(graph.x, graph.bottom()));
        c.polygon(&area, Rgb::hex(0x070a12).mix(BLUE, 0.15));
        stroke_gradient(&mut c, &pts, 1.4, BLUE, VIOLET);
        if let Some(&last) = pts.last() {
            c.glow(last, 11.0, BLUE, 0.8);
            c.circle(last, 1.8, WHITE);
        }
    }

    let (low1, low01) = low_pair(view.lows);
    let longest = view
        .lows
        .map(|l| if l.longest_ms.is_finite() && l.longest_ms > 0.0 { format!("{:.0} ms", l.longest_ms) } else { "—".to_owned() })
        .unwrap_or_else(|| "—".to_owned());
    let names = ["1% LOW", "0.1% LOW", "LONGEST"];
    let values = [format!("{low1} fps"), format!("{low01} fps"), longest];
    let col = (W - 2.0 * PAD) / 3.0;
    for i in 0..3 {
        let x = PAD + i as f32 * col;
        if i > 0 {
            c.fill(Rect::new(x - 11.0, 121.0, 1.0, 19.0), NIGHT_LINE);
        }
        left(&mut c, x, 124.0, names[i], cap, MUTED);
        left(&mut c, x, 139.0, &values[i], TextStyle::new(Face::SemiBold, 18.5), WHITE);
    }
    c.fill(Rect::new(PAD, 155.0, W - 2.0 * PAD, 1.0), NIGHT_LINE);

    let Some(full) = view.full.as_deref() else {
        c.outline(Rect::new(0.0, 0.0, W, H), 30.0, 1.0, Rgb::hex(0x243246));
        return c.finish(30.0);
    };

    // One column: machine figures under the graph, then the VRAM block below.
    let left_x = PAD;
    let right_x = PAD;
    let left_w = W - 2.0 * PAD;
    let right_w = W - 2.0 * PAD;
    let lower = 172.0;

    // GPU: busy, its meter, then the quiet sentence under it.
    left(&mut c, left_x, 174.0, "GPU", cap, MUTED);
    right(&mut c, left_x + left_w, 174.0, &percent(full.gpu_percent), val, WHITE);
    bar(&mut c, left_x, 184.0, left_w, 4.5, full.gpu_percent.unwrap_or(0.0) / 100.0, BLUE, track);
    let mut gpu_note: Vec<String> = Vec::new();
    if let Some(t) = full.gpu_temp_c {
        gpu_note.push(format!("{t} °C"));
    }
    if let Some(mb) = full.copied_mb.filter(|v| v.is_finite()) {
        gpu_note.push(format!("{mb:.1} MB copied per frame"));
    }
    if !gpu_note.is_empty() {
        left(&mut c, left_x, 197.0, &gpu_note.join(" · "), tiny, MUTED);
    }

    // CPU: the process's share vs whole PC, dual-layer meter, core peak & temperature.
    let cpu_own = full.cpu.as_ref().map_or(0.0, |c| c.own);
    let cpu_pc = full.cpu.as_ref().map_or(0.0, |c| c.pc);
    left(&mut c, left_x, 216.0, "CPU", cap, MUTED);
    let cpu_head = if full.cpu.is_some() {
        format!("{cpu_own:.0}%  /  PC {cpu_pc:.0}%")
    } else {
        "—".to_owned()
    };
    right(&mut c, left_x + left_w, 216.0, &cpu_head, val, WHITE);
    bar(&mut c, left_x, 226.0, left_w, 4.5, cpu_pc / 100.0, VIOLET.mix(track, 0.35), track);
    if cpu_own > 0.0 {
        let own_w = (left_w * (cpu_own / 100.0).clamp(0.0, 1.0)).max(4.5);
        c.rounded(Rect::new(left_x, 226.0, own_w, 4.5), 2.25, BLUE);
    }
    if let Some(cpu) = &full.cpu {
        let mut parts = Vec::new();
        if let Some(t) = cpu.busiest_thread.filter(|v| v.is_finite()) {
            parts.push(format!("core {t:.0}%"));
        }
        let mut line_x = if parts.is_empty() {
            left_x
        } else {
            left(&mut c, left_x, 239.0, &parts.join(" · "), tiny, MUTED)
        };
        if let Some(temp) = full.cpu_temp_c {
            let temp_col = if temp >= 88 {
                Rgb::hex(0xff453a)
            } else if temp >= 75 {
                Rgb::hex(0xffd60a)
            } else {
                BLUE.mix(WHITE, 0.3)
            };
            let prefix = if parts.is_empty() { "" } else { " · " };
            line_x = left(&mut c, line_x, 239.0, &format!("{prefix}{temp} °C"), tiny, temp_col);
        }
        let _ = line_x;
    }

    // RAM: the process's private bytes against the PC's total.
    left(&mut c, left_x, 260.0, "RAM", cap, MUTED);
    let ram_text = if full.ram_total > 0 {
        format!("{:.1} / {:.0} GB", gigabytes(full.ram), gigabytes(full.ram_total))
    } else {
        format!("{:.1} GB", gigabytes(full.ram))
    };
    right(&mut c, left_x + left_w, 260.0, &ram_text, val_row, WHITE);
    if full.ram_total > 0 {
        bar(&mut c, left_x, 270.0, left_w, 4.5, full.ram as f32 / full.ram_total as f32, BLUE, track);
    }

    // VRAM: used against the card's budget, then the pools as a small key.
    let vram_y = 295.0;
    left(&mut c, right_x, vram_y, "VRAM", cap, MUTED);
    if let Some(vram) = &full.vram {
        let text = if vram.budget > 0 {
            format!("{:.1} / {:.1} GB", gigabytes(vram.used), gigabytes(vram.budget))
        } else {
            format!("{:.1} GB", gigabytes(vram.used))
        };
        right(&mut c, right_x + right_w, vram_y, &text, val_row, WHITE);
        let total = if vram.budget > 0 { vram.budget } else { vram.used.max(1) };
        let used_frac = (vram.used as f32 / total as f32).clamp(0.0, 1.0);
        let by = 305.0;
        bar(&mut c, right_x, by, right_w, 7.0, 1.0, track, track);
        let mut at = right_x;
        let pool_colours = [BLUE, VIOLET, Rgb::hex(0x30d158), Rgb::hex(0xffd60a), Rgb::hex(0xff9f0a), Rgb::hex(0x5e5ce6)];
        let filled = right_w * used_frac;
        let sum: u64 = vram.pools.iter().map(|p| p.bytes).sum();
        for (i, pool) in vram.pools.iter().take(6).enumerate() {
            let share = if sum > 0 { pool.bytes as f32 / sum as f32 * filled } else { 0.0 };
            let w = share.max(0.0).min(right_x + right_w - at);
            if w > 0.0 {
                c.rounded(Rect::new(at, by, w, 7.0), 3.5, pool_colours[i % pool_colours.len()]);
            }
            at += w;
        }
        if sum == 0 && filled > 0.0 {
            c.rounded(Rect::new(right_x, by, filled, 7.0), 3.5, BLUE);
        }
        let legend = TextStyle::new(Face::Regular, 14.0);
        for (i, pool) in vram.pools.iter().take(6).enumerate() {
            let row_y = 327.0 + i as f32 * 16.5;
            let colour = pool_colours[i % pool_colours.len()];
            c.circle(Point::new(right_x + 3.0, row_y), 2.2, colour);
            left(&mut c, right_x + 9.0, row_y, &fit(&pool.name, legend, right_w - 46.0), legend, MUTED);
            right(&mut c, right_x + right_w, row_y, &format!("{:.1}", gigabytes(pool.bytes)), legend, WHITE);
        }
        if let Some((used, budget)) = full.shared.filter(|(_, budget)| *budget > 0) {
            let y = 431.0;
            left(&mut c, right_x, y, "SHARED", cap, MUTED);
            right(&mut c, right_x + right_w, y, &format!("{:.1} / {:.1} GB", gigabytes(used), gigabytes(budget)), val_row, MUTED);
        }
    }

    // Frame Warp above Pipelines, at the bottom above the logo.
    left(&mut c, left_x, 456.0, "FRAME WARP", cap, MUTED);
    let (fw_text, fw_warn) = match &full.frame_warp {
        Some(FrameWarp::Active { input_age_ms, gpu_ms, degrees }) => {
            (format!("{degrees:.1}° · {gpu_ms:.1} ms · input {input_age_ms:.0} ms"), false)
        }
        Some(FrameWarp::Note { text, problem }) => (text.clone(), *problem),
        None => ("off".to_owned(), false),
    };
    right(&mut c, left_x + left_w, 456.0, &fit(&fw_text, val_row, left_w - 92.0), val_row, if fw_warn { Rgb::hex(0xffc266) } else { WHITE });
    left(&mut c, left_x, 476.0, "PIPELINES", cap, MUTED);
    let mut pipes = format!("{} ready", crate::count(full.pipelines.ready));
    if full.pipelines.making > 0 || full.pipelines.queued > 0 {
        pipes.push_str(&format!(" · {} building", full.pipelines.making + full.pipelines.queued));
    }
    right(&mut c, left_x + left_w, 476.0, &pipes, val_row, WHITE);
    if let Some(lim) = &view.limiter {
        left(&mut c, left_x, 496.0, "LIMIT", cap, MUTED);
        let txt = match &lim.figure {
            Some(fig) => format!("{} · {fig}", lim.headline),
            None => lim.headline.clone(),
        };
        let col = if lim.urgent { Rgb::hex(0xffd60a) } else { BLUE.mix(WHITE, 0.25) };
        right(&mut c, left_x + left_w, 496.0, &fit(&txt, val_row, left_w - 64.0), val_row, col);
    }

    c.outline(Rect::new(0.0, 0.0, W, H), 30.0, 1.0, Rgb::hex(0x243246));
    c.finish(30.0)
}

/// **Editorial** — a light, typeset card: one very large black figure, the
/// small context under it, then two hairlines of data and the frame-time
/// line. No columns, no boxes inside the box.
pub(super) fn editorial(view: &PerfView, scale: f32, opacity: u32) -> Picture {
    const W: f32 = 236.0;
    const H: f32 = 190.0;
    const PAD: f32 = 18.0;
    let mut c = Canvas::panel(Size::new(W, H), scale, PAPER, opacity);
    let caption = TextStyle::new(Face::SemiBold, 9.0);
    let hero = TextStyle::new(Face::Heading, 88.0);
    let unit = TextStyle::new(Face::SemiBold, 12.0);
    let quiet = TextStyle::new(Face::SemiBold, 11.5);
    let label = TextStyle::new(Face::Regular, 10.0);

    if let Some(badge) = generation_badge(view) {
        right(&mut c, W - PAD, 18.0, &badge, caption, APPLE_BLUE);
    }
    let number = fps_text(shown(view));
    let x = left(&mut c, PAD - 2.0, 71.0, &number, hero, INK);
    left(&mut c, x + 4.0, 87.0, "fps", unit, PAPER_INK);

    let real = view.fps.filter(|v| view.frame_generation.is_some() && v.is_finite());
    let sub = match (real, frame_ms(view)) {
        (Some(real), Some(ms)) => format!("{real:.0} real · {ms:.1} ms per frame"),
        (None, Some(ms)) => format!("{ms:.1} ms per frame"),
        (Some(real), None) => format!("{real:.0} real"),
        _ => String::new(),
    };
    if !sub.is_empty() {
        left(&mut c, PAD, 112.0, &sub, quiet, PAPER_INK);
    }

    c.fill(Rect::new(PAD, 130.0, W - 2.0 * PAD, 1.0), PAPER_RULE);
    let (low1, low01) = low_pair(view.lows);
    right(&mut c, W - PAD, 146.0, &format!("0.1%  {low01}"), label, INK);
    left(&mut c, PAD, 146.0, &format!("1%  {low1}"), label, INK);

    let graph = Rect::new(PAD, 162.0, W - 2.0 * PAD, 14.0);
    let pts = spark_points(graph, &view.frames_ms, view.frame_ms);
    if pts.len() >= 2 {
        c.line(&pts, 1.35, APPLE_BLUE);
    }
    c.outline(Rect::new(0.0, 0.0, W, H), 30.0, 1.0, PAPER_RULE);
    c.finish(30.0)
}

pub(super) fn draw(view: &PerfView, style: PerfStyle, scale: f32, opacity: u32) -> Picture {
    match style {
        PerfStyle::Halo => halo(view, scale, opacity),
        PerfStyle::Lumen => lumen(view, scale, opacity),
        PerfStyle::Editorial => editorial(view, scale, opacity),
        PerfStyle::LumenMini => lumen_mini(view, scale, opacity),
        PerfStyle::LumenFull => lumen_full(view, scale, opacity),
        PerfStyle::Classic => view.draw_with_opacity(&crate::Theme::OCEAN, scale, opacity),
    }
}

pub(super) fn size(style: PerfStyle) -> Size {
    match style {
        PerfStyle::Halo => Size::new(184.0, 184.0),
        PerfStyle::Lumen => Size::new(444.0, 166.0),
        PerfStyle::Editorial => Size::new(236.0, 190.0),
        PerfStyle::LumenMini => Size::new(444.0, 70.0),
        PerfStyle::LumenFull => Size::new(444.0, 500.0),
        PerfStyle::Classic => Size::new(196.0, 86.0),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::perf::{FrameGeneration, PerfView};

    fn sample() -> PerfView {
        PerfView {
            fps: Some(20.0),
            frame_ms: Some(50.0),
            frames_ms: vec![50.0; 240],
            frame_generation: Some(FrameGeneration { backend: "DLSS".into(), ratio: 2.0, fps: 40.0 }),
            lows: Some(Lows { one_percent_ms: 59.6, tenth_percent_ms: 70.0, longest_ms: 72.2 }),
            ..Default::default()
        }
    }

    #[test]
    fn styles_match_their_design_sizes_at_every_scale() {
        for style in [PerfStyle::Halo, PerfStyle::Lumen, PerfStyle::Editorial, PerfStyle::LumenMini, PerfStyle::LumenFull] {
            for scale in [0.75, 1.0, 1.32, 2.0] {
                let p = sample().draw_styled(style, &crate::Theme::OCEAN, scale, 88);
                let want = size(style);
                assert_eq!(p.width, (want.width * scale).round() as u32, "{style:?} {scale}");
                assert_eq!(p.height, (want.height * scale).round() as u32, "{style:?} {scale}");
                assert_eq!(p.pixels.len(), (p.width * p.height) as usize);
            }
        }
    }

    #[test]
    fn empty_view_still_draws() {
        let empty = PerfView::default();
        for style in [PerfStyle::Halo, PerfStyle::Lumen, PerfStyle::Editorial, PerfStyle::LumenMini, PerfStyle::LumenFull] {
            let p = empty.draw_styled(style, &crate::Theme::OCEAN, 1.0, 88);
            assert!(p.width > 0 && p.height > 0);
        }
    }
}
