//! Writes transparent PNG previews of the F9 faces, from the same values the
//! compact panel receives in the game: 20 real FPS, DLSS 2x, 49.8 ms frames.
//!
//! `cargo run -p larp-overlay --example perf_styles -- <output-dir>`

use larp_overlay::perf::{Cpu, FrameGeneration, Full, Lows, PerfStyle, PerfView, Pipelines};
use larp_overlay::{Pool, Theme, Vram};

fn sample() -> PerfView {
    // Twelve seconds at the title's 20 fps. Mostly steady, one real spike.
    let frames_ms: Vec<f32> = (0..240)
        .map(|i| {
            let t = i as f32;
            let mut ms = 49.8 + 1.2 * (t * 0.13).sin() + 0.5 * (t * 0.41).cos();
            if i == 121 {
                ms += 19.0;
            } else if i == 122 {
                ms += 6.5;
            } else if i == 66 || i == 187 {
                ms += 3.0;
            }
            ms
        })
        .collect();
    PerfView {
        version: String::new(),
        fps: Some(20.0),
        frame_ms: Some(49.8),
        frames_ms,
        frame_generation: Some(FrameGeneration { backend: "DLSS".into(), ratio: 2.0, fps: 40.0 }),
        render: Some(([2560, 1440], [3840, 2160])),
        lows: Some(Lows { one_percent_ms: 59.6, tenth_percent_ms: 70.0, longest_ms: 72.2 }),
        limiter: None,
        full: None,
    }
}

fn full_sample() -> PerfView {
    const MIB: u64 = 1024 * 1024;
    let mut view = sample();
    view.full = Some(Box::new(Full {
        gpu_percent: Some(96.0),
        gpu_temp_c: Some(64),
        copied_mb: Some(0.2),
        cpu: Some(Cpu { own: 14.2, pc: 18.0, busiest_thread: Some(87.0) }),
        cpu_temp_c: None,
        ram: 14664 * MIB,
        ram_total: 64 * 1024 * MIB,
        vram: Some(Vram {
            used: 14422 * MIB,
            target: None,
            budget: 23554 * MIB,
            pools: vec![
                Pool { name: "Textures".into(), bytes: 3725 * MIB },
                Pool { name: "Streamed".into(), bytes: 3218 * MIB },
                Pool { name: "Geometry".into(), bytes: 1536 * MIB },
                Pool { name: "Copies".into(), bytes: 1362 * MIB },
                Pool { name: "Ray tracing".into(), bytes: 730 * MIB },
                Pool { name: "Bindings".into(), bytes: 603 * MIB },
            ],
        }),
        shared: Some((1030 * MIB, 48308 * MIB)),
        frame_warp: None,
        pipelines: Pipelines { ready: 3951, making: 0, queued: 0 },
    }));
    view
}

fn save(path: &std::path::Path, picture: &larp_overlay::Picture) {
    let mut rgb = Vec::with_capacity(picture.alpha.len() * 4);
    for (pixel, &alpha) in picture.pixels.iter().zip(&picture.alpha) {
        if alpha == 0 {
            rgb.extend_from_slice(&[0, 0, 0, 0]);
        } else {
            // The picture is premultiplied; PNG wants straight alpha.
            for channel in pixel {
                rgb.push(((u32::from(*channel) * 255 + u32::from(alpha) / 2) / u32::from(alpha)).min(255) as u8);
            }
            rgb.push(alpha);
        }
    }
    let file = std::fs::File::create(path).expect("create preview");
    let mut encoder = png::Encoder::new(std::io::BufWriter::new(file), picture.width, picture.height);
    encoder.set_color(png::ColorType::Rgba);
    encoder.set_depth(png::BitDepth::Eight);
    encoder.write_header().expect("png header").write_image_data(&rgb).expect("png image");
}

fn main() {
    let dir = std::env::args().nth(1).map(std::path::PathBuf::from).unwrap_or_else(|| ".".into());
    std::fs::create_dir_all(&dir).expect("create output directory");
    let compact = sample();
    let full = full_sample();
    for style in [
        PerfStyle::Classic,
        PerfStyle::Halo,
        PerfStyle::Lumen,
        PerfStyle::Editorial,
        PerfStyle::LumenMini,
        PerfStyle::LumenFull,
    ] {
        let view = if style == PerfStyle::LumenFull { &full } else { &compact };
        let picture = view.draw_styled(style, &Theme::OCEAN, 2.0, 100);
        let path = dir.join(format!("stats-{}.png", style.name()));
        save(&path, &picture);
        println!("{}  {}x{}  {}", path.display(), picture.width, picture.height, style.name());
    }
}
