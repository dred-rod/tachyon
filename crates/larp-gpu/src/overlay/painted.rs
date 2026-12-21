//! The small performance panel, painted: the frame thread only records frame times ([`frame`]); a
//! thread of its own paints the panel twice a second (GDI, Windows' own fonts) into a picture the
//! overlay blends over the output. The drawing is the author's own, ported from his panels for
//! Painted HUD overlay (`painted/*`).

mod canvas;
mod paint;
mod small;

use std::collections::VecDeque;
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::mpsc::{Receiver, Sender};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

use paint::Snapshot;

/// How often the frametime graph strip is painted anew (~60 Hz for smooth scrolling).
const EVERY: Duration = Duration::from_millis(14);
/// How often the numeric FPS / frame-time counters update (2 Hz so digits stay calm & readable).
const TEXT_EVERY_MS: f64 = 500.0;
/// What the 1 % low is of.
const MINUTE_MS: f64 = 60_000.0;
/// After the panel opens, frames are not counted for this long (the first frames after a load or
/// a switch are not the game's usual ones).
const WARM_MS: f64 = 2000.0;
/// The shortest while a rate is figured over.
const MIN_RATE_MS: f64 = 100.0;

/// The output's size the panel was last asked for, as `width << 32 | height` (0: not yet).
static OUTPUT: AtomicU64 = AtomicU64::new(0);

/// The last minute's counted frames, and the 12s graph window.
const GRAPH_OVER_MS: f64 = 12_000.0;
const GRAPH_MAX: usize = 3072;

/// The frames recorded while the panel shows.
struct Recorder {
    start: Instant,
    /// The last minute's counted frames: when each ended (ms since `start`) and its time.
    minute: VecDeque<(f64, f32)>,
    /// The last 12 seconds of frame times (ms) for the smoothed graph.
    graph: VecDeque<f32>,
    graph_ms: f64,
    /// The presents' count and the time at the last paint, and the title's frames since.
    counts: (u64, f64, u32),
    last_paint: f64,
    last_text: f64,
    last_snapshot: Option<Snapshot>,
    /// When the last frame was noted.
    last_frame: Option<Instant>,
    to_paint: Sender<(Snapshot, Vec<f32>)>,
}

static RECORDER: Mutex<Option<Recorder>> = Mutex::new(None);

/// One of the title's frames reached the host's present, while the small panel shows.
pub(super) fn frame(presents: u64) {
    let mut held = RECORDER.lock().unwrap_or_else(|e| e.into_inner());
    // The size is read again under the lock that hiding the panel takes: a present that read it
    // before F9 turned the panel off must not make a record (and a thread) anew.
    if super::perf::size() != super::perf::Size::Small {
        return;
    }
    let r = held.get_or_insert_with(|| Recorder {
        start: Instant::now(),
        minute: VecDeque::new(),
        graph: VecDeque::with_capacity(GRAPH_MAX + 1),
        graph_ms: 0.0,
        counts: (presents, 0.0, 0),
        last_paint: -1e9,
        last_text: -1e9,
        last_snapshot: None,
        last_frame: None,
        to_paint: painter(),
    });
    let at = Instant::now();
    let now = at.duration_since(r.start).as_secs_f64() * 1000.0;
    // (The time since the last frame: none at the first.)
    let ms = r
        .last_frame
        .replace(at)
        .map_or(0.0, |last| at.duration_since(last).as_secs_f32() * 1000.0);
    r.counts.2 += 1;
    if ms > 0.0 {
        r.graph.push_back(ms);
        r.graph_ms += f64::from(ms);
        while r.graph.len() > GRAPH_MAX
            || (r.graph.len() > 1 && r.graph_ms - f64::from(r.graph[0]) >= GRAPH_OVER_MS)
        {
            r.graph_ms -= f64::from(r.graph.pop_front().unwrap_or(0.0));
        }
    }
    if ms > 0.0 && now >= WARM_MS {
        r.minute.push_back((now, ms));
        while r.minute.front().is_some_and(|f| now - f.0 > MINUTE_MS) {
            r.minute.pop_front();
        }
    }
    // (Not at the first frames: a rate over a few milliseconds is not one.)
    if now - r.last_paint < EVERY.as_secs_f64() * 1000.0 || now - r.counts.1 < MIN_RATE_MS {
        return;
    }
    r.last_paint = now;
    if r.last_snapshot.is_none() || now - r.last_text >= TEXT_EVERY_MS {
        r.last_snapshot = Some(r.snapshot(now, presents));
        r.last_text = now;
    }
    let Some(snapshot) = r.last_snapshot.clone() else {
        return;
    };
    let frames_ms: Vec<f32> = r.graph.iter().copied().collect();
    let _ = r.to_paint.send((snapshot, frames_ms));
}

