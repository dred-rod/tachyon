//! The Tachyon build mark: a four-point speed spark and its wordmark.
//!
//! It is drawn with the same canvas as the performance panels so it scales
//! with them and never arrives as a separate bitmap.

use crate::text::{Face, TextStyle, baseline, measure};
use crate::{Canvas, Point, Rgb};
use std::sync::OnceLock;

/// The English name of the build.
pub const NAME: &str = "Tachyon";

/// Draws the spark at `centre`, `width` design units wide. The right half is
/// `light`, the left half `violet`, with a soft `halo` behind it.
pub fn spark(canvas: &mut Canvas, centre: Point, width: f32, light: Rgb, violet: Rgb, halo: Rgb) {
    if !(width.is_finite() && width > 0.0) {
        return;
    }
    let (cx, cy) = (centre.x, centre.y);
    let rw = width * 0.5;
    let rh = width * 0.32;
    let ri = width * 0.074;
    canvas.glow(centre, width * 1.25, halo, 0.34);
    let left = [
        Point::new(cx, cy - rh),
        Point::new(cx - ri, cy - ri),
        Point::new(cx - rw, cy),
        Point::new(cx - ri, cy + ri),
        Point::new(cx, cy + rh),
        Point::new(cx, cy),
    ];
    let right = [
        Point::new(cx, cy - rh),
        Point::new(cx + ri, cy - ri),
        Point::new(cx + rw, cy),
        Point::new(cx + ri, cy + ri),
        Point::new(cx, cy + rh),
        Point::new(cx, cy),
    ];
    canvas.polygon(&left, violet);
    canvas.polygon(&right, light);
}

/// Draws the spark and `Tachyon`, right-aligned at `right` and vertically
/// centred on `middle`. `spark_width` is the mark's full width; the wordmark
/// is `text_size` design units tall. Returns the lockup's total width.
pub fn lockup(
    canvas: &mut Canvas,
    right: f32,
    middle: f32,
    spark_width: f32,
    text_size: f32,
    ink: Rgb,
    light: Rgb,
    violet: Rgb,
) -> f32 {
    let style = TextStyle::new(Face::SemiBold, text_size);
    let word = measure(NAME, style);
    let gap = spark_width * 0.36;
    let text_x = right - word;
    let mark = Point::new(text_x - gap - spark_width * 0.5, middle);
    spark(canvas, mark, spark_width, light, violet, light);
    canvas.text(
        Point::new(text_x, baseline(middle + text_size * 0.045, style)),
        NAME,
        style,
        ink,
    );
    word + gap + spark_width
}

/// The width [`lockup`] will take without drawing it.
pub fn lockup_width(spark_width: f32, text_size: f32) -> f32 {
    let style = TextStyle::new(Face::SemiBold, text_size);
    measure(NAME, style) + spark_width * 0.36 + spark_width
}

struct Art {
    width: usize,
    height: usize,
    rgba: Vec<u8>,
}

/// The supplied Tachyon artwork, already decoded once. It is the one bitmap
/// the overlays bring with them (everything else is drawn on the canvas).
fn art() -> Option<&'static Art> {
    static ART: OnceLock<Option<Art>> = OnceLock::new();
    ART.get_or_init(|| {
        let decoder = png::Decoder::new(std::io::Cursor::new(include_bytes!("../assets/tachyon.png").as_slice()));
        let mut reader = decoder.read_info().ok()?;
        let size = reader.output_buffer_size()?;
        let mut rgba = vec![0u8; size];
        let frame = reader.next_frame(&mut rgba).ok()?;
        if frame.color_type != png::ColorType::Rgba || frame.bit_depth != png::BitDepth::Eight {
            return None;
        }
        let width = frame.width as usize;
        let height = frame.height as usize;
        let needed = width.checked_mul(height)?.checked_mul(4)?;
        if width == 0 || height == 0 || rgba.len() < needed {
            return None;
        }
        rgba.truncate(needed);
        Some(Art { width, height, rgba })
    })
    .as_ref()
}

