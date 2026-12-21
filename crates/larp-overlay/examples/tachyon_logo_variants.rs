//! Exploration sheet for the Tachyon build logo: five different marks.
//!
//! `cargo run -p larp-overlay --example tachyon_logo_variants -- <output-dir>`

use larp_overlay::text::{Face, TextStyle, baseline, measure};
use larp_overlay::{Canvas, Picture, Point, Rgb, Size};

const W: f32 = 520.0;
const H: f32 = 120.0;
const BG: Rgb = Rgb::hex(0x070a12);
const WHITE: Rgb = Rgb::hex(0xf5f5f7);
const BLUE: Rgb = Rgb::hex(0x64d2ff);
const VIOLET: Rgb = Rgb::hex(0xbf5af2);

fn save(path: &std::path::Path, picture: &Picture) {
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

fn style_width(text: &str, style: TextStyle, tracking: f32) -> f32 {
    if text.is_empty() {
        return 0.0;
    }
    text.chars().map(|c| measure(&c.to_string(), style)).sum::<f32>() + tracking * (text.chars().count() - 1) as f32
}

fn tracked(c: &mut Canvas, x: f32, middle: f32, text: &str, style: TextStyle, colour: Rgb, tracking: f32) -> f32 {
    let mut at = x;
    for c0 in text.chars() {
        let s = c0.to_string();
        c.text(Point::new(at, baseline(middle, style)), &s, style, colour);
        at += measure(&s, style) + tracking;
    }
    at - tracking
}

fn line_gradient(c: &mut Canvas, points: &[Point], width: f32, from: Rgb, to: Rgb) {
    let n = points.len().saturating_sub(1);
    for (i, pair) in points.windows(2).enumerate() {
        c.line(pair, width, from.mix(to, i as f32 / n.max(1) as f32));
    }
}

fn ellipse(centre: Point, a: f32, b: f32, turn: f32) -> Vec<Point> {
    let (s, c) = turn.sin_cos();
    (0..=72)
        .map(|i| {
            let t = i as f32 / 72.0 * std::f32::consts::TAU;
            let (x, y) = (t.cos() * a, t.sin() * b);
            Point::new(centre.x + x * c - y * s, centre.y + x * s + y * c)
        })
        .collect()
}

fn arc(centre: Point, inner: f32, outer: f32, start: f32, sweep: f32) -> Vec<Point> {
    let n = 80;
    let mut points: Vec<Point> = (0..=n)
        .map(|i| {
            let a = start + sweep * i as f32 / n as f32;
            Point::new(centre.x + a.cos() * outer, centre.y + a.sin() * outer)
        })
        .collect();
    points.extend((0..=n).rev().map(|i| {
        let a = start + sweep * i as f32 / n as f32;
        Point::new(centre.x + a.cos() * inner, centre.y + a.sin() * inner)
    }));
    points
}

fn standard_word(c: &mut Canvas, x: f32, middle: f32, word: &str, style: TextStyle, colour: Rgb, tracking: f32) -> f32 {
    tracked(c, x, middle, word, style, colour, tracking)
}

fn comet(c: &mut Canvas, centre: Point) {
    c.glow(Point::new(centre.x + 18.0, centre.y - 5.0), 36.0, BLUE, 0.36);
    let tail = [
        Point::new(centre.x - 36.0, centre.y + 12.0),
        Point::new(centre.x - 17.0, centre.y - 3.0),
        Point::new(centre.x + 3.0, centre.y - 13.0),
        Point::new(centre.x + 16.0, centre.y - 10.0),
        Point::new(centre.x + 21.0, centre.y - 2.0),
        Point::new(centre.x + 5.0, centre.y + 2.0),
        Point::new(centre.x - 14.0, centre.y + 8.0),
    ];
    c.polygon(&tail, VIOLET.mix(BLUE, 0.48));
    // two quiet speed marks, the nearer one shorter
    c.line(&[Point::new(centre.x - 34.0, centre.y + 23.0), Point::new(centre.x - 9.0, centre.y + 14.0)], 1.4, VIOLET);
    c.line(&[Point::new(centre.x - 23.0, centre.y - 13.0), Point::new(centre.x - 4.0, centre.y - 20.0)], 1.15, BLUE.mix(WHITE, 0.25));
    c.circle(Point::new(centre.x + 18.0, centre.y - 5.0), 7.2, WHITE);
}

fn horizon(c: &mut Canvas, centre: Point) {
    let start = -10.0_f32.to_radians();
    let sweep = 290.0_f32.to_radians();
    c.polygon(&arc(centre, 21.5, 25.0, start, sweep), BLUE.mix(VIOLET, 0.30));
    c.glow(Point::new(centre.x + 25.0, centre.y - 25.0), 18.0, BLUE, 0.75);
    let ray = [Point::new(centre.x + 12.0, centre.y - 12.0), Point::new(centre.x + 29.0, centre.y - 29.0)];
    line_gradient(c, &ray, 4.2, BLUE, WHITE);
    c.circle(Point::new(centre.x + 29.0, centre.y - 29.0), 2.8, WHITE);
    c.line(&[Point::new(centre.x + 8.0, centre.y - 24.0), Point::new(centre.x + 17.0, centre.y - 33.0)], 1.2, VIOLET);
}

fn monogram(c: &mut Canvas, centre: Point) {
    let cx = centre.x;
    let cy = centre.y;
    c.glow(Point::new(cx + 1.0, cy), 42.0, BLUE, 0.16);
    let bar = [
        Point::new(cx - 30.0, cy - 25.0),
        Point::new(cx + 30.0, cy - 25.0),
        Point::new(cx + 21.0, cy - 12.0),
        Point::new(cx - 21.0, cy - 12.0),
    ];
    let stem = [
        Point::new(cx - 4.0, cy - 9.5),
        Point::new(cx + 8.0, cy - 9.5),
        Point::new(cx - 8.0, cy + 28.0),
        Point::new(cx - 20.0, cy + 28.0),
    ];
    c.polygon(&bar, BLUE);
    c.polygon(&stem, VIOLET.mix(WHITE, 0.08));
    c.circle(Point::new(cx + 20.0, cy - 19.0), 2.2, WHITE);
}

fn orbit(c: &mut Canvas, centre: Point) {
    c.glow(Point::new(centre.x + 15.0, centre.y - 12.0), 26.0, BLUE, 0.4);
    c.line(&ellipse(centre, 31.0, 10.0, 0.50), 2.25, BLUE);
    c.line(&ellipse(centre, 31.0, 10.0, -0.50), 2.25, VIOLET);
    // The bright particle on the blue orbit, top right.
    let p = Point::new(centre.x + 24.0, centre.y - 13.0);
    c.circle(p, 4.3, WHITE);
    c.circle(p, 1.6, BLUE.mix(WHITE, 0.6));
}

fn prism(c: &mut Canvas, centre: Point) {
    let cx = centre.x;
    let cy = centre.y;
    let top = Point::new(cx + 5.0, cy - 28.0);
    let right = Point::new(cx + 27.0, cy);
    let bottom = Point::new(cx - 4.0, cy + 28.0);
    let left = Point::new(cx - 27.0, cy);
    let mid = Point::new(cx, cy);
    c.glow(mid, 37.0, BLUE, 0.18);
    c.polygon(&[top, right, mid], BLUE);
    c.polygon(&[right, bottom, mid], BLUE.mix(VIOLET, 0.45));
    c.polygon(&[bottom, left, mid], VIOLET);
    c.polygon(&[left, top, mid], VIOLET.mix(BLUE, 0.55));
    c.line(&[top, mid, bottom], 0.8, BG.mix(WHITE, 0.18));
}

fn logo(mark: fn(&mut Canvas, Point), word: &str, face: Face, text_size: f32, tracking: f32) -> Picture {
    let mut c = Canvas::new(Size::new(W, H), 2.0, BG);
    let style = TextStyle::new(face, text_size);
    let word_w = style_width(word, style, tracking);
    let mark_w = 72.0;
    let gap = 24.0;
    let total = mark_w + gap + word_w;
    let x0 = (W - total) / 2.0;
    let centre = Point::new(x0 + 36.0, H / 2.0);
    mark(&mut c, centre);
    standard_word(&mut c, x0 + mark_w + gap, H / 2.0 + 1.0, word, style, WHITE, tracking);
    c.finish(0.0)
}

fn main() {
    let dir = std::env::args().nth(1).map(std::path::PathBuf::from).unwrap_or_else(|| ".".into());
    std::fs::create_dir_all(&dir).expect("create output directory");
    let concepts = [
        ("comet", logo(comet, "Tachyon", Face::SemiBold, 42.0, 0.0)),
        ("horizon", logo(horizon, "TACHYON", Face::SemiBold, 28.0, 5.0)),
        ("monogram", logo(monogram, "tachyon", Face::Heading, 44.0, 0.0)),
        ("orbit", logo(orbit, "Tachyon", Face::ItalicBold, 42.0, 0.0)),
        ("prism", logo(prism, "Tachyon", Face::SemiBold, 42.0, 0.0)),
    ];
    for (name, picture) in concepts {
        let path = dir.join(format!("logo-{name}.png"));
        save(&path, &picture);
        println!("{}", path.display());
    }
}
