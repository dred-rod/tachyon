//! Stand-alone Tachyon build logo previews on the Lumen dark and Editorial light.
//!
//! `cargo run -p larp-overlay --example tachyon_logo -- <output-dir>`

use larp_overlay::{Canvas, Point, Rgb, Size, brand};

fn save(path: &std::path::Path, picture: &larp_overlay::Picture) {
    let mut rgb = Vec::with_capacity(picture.alpha.len() * 4);
    for (pixel, &alpha) in picture.pixels.iter().zip(&picture.alpha) {
        if alpha == 0 {
            rgb.extend_from_slice(&[0, 0, 0, 0]);
        } else {
            for channel in pixel {
                rgb.push(((u32::from(*channel) * 255 + u32::from(alpha) / 2) / u32::from(alpha)).min(255) as u8);
            }
            rgb.push(alpha);
        }
    }
    let file = std::fs::File::create(path).expect("create logo preview");
    let mut encoder = png::Encoder::new(std::io::BufWriter::new(file), picture.width, picture.height);
    encoder.set_color(png::ColorType::Rgba);
    encoder.set_depth(png::BitDepth::Eight);
    encoder.write_header().expect("png header").write_image_data(&rgb).expect("png image");
}

fn logo(width: f32, height: f32, background: Rgb, ink: Rgb, light: Rgb, violet: Rgb, halo: Rgb) -> larp_overlay::Picture {
    let mut canvas = Canvas::new(Size::new(width, height), 2.0, background);
    canvas.glow(Point::new(width * 0.5, height * 0.5), width * 0.42, halo, 0.12);
    let spark = 58.0;
    let text = 42.0;
    let lockup = brand::lockup_width(spark, text);
    let _ = brand::lockup(&mut canvas, width * 0.5 + lockup * 0.5, height * 0.5, spark, text, ink, light, violet);
    canvas.finish(0.0)
}

fn main() {
    let dir = std::env::args().nth(1).map(std::path::PathBuf::from).unwrap_or_else(|| ".".into());
    std::fs::create_dir_all(&dir).expect("create output directory");
    let dark = logo(360.0, 118.0, Rgb::hex(0x070a12), Rgb::hex(0xf5f5f7), Rgb::hex(0x64d2ff), Rgb::hex(0xbf5af2), Rgb::hex(0x0a84ff));
    let light = logo(360.0, 118.0, Rgb::hex(0xf7f7f4), Rgb::hex(0x161618), Rgb::hex(0x007aff), Rgb::hex(0x6e5ce6), Rgb::hex(0x007aff));
    save(&dir.join("tachyon-dark.png"), &dark);
    save(&dir.join("tachyon-light.png"), &light);
    println!("Tachyon logo previews written to {}", dir.display());
}
