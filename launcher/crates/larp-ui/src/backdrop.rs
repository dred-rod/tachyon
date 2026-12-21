use crate::raster::Image;
use crate::shade::{encode_unorm, linear_to_srgb, srgb_to_linear};

fn hash(mut x: u32) -> u32 {
    x ^= x >> 16;
    x = x.wrapping_mul(0x7feb_352d);
    x ^= x >> 15;
    x = x.wrapping_mul(0x846c_a68b);
    x ^ (x >> 16)
}

fn unit(x: u32) -> f32 {
    (hash(x) & 0xffff) as f32 / 65535.0
}

fn hex(v: u32) -> [f32; 3] {
    [(v >> 16) as u8, (v >> 8) as u8, v as u8].map(|c| srgb_to_linear(c as f32 / 255.0))
}

fn mix(a: [f32; 3], b: [f32; 3], t: f32) -> [f32; 3] {
    let t = t.clamp(0.0, 1.0);
    [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
    ]
}

fn ramp(stops: &[(f32, u32)], t: f32) -> [f32; 3] {
    let t = t.clamp(0.0, 1.0);
    for pair in stops.windows(2) {
        let ((t0, c0), (t1, c1)) = (pair[0], pair[1]);
        if t <= t1 {
            let f = (t - t0) / (t1 - t0).max(1e-6);
            let s = f * f * (3.0 - 2.0 * f);
            return mix(hex(c0), hex(c1), s);
        }
    }
    hex(stops[stops.len() - 1].1)
}

fn put(img: &mut Image, x: u32, y: u32, c: [f32; 3]) {
    let i = ((y * img.width + x) * 4) as usize;
    let p = &mut img.rgba[i..i + 4];
    for k in 0..3 {
        p[k] = encode_unorm(linear_to_srgb(c[k]));
    }
    p[3] = 255;
}

fn skyline_height(column: u32, seed: u32, base: f32, spread: f32) -> f32 {
    base + unit(column.wrapping_mul(31).wrapping_add(seed)) * spread
}

fn smooth(edge0: f32, edge1: f32, x: f32) -> f32 {
    let t = ((x - edge0) / (edge1 - edge0)).clamp(0.0, 1.0);
    t * t * (3.0 - 2.0 * t)
}

pub fn dusk(width: u32, height: u32) -> Image {
    let mut img = Image::new(width, height);
    let (w, h) = (width as f32, height as f32);
    let top_bg = hex(0x050810);
    let mid_bg = hex(0x091120);
    let bot_bg = hex(0x070A12);
    let blue = hex(0x0A84FF);
    let cyan = hex(0x5AC8FA);
    let violet = hex(0xBF5AF2);

    for y in 0..height {
        let v = y as f32 / h;
        let base_row = if v < 0.55 {
            mix(top_bg, mid_bg, v / 0.55)
        } else {
            mix(mid_bg, bot_bg, (v - 0.55) / 0.45)
        };
        for x in 0..width {
            let u = x as f32 / w;
            let mut c = base_row;

            // Primary Lumen cyan/blue atmospheric glow on the right.
            let dx1 = (u - 0.72) * (w / h);
            let dy1 = v - 0.34;
            let r1 = (dx1 * dx1 + dy1 * dy1).sqrt();
            let g1 = (-r1 * r1 * 3.4).exp() * 0.36;
            c = mix(c, blue, g1);

            // Secondary cyan highlight core.
            let dx2 = (u - 0.78) * (w / h);
            let dy2 = v - 0.28;
            let r2 = (dx2 * dx2 + dy2 * dy2).sqrt();
            let g2 = (-r2 * r2 * 8.5).exp() * 0.18;
            c = mix(c, cyan, g2);

            // Subtle violet bloom lower-right.
            let dx3 = (u - 0.56) * (w / h);
            let dy3 = v - 0.68;
            let r3 = (dx3 * dx3 + dy3 * dy3).sqrt();
            let g3 = (-r3 * r3 * 4.2).exp() * 0.14;
            c = mix(c, violet, g3);

            // Subtle diagonal Tachyon speed-beam sheen.
            let beam = ((u * 0.72 + v * 0.42 - 0.68).abs() * 14.0).min(1.0);
            let beam_glow = (1.0 - smooth(0.0, 1.0, beam)) * 0.055 * smooth(0.25, 0.9, u);
            c = mix(c, cyan, beam_glow);

            // Subtle perspective grid below the horizon for depth.
            if v > 0.62 {
                let depth = (v - 0.62) / 0.38;
                let gx = ((u - 0.5) / (0.28 + depth * 1.4) * 14.0).fract().abs();
                let gy = (depth.sqrt() * 10.0).fract().abs();
                let line_x = 1.0 - smooth(0.0, 0.035, gx.min(1.0 - gx));
                let line_y = 1.0 - smooth(0.0, 0.045, gy.min(1.0 - gy));
                let grid = (line_x.max(line_y)) * smooth(0.0, 0.25, depth) * (1.0 - depth * 0.65) * 0.12;
                c = mix(c, cyan, grid);
            }

            put(&mut img, x, y, c);
        }
    }
    img
}