/// F9 or the menu changed the panel's size to `size`: the record goes with the panel.
pub(super) fn sized(size: super::perf::Size) {
    // Under the record's lock, with the painting thread's showing the picture: what it paints for
    // the size left is not shown after this.
    let mut held = RECORDER.lock().unwrap_or_else(|e| e.into_inner());
    if size != super::perf::Size::Small {
        *held = None;
        // Do not leave the previous size's painted strip on screen until the
        // sampler's next refresh: F9 must switch size at once.
        if size == super::perf::Size::Medium || size == super::perf::Size::Full {
            super::hide_corner();
        }
    }
    if size == super::perf::Size::Off {
        super::hide_corner();
    }
}

impl Recorder {
    fn snapshot(&mut self, now: f64, presents: u64) -> Snapshot {
        // Rates over the last paint's while.
        let (presents0, at0, frames) = self.counts;
        let secs = ((now - at0) / 1000.0).max(0.001);
        let title = f64::from(frames) / secs;
        let screen = (presents - presents0) as f64 / secs;
        self.counts = (presents, now, 0);
        let lows = super::perf::frame_lows(self.minute.iter().map(|f| f.1));
        let low1_fps = lows.map_or(0.0, |[ms, _, _]| 1000.0 / f64::from(ms));
        let low10_fps = lows.map_or(0.0, |[_, ms, _]| 1000.0 / f64::from(ms));
        let longest_ms = lows.map_or(0.0, |[_, _, ms]| f64::from(ms));
        let (times, _, amd, streamline) = super::perf::generation();
        let (_, height) = output();
        Snapshot {
            fps: title,
            frame_ms: if title > 0.0 { 1000.0 / title } else { 0.0 },
            low1_fps,
            low10_fps,
            longest_ms,
            generation: (times, amd),
            // (Through Streamline our presents are the title's: the generated ones are its own.)
            screen_fps: if times > 1 && streamline {
                title * f64::from(times)
            } else if times > 1 {
                screen
            } else {
                title
            },
            counted: lows.is_some(),

            height,
        }
    }
}

pub(super) fn output() -> (u32, u32) {
    match OUTPUT.load(Ordering::Relaxed) {
        0 => (1920, 1080),
        v => ((v >> 32) as u32, v as u32),
    }
}

/// Overlay scale factor for design units (1280×720), honoring `panel_scale`.
pub(super) fn card_scale(height: u32) -> f32 {
    let base = (height as f32 / 1080.0).max(0.75);
    (base * 1.1 * super::panels::scale()).clamp(0.65, 3.0)
}

/// `LARP_PERF_STYLE`: `classic` (the panel as it was), or `glass`, `paper`
/// or `pill` — the minimal faces of `larp_overlay::perf::PerfStyle`.
fn perf_style() -> larp_overlay::perf::PerfStyle {
    static STYLE: std::sync::OnceLock<larp_overlay::perf::PerfStyle> = std::sync::OnceLock::new();
    *STYLE.get_or_init(|| {
        let raw = std::env::var("LARP_PERF_STYLE").unwrap_or_default();
        if raw.trim().is_empty() {
            larp_overlay::perf::PerfStyle::LumenMini
        } else {
            larp_overlay::perf::PerfStyle::from_setting(&raw)
        }
    })
}

/// Overlay opacity percent (10..=100), honoring `panel_opacity`.
pub(super) fn card_opacity() -> u32 {
    ((super::panels::opacity() * 100.0).round() as u32).clamp(10, 100)
}

/// Theme for the painted `larp-overlay` cards (Ocean blue-cyan palette).
pub(super) fn card_theme() -> larp_overlay::Theme {
    larp_overlay::Theme::OCEAN.for_opacity(card_opacity())
}

/// Convert a premultiplied `larp_overlay::Picture` into straight-alpha RGBA pixels.
pub fn picture_to_rgba(pic: larp_overlay::Picture) -> (u32, u32, Vec<[u8; 4]>) {
    picture_to_rgba_with_opacity(pic, 100)
}

/// Convert a premultiplied `larp_overlay::Picture` into straight-alpha RGBA pixels,
/// scaling EVERY pixel's alpha uniformly by `opacity_pct` (10..=100) so text, bars,
/// graph, and background fade together.
pub fn picture_to_rgba_with_opacity(pic: larp_overlay::Picture, opacity_pct: u32) -> (u32, u32, Vec<[u8; 4]>) {
    let pct = opacity_pct.clamp(10, 100);
    let mut out = Vec::with_capacity(pic.pixels.len());
    for (rgb, &a) in pic.pixels.iter().zip(pic.alpha.iter()) {
        if a == 0 {
            out.push([0, 0, 0, 0]);
        } else {
            let un =
                |c: u8| ((u32::from(c) * 255 + u32::from(a) / 2) / u32::from(a)).min(255) as u8;
            let scaled_a = ((u32::from(a) * pct + 50) / 100).min(255) as u8;
            out.push([un(rgb[0]), un(rgb[1]), un(rgb[2]), scaled_a]);
        }
    }
    (pic.width, pic.height, out)
}

