//! Minimal alternative faces for the compact F9 panel (`LARP_PERF_STYLE`).
//!
//! These draw from the same [`PerfView`] the classic panel uses; none of the
//! numbers is made here. The three faces are deliberately different kinds of
//! object: a round instrument (Halo), a glowing glass slab (Lumen), and a
//! typeset poster (Editorial).

use super::{FrameWarp, Lows, PerfStyle, PerfView};
use crate::text::{Face, TextStyle, baseline, fit, measure};
use crate::{Canvas, Picture, Point, Rect, Rgb, Size};

const NIGHT_LINE: Rgb = Rgb::hex(0x2a2b33);
const WHITE: Rgb = Rgb::hex(0xf5f5f7);
const MUTED: Rgb = Rgb::hex(0x8e8e93);
const BLUE: Rgb = Rgb::hex(0x64d2ff);
const VIOLET: Rgb = Rgb::hex(0xbf5af2);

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

fn draw_version(c: &mut Canvas, x: f32, y: f32, version: &str, max_w: f32, style: TextStyle, align_right: bool) {
    if version.is_empty() {
        return;
    }
    let text = fit(version, style, max_w);
    let colour = MUTED.mix(BLUE, 0.22);
    if align_right {
        right(c, x, y, &text, style, colour);
    } else {
        left(c, x, y, &text, style, colour);
    }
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
fn spark_points(r: Rect, frames: &[f32], frame_ms: Option<f32>, center_typical: bool) -> Vec<Point> {
    if frames.iter().filter(|v| v.is_finite() && **v >= 0.0).count() < 2 {
        return Vec::new();
    }
    let typical = frame_ms.filter(|v| v.is_finite() && *v > 0.0).unwrap_or(16.7).max(0.1);
    let mut samples = trace(frames, r.width, typical);
    if samples.len() >= 3 {
        let prev = samples.clone();
        for i in 1..samples.len() - 1 {
            samples[i] = prev[i - 1] * 0.25 + prev[i] * 0.5 + prev[i + 1] * 0.25;
        }
    }
    let (low, high) = if center_typical {
        let half = (typical * 1.2).max(2.0);
        (typical - half, typical + half)
    } else {
        let low = (typical * 0.2).max(0.0);
        (low, (typical * 2.2).max(low + 4.0))
    };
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

/// **Lumen** — one glowing slab in the spirit of Apple's liquid glass: the
/// scene shows through, a cold light blooms behind a single centred figure,
/// the figures underneath stay quiet and the graph is the only strong ink.
pub(super) fn lumen(view: &PerfView, scale: f32, opacity: u32) -> Picture {
    const W: f32 = 356.0;
    const H: f32 = 184.0;
    let mut c = Canvas::panel(Size::new(W, H), scale, Rgb::hex(0x070a12), opacity);
    c.glow(Point::new(W / 2.0, 30.0), 96.0, Rgb::hex(0x0a84ff), 0.25);
    c.glow(Point::new(W - 34.0, 76.0), 52.0, VIOLET, 0.10);
    let logo_width = W * 0.30;
    let _ = crate::brand::logo_faded(&mut c, W - 18.0, H - 18.0, logo_width, 0.65);
    draw_version(&mut c, 18.0, H - 18.0, &view.version, W - 36.0 - logo_width - 16.0, TextStyle::new(Face::SemiBold, 13.0), false);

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

    let graph = Rect::new(16.0, 72.0, W - 32.0, 44.0);
    let base_y = (graph.y + graph.height / 2.0).round();
    c.line(&[Point::new(graph.x, base_y), Point::new(graph.right(), base_y)], 0.75, NIGHT_LINE);
    let pts = spark_points(graph, &view.frames_ms, view.frame_ms, true);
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
    c.fill(Rect::new(16.0, 125.0, W - 32.0, 1.0), NIGHT_LINE);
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
        left(&mut c, x, 146.0, k, label_st, MUTED);
        left(&mut c, x + kw + 5.0, 146.0, v, val_st, WHITE);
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
    draw_version(&mut c, W - 20.0, H - 12.0, &view.version, W * 0.42, TextStyle::new(Face::SemiBold, 13.0), true);
    let hero = TextStyle::new(Face::Heading, 44.0);
    let unit = TextStyle::new(Face::SemiBold, 10.5);
    let number = fps_text(shown(view));
    let x = left(&mut c, 18.0, 35.0, &number, hero, WHITE);
    let end = left(&mut c, x + 5.0, 43.0, "fps", unit, MUTED);
    let gx = end + 16.0;
    let graph = Rect::new(gx, 21.0, (W - 20.0 - gx).max(0.0), 28.0);
    let base_y = (graph.bottom() - (0.6 / 1.4) * graph.height).round();
    c.line(&[Point::new(graph.x, base_y), Point::new(graph.right(), base_y)], 0.75, NIGHT_LINE);
    let pts = spark_points(graph, &view.frames_ms, view.frame_ms, false);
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

/// CPU and GPU temperatures use one quiet, fixed colour; the figures change,
/// the colour does not compete with the usage bars.
fn temperature_colour(_temp: u32) -> Rgb {
    BLUE.mix(WHITE, 0.3)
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
    const H: f32 = 566.0;
    const PAD: f32 = 18.0;
    let mut c = Canvas::panel(Size::new(W, H), scale, Rgb::hex(0x070a12), opacity);
    c.glow(Point::new(110.0, 50.0), 160.0, Rgb::hex(0x0a84ff), 0.13);
    c.glow(Point::new(290.0, 290.0), 130.0, VIOLET, 0.055);
    let logo_width = W * 0.30;
    let _ = crate::brand::logo_faded(&mut c, W - PAD, H - 18.0, logo_width, 0.65);

    let cap = TextStyle::new(Face::Bold, 13.5);
    let hero = TextStyle::new(Face::Heading, 62.0);
    let unit = TextStyle::new(Face::SemiBold, 12.0);
    let val = TextStyle::new(Face::SemiBold, 16.5);
    let val_row = TextStyle::new(Face::SemiBold, 14.0);
    let tiny = TextStyle::new(Face::Regular, 13.0);
    let track = Rgb::hex(0x1b2634);

    if let Some(badge) = generation_badge(view) {
        left(&mut c, PAD, 15.0, &badge, TextStyle::new(Face::SemiBold, 11.5), BLUE);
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

    let graph = Rect::new(PAD, 77.0, W - 2.0 * PAD, 54.0);
    let base_y = (graph.y + graph.height / 2.0).round();
    c.line(&[Point::new(graph.x, base_y), Point::new(graph.right(), base_y)], 0.75, NIGHT_LINE);
    let pts = spark_points(graph, &view.frames_ms, view.frame_ms, true);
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
            c.fill(Rect::new(x - 11.0, 147.0, 1.0, 19.0), NIGHT_LINE);
        }
        left(&mut c, x, 150.0, names[i], cap, MUTED);
        left(&mut c, x, 165.0, &values[i], TextStyle::new(Face::SemiBold, 18.5), WHITE);
    }
    c.fill(Rect::new(PAD, 181.0, W - 2.0 * PAD, 1.0), NIGHT_LINE);
    draw_version(&mut c, PAD, H - 18.0, &view.version, W - 2.0 * PAD - logo_width - 20.0, TextStyle::new(Face::SemiBold, 13.0), false);

    let Some(full) = view.full.as_deref() else {
        c.outline(Rect::new(0.0, 0.0, W, H), 30.0, 1.0, Rgb::hex(0x243246));
        return c.finish(30.0);
    };

    // One column: machine figures under the graph, then the VRAM block below.
    let left_x = PAD;
    let right_x = PAD;
    let left_w = W - 2.0 * PAD;
    let right_w = W - 2.0 * PAD;
    // GPU: busy, its meter, then the quiet sentence under it.
    left(&mut c, left_x, 200.0, "GPU", cap, MUTED);
    right(&mut c, left_x + left_w, 200.0, &percent(full.gpu_percent), val, WHITE);
    bar(&mut c, left_x, 210.0, left_w, 4.5, full.gpu_percent.unwrap_or(0.0) / 100.0, BLUE, track);
    // Temperature is first on the note in both rows, in the same palette.
    let mut gpu_x = left_x;
    if let Some(t) = full.gpu_temp_c {
        gpu_x = left(&mut c, gpu_x, 223.0, &format!("{t} °C"), tiny, temperature_colour(t));
    }
    if let Some(mb) = full.copied_mb.filter(|v| v.is_finite()) {
        let prefix = if full.gpu_temp_c.is_some() { " · " } else { "" };
        left(&mut c, gpu_x, 223.0, &format!("{prefix}{mb:.1} MB copied per frame"), tiny, MUTED);
    }

    // CPU: the process's share vs whole PC, dual-layer meter, core peak & temperature.
    let cpu_own = full.cpu.as_ref().map_or(0.0, |c| c.own);
    let cpu_pc = full.cpu.as_ref().map_or(0.0, |c| c.pc);
    left(&mut c, left_x, 242.0, "CPU", cap, MUTED);
    let cpu_head = if full.cpu.is_some() {
        format!("{cpu_own:.0}%  /  PC {cpu_pc:.0}%")
    } else {
        "—".to_owned()
    };
    right(&mut c, left_x + left_w, 242.0, &cpu_head, val, WHITE);
    bar(&mut c, left_x, 252.0, left_w, 4.5, cpu_pc / 100.0, VIOLET.mix(track, 0.35), track);
    if cpu_own > 0.0 {
        let own_w = (left_w * (cpu_own / 100.0).clamp(0.0, 1.0)).max(4.5);
        c.rounded(Rect::new(left_x, 252.0, own_w, 4.5), 2.25, BLUE);
    }
    // CPU: temperature first, then the busiest core, matching the GPU note.
    let mut cpu_x = left_x;
    if let Some(temp) = full.cpu_temp_c {
        cpu_x = left(&mut c, cpu_x, 265.0, &format!("{temp} °C"), tiny, temperature_colour(temp));
    }
    if let Some(t) = full.cpu.as_ref().and_then(|cpu| cpu.busiest_thread).filter(|v| v.is_finite()) {
        let prefix = if full.cpu_temp_c.is_some() { " · " } else { "" };
        left(&mut c, cpu_x, 265.0, &format!("{prefix}core {t:.0}%"), tiny, MUTED);
    }

    // RAM: the process's private bytes against the PC's total.
    left(&mut c, left_x, 286.0, "RAM", cap, MUTED);
    let ram_text = if full.ram_total > 0 {
        format!("{:.1} / {:.0} GB", gigabytes(full.ram), gigabytes(full.ram_total))
    } else {
        format!("{:.1} GB", gigabytes(full.ram))
    };
    right(&mut c, left_x + left_w, 286.0, &ram_text, val_row, WHITE);
    if full.ram_total > 0 {
        bar(&mut c, left_x, 296.0, left_w, 4.5, full.ram as f32 / full.ram_total as f32, BLUE, track);
    }

    // VRAM: used against the card's budget, then the pools as a small key.
    let vram_y = 321.0;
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
        let by = 331.0;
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
            let row_y = 353.0 + i as f32 * 16.5;
            let colour = pool_colours[i % pool_colours.len()];
            c.circle(Point::new(right_x + 3.0, row_y), 2.2, colour);
            left(&mut c, right_x + 9.0, row_y, &fit(&pool.name, legend, right_w - 46.0), legend, MUTED);
            right(&mut c, right_x + right_w, row_y, &format!("{:.1}", gigabytes(pool.bytes)), legend, WHITE);
        }
        if let Some((used, budget)) = full.shared.filter(|(_, budget)| *budget > 0) {
            let y = 457.0;
            left(&mut c, right_x, y, "SHARED", cap, MUTED);
            right(&mut c, right_x + right_w, y, &format!("{:.1} / {:.1} GB", gigabytes(used), gigabytes(budget)), val_row, MUTED);
        }
    }

    // Frame Warp above Pipelines, at the bottom above the logo.
    left(&mut c, left_x, 482.0, "FRAME WARP", cap, MUTED);
    let (fw_text, fw_warn) = match &full.frame_warp {
        Some(FrameWarp::Active { input_age_ms, gpu_ms, degrees }) => {
            (format!("{degrees:.1}° · {gpu_ms:.1} ms · input {input_age_ms:.0} ms"), false)
        }
        Some(FrameWarp::Note { text, problem }) => (text.clone(), *problem),
        None => ("off".to_owned(), false),
    };
    right(&mut c, left_x + left_w, 482.0, &fit(&fw_text, val_row, left_w - 92.0), val_row, if fw_warn { Rgb::hex(0xffc266) } else { WHITE });
    left(&mut c, left_x, 502.0, "PIPELINES", cap, MUTED);
    let mut pipes = format!("{} ready", crate::count(full.pipelines.ready));
    if full.pipelines.making > 0 || full.pipelines.queued > 0 {
        pipes.push_str(&format!(" · {} building", full.pipelines.making + full.pipelines.queued));
    }
    right(&mut c, left_x + left_w, 502.0, &pipes, val_row, WHITE);
    if let Some(lim) = &view.limiter {
        left(&mut c, left_x, 522.0, "LIMIT", cap, MUTED);
        let txt = match &lim.figure {
            Some(fig) => format!("{} · {fig}", lim.headline),
            None => lim.headline.clone(),
        };
        let col = if lim.urgent { Rgb::hex(0xffd60a) } else { BLUE.mix(WHITE, 0.25) };
        right(&mut c, left_x + left_w, 522.0, &fit(&txt, val_row, left_w - 64.0), val_row, col);
    }
    c.outline(Rect::new(0.0, 0.0, W, H), 30.0, 1.0, Rgb::hex(0x243246));
    c.finish(30.0)
}