pub fn bright_city(width: u32, height: u32) -> Image {
    let mut img = Image::new(width, height);
    let (w, h) = (width as f32, height as f32);
    let horizon = 0.58;
    let sky = [
        (0.0, 0x8FC7FF),
        (0.35, 0xCFE6FF),
        (0.52, 0xFFD9B0),
        (0.58, 0xFFB38A),
    ];
    let block = (w / 40.0).max(8.0);
    for y in 0..height {
        let v = y as f32 / h;
        for x in 0..width {
            let u = x as f32 / w;
            let mut c = if v < horizon {
                ramp(&sky, v)
            } else {
                ramp(
                    &[(0.0, 0x6B6E78), (1.0, 0x2E2F36)],
                    (v - horizon) / (1.0 - horizon),
                )
            };
            let col = (x as f32 / block) as u32;
            let tower = skyline_height(col, 7, 0.06, 0.34);
            if v < horizon && v > horizon - tower {
                let shade = 0.55 + unit(col * 13) * 0.35;
                c = mix(hex(0xF2E6DA), hex(0x9AA6B8), 1.0 - shade);
                let wy = ((v * h) / (block * 0.22)) as u32;
                let wx = ((u * w) / (block * 0.18)) as u32;
                if unit(wx * 7919 + wy * 104_729) > 0.45 && !wx.is_multiple_of(5) {
                    c = mix(c, hex(0x4A6C8F), 0.55);
                }
            }
            if v > horizon {
                let lane = ((u - 0.5) / (v - horizon + 0.02)).abs();
                if (lane - 0.9).abs() < 0.03 && ((v * 40.0).fract() < 0.5) {
                    c = hex(0xF4F1EA);
                }
            }
            put(&mut img, x, y, c);
        }
    }
    img
}

fn catmull_rom(t: f32) -> [f32; 4] {
    let t2 = t * t;
    let t3 = t2 * t;
    [
        0.5 * (-t3 + 2.0 * t2 - t),
        0.5 * (3.0 * t3 - 5.0 * t2 + 2.0),
        0.5 * (-3.0 * t3 + 4.0 * t2 + t),
        0.5 * (t3 - t2),
    ]
}

fn resample_axis(
    src: &[f32],
    sw: usize,
    sh: usize,
    dw: usize,
    scale: f32,
    offset: f32,
) -> Vec<f32> {
    let mut out = vec![0.0; dw * sh * 3];
    for x in 0..dw {
        let sx = (x as f32 + 0.5) / scale + offset - 0.5;
        let x0 = sx.floor();
        let wts = catmull_rom(sx - x0);
        for y in 0..sh {
            let mut acc = [0.0f32; 3];
            for (k, wt) in wts.iter().enumerate() {
                let ix = (x0 as i64 - 1 + k as i64).clamp(0, sw as i64 - 1) as usize;
                let p = &src[(y * sw + ix) * 3..][..3];
                for c in 0..3 {
                    acc[c] += p[c] * wt;
                }
            }
            out[(y * dw + x) * 3..][..3].copy_from_slice(&acc);
        }
    }
    out
}