/// Convert a premultiplied `larp_overlay::Picture` into a straight-alpha strip
/// with whole-card opacity applied.
fn picture_to_strip(pic: larp_overlay::Picture) -> Strip {
    Arc::new(picture_to_rgba_with_opacity(pic, card_opacity()))
}

/// Display a rendered `larp_overlay::Picture` in the overlay corner.
pub(super) fn show_picture(pic: larp_overlay::Picture, painted_for: (u32, u32)) {
    let strip = picture_to_strip(pic);
    super::show_painted_in_corner(shows_for(strip, painted_for));
}

/// A painted picture: its size and straight-alpha pixels.
type Strip = Arc<(u32, u32, Vec<[u8; 4]>)>;

/// Starts the painting thread; it ends when the recorder (the sender) goes.
fn painter() -> Sender<(Snapshot, Vec<f32>)> {
    let (to, from) = std::sync::mpsc::channel::<(Snapshot, Vec<f32>)>();
    let _ = std::thread::Builder::new()
        .name("larp-perf-panel".into())
        .spawn(move || paint_loop(from));
    to
}

#[inline(never)]
fn paint_loop(from: Receiver<(Snapshot, Vec<f32>)>) {
    while let Ok(mut item) = from.recv() {
        // Only the newest.
        while let Ok(newer) = from.try_recv() {
            item = newer;
        }
        if RECORDER.lock().unwrap_or_else(|e| e.into_inner()).is_none() {
            continue;
        }
        let (s, frames_ms) = item;
        let (gen_each, gen_name, _, _) = super::perf::generation();
        let fg = (s.generation.0 > 1).then(|| larp_overlay::perf::FrameGeneration {
            backend: gen_name.to_owned(),
            ratio: s.generation.0.max(gen_each) as f32,
            fps: s.screen_fps as f32,
        });
        let lows = (s.counted && s.low1_fps > 0.0).then(|| larp_overlay::perf::Lows {
            one_percent_ms: (1000.0 / s.low1_fps) as f32,
            tenth_percent_ms: if s.low10_fps > 0.0 { (1000.0 / s.low10_fps) as f32 } else { 0.0 },
            longest_ms: s.longest_ms as f32,
        });
        let painted_for = output();
        let (ow, oh) = painted_for;
        let (rw, rh) = crate::dlss::render_size(ow as i32, oh as i32);
        let render = (rw > 0 && rh > 0 && (rw as u32 != ow || rh as u32 != oh))
            .then_some(([rw as u32, rh as u32], [ow, oh]));
        let view = larp_overlay::PerfView {
            version: String::new(),
            fps: (s.fps > 0.0).then_some(s.fps as f32),
            frame_ms: (s.frame_ms > 0.0).then_some(s.frame_ms as f32),
            frames_ms,
            frame_generation: fg,
            render,
            lows,
            limiter: None,
            full: None,
        };
        let style = perf_style();
        let pic = view.draw_styled(style, &larp_overlay::Theme::OCEAN.for_opacity(card_opacity()), card_scale(painted_for.1), 100);
        let strip = picture_to_strip(pic);
        // Under the record's lock, which a change of size takes: a picture made as the panel is
        // hidden is not shown after.
        let held = RECORDER.lock().unwrap_or_else(|e| e.into_inner());
        if held.is_some() && super::perf::size() == super::perf::Size::Small {
            super::show_painted_in_corner(shows_for(strip, painted_for));
        }
    }
}

/// The background's colour gradient under a premultiplied picture `w` wide, `strength(row)` (0 to
/// 1) at each row.
fn shade(px: &mut [u8], w: u32, strength: impl Fn(usize) -> f32) {
    // The colour chosen in the menu, at the picture's corners (top left, top right, bottom left,
    // bottom right).
    let colour = super::panels::background();
    let rows = px.len() / (w as usize * 4).max(1);
    for (y, row) in px.chunks_exact_mut((w * 4) as usize).enumerate() {
        let s = strength(y).clamp(0.0, 1.0);
        if s <= 0.0 {
            continue;
        }
        let fy = y as f32 / rows.max(2).saturating_sub(1) as f32;
        for (x, p) in row.chunks_exact_mut(4).enumerate() {
            let fx = x as f32 / w.max(2).saturating_sub(1) as f32;
            let a = f32::from(p[3]) / 255.0;
            let under = s * (1.0 - a);
            for i in 0..3 {
                let top = colour[0][i] + (colour[1][i] - colour[0][i]) * fx;
                let bottom = colour[2][i] + (colour[3][i] - colour[2][i]) * fx;
                let at = top + (bottom - top) * fy;
                p[i] = (f32::from(p[i]) + under * at).round().min(255.0) as u8;
            }
            p[3] = ((a + under) * 255.0).round() as u8;
        }
    }
}