pub(super) fn draw(view: &PerfView, style: PerfStyle, scale: f32, opacity: u32) -> Picture {
    match style {
        PerfStyle::LumenMini => lumen_mini(view, scale, opacity),
        PerfStyle::Lumen => lumen(view, scale, opacity),
        PerfStyle::LumenFull => lumen_full(view, scale, opacity),
    }
}

pub(super) fn size(style: PerfStyle) -> Size {
    match style {
        PerfStyle::LumenMini => Size::new(356.0, 70.0),
        PerfStyle::Lumen => Size::new(356.0, 184.0),
        PerfStyle::LumenFull => Size::new(356.0, 566.0),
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
    fn cpu_and_gpu_temperature_keep_one_fixed_colour() {
        let quiet = BLUE.mix(WHITE, 0.3);
        for temp in [30, 56, 76, 90, 105] {
            assert_eq!(temperature_colour(temp), quiet);
        }
    }

    #[test]
    fn styles_match_their_design_sizes_at_every_scale() {
        for style in [PerfStyle::LumenMini, PerfStyle::Lumen, PerfStyle::LumenFull] {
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
        for style in [PerfStyle::LumenMini, PerfStyle::Lumen, PerfStyle::LumenFull] {
            let p = empty.draw_styled(style, &crate::Theme::OCEAN, 1.0, 88);
            assert!(p.width > 0 && p.height > 0);
        }
    }

    #[test]
    fn the_full_panel_prints_its_version_next_to_the_logo() {
        let mut with_version = sample();
        with_version.version = "v9.9.9".into();
        let shown = with_version.draw_styled(PerfStyle::LumenFull, &crate::Theme::OCEAN, 1.0, 88);
        let plain = sample().draw_styled(PerfStyle::LumenFull, &crate::Theme::OCEAN, 1.0, 88);
        assert_ne!(shown.pixels, plain.pixels, "the version must be visible in the full panel");
    }

    #[test]
    fn typical_frame_time_is_centered_in_medium_and_large_graphs() {
        let r = Rect::new(16.0, 72.0, 324.0, 44.0);
        let mid = r.y + r.height / 2.0;
        let centered = spark_points(r, &[16.7; 240], Some(16.7), true);
        assert!(centered.len() >= 2);
        assert!(
            centered.iter().all(|p| (p.y - mid).abs() < 0.01),
            "typical frame time must sit on the graph center line"
        );
        let mini = spark_points(r, &[16.7; 240], Some(16.7), false);
        assert!(mini.iter().all(|p| p.y > mid + 1.0), "mini keeps its old strip layout");
    }
}