fn transpose(src: &[f32], w: usize, h: usize) -> Vec<f32> {
    let mut out = vec![0.0; w * h * 3];
    for y in 0..h {
        for x in 0..w {
            out[(x * h + y) * 3..][..3].copy_from_slice(&src[(y * w + x) * 3..][..3]);
        }
    }
    out
}

pub fn cover_fit(src: &Image, width: u32, height: u32, focus: [f32; 2]) -> Image {
    let (sw, sh) = (src.width as usize, src.height as usize);
    let scale = (width as f32 / sw as f32).max(height as f32 / sh as f32);
    let visible = [width as f32 / scale, height as f32 / scale];
    let off_x = ((sw as f32 - visible[0]) * focus[0]).max(0.0);
    let off_y = ((sh as f32 - visible[1]) * focus[1]).max(0.0);
    let lin: Vec<f32> = src
        .rgba
        .as_chunks::<4>()
        .0
        .iter()
        .flat_map(|p| [p[0], p[1], p[2]].map(|c| srgb_to_linear(c as f32 / 255.0)))
        .collect();
    let horiz = resample_axis(&lin, sw, sh, width as usize, scale, off_x);
    let t = transpose(&horiz, width as usize, sh);
    let vert = resample_axis(&t, sh, width as usize, height as usize, scale, off_y);
    let full = transpose(&vert, height as usize, width as usize);
    let mut img = Image::new(width, height);
    for (i, p) in full.as_chunks::<3>().0.iter().enumerate() {
        let o = &mut img.rgba[i * 4..i * 4 + 4];
        for c in 0..3 {
            o[c] = encode_unorm(linear_to_srgb(p[c].max(0.0)));
        }
        o[3] = 255;
    }
    img
}

pub fn for_scene(launcher: bool, width: u32, height: u32, art: Option<&Image>) -> Image {
    match art {
        Some(a) => cover_fit(a, width, height, [0.5, 0.4]),
        None if launcher => dusk(width, height),
        None => bright_city(width, height),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn procedural_backdrops_are_deterministic_and_opaque() {
        let a = dusk(320, 180);
        assert_eq!(a, dusk(320, 180));
        assert!(a.rgba.as_chunks::<4>().0.iter().all(|p| p[3] == 255));
        let b = bright_city(320, 180);
        let mean = b
            .rgba
            .as_chunks::<4>()
            .0
            .iter()
            .map(|p| p[0] as u64)
            .sum::<u64>()
            / (320 * 180);
        assert!(
            mean > 120,
            "the in-game fallback must be bright enough to stress the glass clamp: {mean}"
        );
    }

    #[test]
    fn cover_fit_preserves_flat_colour_and_fills_the_frame() {
        let mut src = Image::new(16, 9);
        for p in src.rgba.as_chunks_mut::<4>().0 {
            p.copy_from_slice(&[200, 100, 50, 255]);
        }
        let out = cover_fit(&src, 40, 40, [0.5, 0.5]);
        assert!(
            out.rgba
                .as_chunks::<4>()
                .0
                .iter()
                .all(|p| *p == [200, 100, 50, 255])
        );
    }

    #[test]
    fn cover_fit_crops_around_the_focus_point() {
        let mut src = Image::new(20, 10);
        for (i, p) in src.rgba.as_chunks_mut::<4>().0.iter_mut().enumerate() {
            let v = if i % 20 < 10 { 0 } else { 255 };
            p.copy_from_slice(&[v, v, v, 255]);
        }
        let right = cover_fit(&src, 10, 10, [1.0, 0.5]);
        assert!(right.rgba.as_chunks::<4>().0.iter().all(|p| p[0] == 255));
        let left = cover_fit(&src, 10, 10, [0.0, 0.5]);
        assert!(left.rgba.as_chunks::<4>().0.iter().all(|p| p[0] == 0));
    }
}