/// Premultiplied RGBA bytes as straight-alpha pixels.
fn straight(px: &[u8]) -> Vec<[u8; 4]> {
    px.chunks_exact(4)
        .map(|p| {
            let a = p[3];
            if a == 0 {
                [0, 0, 0, 0]
            } else {
                let un =
                    |c: u8| ((u32::from(c) * 255 + u32::from(a) / 2) / u32::from(a)).min(255) as u8;
                [un(p[0]), un(p[1]), un(p[2]), a]
            }
        })
        .collect()
}

/// A painter for the overlay giving `strip`, if it was painted for that output.
fn shows_for(strip: Strip, painted_for: (u32, u32)) -> super::Painter {
    Arc::new(move |w, h| {
        OUTPUT.store((u64::from(w) << 32) | u64::from(h), Ordering::Relaxed);
        // (Whether it fits is the overlay's to say, once squeezed as the picture is.)
        ((w, h) == painted_for && strip.1 > 0).then(|| (strip.0, strip.1, strip.2.clone()))
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    /// A recorder with `frames` counted frames in its last minute, as 10 ms ones.
    fn recorder_with(frames: usize) -> Recorder {
        let (to_paint, _) = std::sync::mpsc::channel();
        Recorder {
            start: Instant::now(),
            minute: (0..frames).map(|i| (i as f64, 10.0)).collect(),
            graph: VecDeque::new(),
            graph_ms: 0.0,
            counts: (0, 0.0, 0),
            last_paint: -1e9,
            last_text: -1e9,
            last_snapshot: None,
            last_frame: None,
            to_paint,
        }
    }

    /// The 1 % low is shown from 100 frames and includes the whole slow tail.
    #[test]
    fn low_needs_enough_frames() {
        assert!(!recorder_with(0).snapshot(1000.0, 0).counted);
        assert!(!recorder_with(1).snapshot(1000.0, 0).counted);
        assert!(!recorder_with(99).snapshot(1000.0, 0).counted);
        assert!(recorder_with(100).snapshot(1000.0, 0).counted);
        let mut r = recorder_with(200);
        r.minute[0].1 = 90.0;
        let s = r.snapshot(2000.0, 0);
        assert_eq!(s.low1_fps, 20.0);
        // The other two members of the same slow tail are carried too.
        assert!(s.low10_fps > 0.0 && s.low10_fps <= s.low1_fps);
        assert_eq!(s.longest_ms, 90.0);
    }

    /// The panel over a grey picture, at several screens' sizes, written where
    /// `LARP_PANEL_PICTURES` says (nothing is written without it).
    #[test]
    fn pictures() {
        let Some(dir) = std::env::var_os("LARP_PANEL_PICTURES") else {
            return;
        };
        for (w, h) in [
            (1280u32, 720u32),
            (1920, 1080),
            (2560, 1440),
            (3840, 2160),
            (2560, 1600),
        ] {
            let s = Snapshot {
                fps: 60.0,
                frame_ms: 16.7,
                low1_fps: 56.0,
                low10_fps: 50.0,
                longest_ms: 21.4,
                generation: (2, false),
                screen_fps: 120.0,
                counted: true,
                height: h,
            };
            let mut canvas = small::paint(&s, h);
            shade(&mut canvas.px, canvas.w, |_| {
                0.9 * super::super::panels::opacity()
            });
            let shown = straight(&canvas.px);
            let mut px = vec![[70u8, 80, 90]; (w * h) as usize];
            let (x0, y0) =
                super::super::panels::place((canvas.w, canvas.h), (w, h), (14 * h).div_ceil(941));
            for y in 0..canvas.h.min(h.saturating_sub(y0)) {
                for x in 0..canvas.w.min(w.saturating_sub(x0)) {
                    let [r, g, b, a] = shown[(y * canvas.w + x) as usize];
                    let d = &mut px[((y0 + y) * w + x0 + x) as usize];
                    let mix = |o: u8, c: u8| {
                        ((u32::from(c) * u32::from(a) + u32::from(o) * (255 - u32::from(a))) / 255)
                            as u8
                    };
                    *d = [mix(d[0], r), mix(d[1], g), mix(d[2], b)];
                }
            }
            let mut out = format!("P6 {w} {h} 255\n").into_bytes();
            out.extend(px.iter().flatten());
            std::fs::write(
                std::path::Path::new(&dir).join(format!("small-{w}x{h}.ppm")),
                out,
            )
            .expect("written");
        }
    }
}