/// Draws the supplied Tachyon artwork right-aligned at `right`, vertically
/// centred on `middle`, with the requested design width. Returns its height.
///
/// The bitmap is area-sampled straight into the canvas pixels, so its alpha
/// stays smooth and it looks the same at every `panel_scale`.
pub fn logo(canvas: &mut Canvas, right: f32, middle: f32, width: f32) -> Option<f32> {
    logo_faded(canvas, right, middle, width, 1.0)
}

/// The same artwork at a chosen opacity. Used for the large watermark behind
/// the F9 statistics so the figures stay in front.
pub fn logo_faded(canvas: &mut Canvas, right: f32, middle: f32, width: f32, strength: f32) -> Option<f32> {
    if !(width.is_finite() && width > 0.0) {
        return None;
    }
    let strength = strength.clamp(0.0, 1.0);
    let art = art()?;
    let height = width * art.height as f32 / art.width as f32;
    let s = canvas.scale();
    let target_w = (width * s).round().max(1.0) as i32;
    let target_h = (height * s).round().max(1.0) as i32;
    let x0 = (right * s).round() as i32 - target_w;
    let y0 = (middle * s).round() as i32 - target_h / 2;
    let fx = art.width as f32 / target_w as f32;
    let fy = art.height as f32 / target_h as f32;

    for ty in 0..target_h {
        let top = fy * ty as f32;
        let bottom = fy * (ty + 1) as f32;
        let sy0 = top.floor() as usize;
        let sy1 = (bottom.ceil() as usize).min(art.height);
        for tx in 0..target_w {
            let left = fx * tx as f32;
            let right_src = fx * (tx + 1) as f32;
            let sx0 = left.floor() as usize;
            let sx1 = (right_src.ceil() as usize).min(art.width);
            let (mut sum_a, mut sum_r, mut sum_g, mut sum_b, mut weight) = (0.0f32, 0.0f32, 0.0f32, 0.0f32, 0.0f32);
            for sy in sy0..sy1 {
                let wy = (bottom.min((sy + 1) as f32) - top.max(sy as f32)).max(0.0);
                if wy <= 0.0 {
                    continue;
                }
                for sx in sx0..sx1 {
                    let wx = (right_src.min((sx + 1) as f32) - left.max(sx as f32)).max(0.0);
                    let w = wx * wy;
                    if w <= 0.0 {
                        continue;
                    }
                    let i = (sy * art.width + sx) * 4;
                    let a = art.rgba[i + 3] as f32;
                    if a > 0.0 {
                        let wa = w * a;
                        sum_a += wa;
                        sum_r += wa * art.rgba[i] as f32;
                        sum_g += wa * art.rgba[i + 1] as f32;
                        sum_b += wa * art.rgba[i + 2] as f32;
                    }
                    weight += w;
                }
            }
            if sum_a > 0.0 && weight > 0.0 {
                let cover = (sum_a / (weight * 255.0)).clamp(0.0, 1.0);
                let colour = Rgb([
                    (sum_r / sum_a).round().clamp(0.0, 255.0) as u8,
                    (sum_g / sum_a).round().clamp(0.0, 255.0) as u8,
                    (sum_b / sum_a).round().clamp(0.0, 255.0) as u8,
                ]);
                canvas.blend(x0 + tx, y0 + ty, colour, cover * strength);
            }
        }
    }
    Some(height)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::Size;

    #[test]
    fn supplied_logo_decodes_and_keeps_its_aspect() {
        let mut canvas = Canvas::new(Size::new(264.0, 92.0), 1.0, Rgb::hex(0));
        let height = logo(&mut canvas, 248.0, 16.0, 80.0).expect("embedded logo");
        assert!((height - 80.0 * 249.0 / 1136.0).abs() < 0.01);
    }
}
