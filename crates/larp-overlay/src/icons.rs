//! Polished white-outline category icons shared by the F10 tabs and launcher.

use crate::{Canvas, Point, Rect, Rgb};

#[derive(Clone, Copy)]
pub enum Category {
    Sliders,
    Monitor,
    Mouse,
    Keyboard,
    Gamepad,
    DualSense,
    Layout,
    Gear,
    Floppy,
    Cube,
    Chip,
    Folder,
    Disc,
}

/// Draws `kind` in a 24-unit box whose top-left is (`x`, `y`), scaled to
/// `size`. Clean white outline geometry matching the launcher SVG set.
pub fn category(c: &mut Canvas, kind: Category, x: f32, y: f32, size: f32, colour: Rgb) {
    let s = size / 24.0;
    let p = |a: f32, b: f32| Point::new(x + a * s, y + b * s);
    let rect = |a: f32, b: f32, w: f32, h: f32| Rect::new(x + a * s, y + b * s, w * s, h * s);
    let stroke = (size * 0.072).max(1.1);
    let line = |c: &mut Canvas, pts: &[(f32, f32)]| {
        let pts: Vec<Point> = pts.iter().map(|&(a, b)| p(a, b)).collect();
        c.line(&pts, stroke, colour);
    };
    let ring = |c: &mut Canvas, a: f32, b: f32, w: f32, h: f32, r: f32| {
        c.outline(rect(a, b, w, h), r * s, stroke, colour);
    };
    let dot = |c: &mut Canvas, a: f32, b: f32, r: f32| {
        c.circle(p(a, b), r * s, colour);
    };
    let arc = |c: &mut Canvas, cx: f32, cy: f32, r: f32, start_deg: f32, end_deg: f32, steps: usize| {
        let mut pts = Vec::with_capacity(steps + 1);
        for i in 0..=steps {
            let t = i as f32 / steps as f32;
            let rad = (start_deg + (end_deg - start_deg) * t).to_radians();
            pts.push(p(cx + rad.cos() * r, cy + rad.sin() * r));
        }
        c.line(&pts, stroke, colour);
    };

    match kind {
        Category::Sliders => {
            // Non-overlapping track segments around hollow knobs.
            line(c, &[(3.0, 6.0), (6.0, 6.0)]);
            line(c, &[(11.0, 6.0), (21.0, 6.0)]);
            ring(c, 6.0, 3.5, 5.0, 5.0, 2.5);

            line(c, &[(3.0, 12.0), (13.0, 12.0)]);
            line(c, &[(18.0, 12.0), (21.0, 12.0)]);
            ring(c, 13.0, 9.5, 5.0, 5.0, 2.5);

            line(c, &[(3.0, 18.0), (8.0, 18.0)]);
            line(c, &[(13.0, 18.0), (21.0, 18.0)]);
            ring(c, 8.0, 15.5, 5.0, 5.0, 2.5);
        }
        Category::Monitor => {
            ring(c, 2.5, 3.5, 19.0, 13.0, 2.6);
            line(c, &[(12.0, 16.5), (12.0, 20.5)]);
            line(c, &[(8.5, 20.5), (15.5, 20.5)]);
            line(c, &[(3.2, 13.5), (20.8, 13.5)]);
        }
        Category::Mouse => {
            ring(c, 6.5, 2.5, 11.0, 19.0, 5.5);
            line(c, &[(12.0, 2.5), (12.0, 7.0)]);
            ring(c, 10.6, 7.0, 2.8, 4.8, 1.4);
        }
        Category::Keyboard => {
            ring(c, 2.0, 5.0, 20.0, 14.0, 2.6);
            for y_row in [9.0, 12.2] {
                for x_col in [5.8, 9.4, 13.2, 16.8] {
                    line(c, &[(x_col, y_row), (x_col + 1.4, y_row)]);
                }
            }
            line(c, &[(6.2, 15.6), (7.4, 15.6)]);
            line(c, &[(9.5, 15.6), (14.5, 15.6)]);
            line(c, &[(16.6, 15.6), (17.8, 15.6)]);
        }
        Category::Gamepad => {
            line(
                c,
                &[
                    (6.5, 6.5), (17.5, 6.5), (20.5, 7.6), (21.9, 10.1), (22.7, 14.7),
                    (21.7, 17.3), (19.3, 18.2), (17.2, 17.1), (15.4, 15.5), (14.0, 15.0),
                    (10.0, 15.0), (8.6, 15.5), (6.8, 17.1), (4.7, 18.2), (2.3, 17.3),
                    (1.3, 14.7), (2.1, 10.1), (3.5, 7.6), (6.5, 6.5),
                ],
            );
            line(c, &[(7.5, 10.0), (7.5, 13.5)]);
            line(c, &[(5.75, 11.75), (9.25, 11.75)]);
            dot(c, 16.2, 10.2, 0.85);
            dot(c, 16.2, 13.3, 0.85);
            dot(c, 14.65, 11.75, 0.85);
            dot(c, 17.75, 11.75, 0.85);
        }
        Category::DualSense => {
            line(
                c,
                &[
                    (6.0, 6.2), (9.5, 5.5), (14.5, 5.5), (18.0, 6.2), (20.8, 9.7),
                    (22.1, 15.2), (21.2, 17.8), (18.9, 18.6), (17.0, 17.5), (15.5, 16.3),
                    (13.7, 15.8), (10.3, 15.8), (8.5, 16.3), (7.0, 17.5), (5.1, 18.6),
                    (2.8, 17.8), (1.9, 15.2), (3.2, 9.7), (6.0, 6.2),
                ],
            );
            line(c, &[(8.5, 5.8), (15.5, 5.8), (14.8, 9.5), (9.2, 9.5), (8.5, 5.8)]);
            line(c, &[(5.7, 10.6), (5.7, 13.2)]);
            line(c, &[(4.4, 11.9), (7.0, 11.9)]);
            ring(c, 8.25, 12.65, 2.7, 2.7, 1.35);
            ring(c, 13.05, 12.65, 2.7, 2.7, 1.35);
            dot(c, 17.5, 10.7, 0.72);
            dot(c, 17.5, 13.0, 0.72);
            dot(c, 16.35, 11.85, 0.72);
            dot(c, 18.65, 11.85, 0.72);
        }
        Category::Layout => {
            ring(c, 2.5, 3.5, 19.0, 17.0, 2.6);
            line(c, &[(2.5, 8.0), (21.5, 8.0)]);
            line(c, &[(8.8, 8.0), (8.8, 20.5)]);
            line(c, &[(12.0, 12.0), (18.2, 12.0)]);
            line(c, &[(12.0, 16.0), (16.2, 16.0)]);
        }
        Category::Gear => {
            let teeth = 8;
            let mut pts = Vec::with_capacity(teeth * 4 + 1);
            for i in 0..teeth {
                let base = (i as f32 * 45.0) - 90.0;
                for &(ang, r) in &[
                    (base - 12.0, 7.6),
                    (base - 7.5, 9.9),
                    (base + 7.5, 9.9),
                    (base + 12.0, 7.6),
                ] {
                    let rad = ang.to_radians();
                    pts.push(p(12.0 + rad.cos() * r, 12.0 + rad.sin() * r));
                }
            }
            if let Some(&first) = pts.first() {
                pts.push(first);
            }
            c.line(&pts, stroke, colour);
            ring(c, 8.9, 8.9, 6.2, 6.2, 3.1);
        }
        Category::Floppy => {
            line(
                c,
                &[
                    (5.0, 3.0), (16.3, 3.0), (17.7, 3.6), (20.4, 6.3), (21.0, 7.7),
                    (21.0, 19.0), (20.3, 20.4), (19.0, 21.0), (5.0, 21.0),
                    (3.6, 20.4), (3.0, 19.0), (3.0, 5.0), (3.6, 3.6), (5.0, 3.0),
                ],
            );
            line(c, &[(7.5, 3.0), (7.5, 8.6), (14.7, 8.6), (14.7, 3.0)]);
            ring(c, 7.0, 13.2, 10.0, 7.8, 1.0);
            line(c, &[(13.2, 5.2), (13.2, 7.2)]);
        }
        Category::Cube => {
            line(c, &[(12.0, 2.8), (20.7, 7.4), (20.7, 16.6), (12.0, 21.2), (3.3, 16.6), (3.3, 7.4), (12.0, 2.8)]);
            line(c, &[(3.5, 7.4), (12.0, 11.8), (20.5, 7.4)]);
            line(c, &[(12.0, 11.8), (12.0, 21.2)]);
            line(c, &[(7.7, 5.2), (16.3, 9.6)]);
        }
        Category::Chip => {
            ring(c, 5.5, 5.5, 13.0, 13.0, 2.6);
            ring(c, 9.0, 9.0, 6.0, 6.0, 1.2);
            for n in [9.2, 12.0, 14.8] {
                line(c, &[(2.5, n), (5.5, n)]);
                line(c, &[(18.5, n), (21.5, n)]);
                line(c, &[(n, 2.5), (n, 5.5)]);
                line(c, &[(n, 18.5), (n, 21.5)]);
            }
        }
        Category::Folder => {
            line(
                c,
                &[
                    (5.5, 5.0), (9.7, 5.0), (11.7, 7.4), (18.5, 7.4), (20.3, 8.2),
                    (21.0, 9.9), (21.0, 17.5), (20.3, 19.2), (18.5, 20.0), (5.5, 20.0),
                    (3.7, 19.2), (3.0, 17.5), (3.0, 7.5), (3.7, 5.8), (5.5, 5.0),
                ],
            );
            line(c, &[(3.0, 10.6), (21.0, 10.6)]);
        }
        Category::Disc => {
            ring(c, 2.8, 2.8, 18.4, 18.4, 9.2);
            ring(c, 9.0, 9.0, 6.0, 6.0, 3.0);
            dot(c, 12.0, 12.0, 0.9);
            arc(c, 12.0, 12.0, 5.8, -90.0, -30.0, 8);
            arc(c, 12.0, 12.0, 5.8, 90.0, 150.0, 8);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::canvas::Picture;
    use crate::geometry::Size;
    use std::collections::HashSet;

    const KINDS: [Category; 13] = [
        Category::Sliders,
        Category::Monitor,
        Category::Mouse,
        Category::Keyboard,
        Category::Gamepad,
        Category::DualSense,
        Category::Layout,
        Category::Gear,
        Category::Floppy,
        Category::Cube,
        Category::Chip,
        Category::Folder,
        Category::Disc,
    ];

    fn render(kind: Category, x: f32, y: f32, size: f32, colour: Rgb) -> Picture {
        let mut c = Canvas::new(Size::new(96.0, 96.0), 1.0, Rgb([0, 0, 0]));
        category(&mut c, kind, x, y, size, colour);
        c.finish(0.0)
    }

    fn bbox(p: &Picture) -> Option<(u32, u32, u32, u32)> {
        let mut found: Option<(u32, u32, u32, u32)> = None;
        for y in 0..p.height {
            for x in 0..p.width {
                if p.pixels[(y * p.width + x) as usize] != [0, 0, 0] {
                    found = Some(match found {
                        None => (x, y, x, y),
                        Some((x0, y0, x1, y1)) => (x0.min(x), y0.min(y), x1.max(x), y1.max(y)),
                    });
                }
            }
        }
        found
    }

    #[test]
    fn every_category_draws_distinct_geometry_inside_its_box() {
        let mut pictures = HashSet::new();
        for kind in KINDS {
            let p = render(kind, 24.0, 24.0, 40.0, Rgb([255, 255, 255]));
            let (x0, y0, x1, y1) = bbox(&p).expect("an icon drew no pixels");
            // Round caps and antialiasing may cover one pixel outside the
            // nominal 24-unit box; the geometry must not spill beyond that.
            assert!(x0 >= 22 && y0 >= 22 && x1 < 66 && y1 < 66, "icon escaped its box: {x0},{y0}..{x1},{y1}");
            assert!(
                p.pixels
                    .iter()
                    .filter(|&&rgb| rgb != [0, 0, 0])
                    .all(|&rgb| rgb[0] == rgb[1] && rgb[1] == rgb[2]),
                "an icon used a colour other than white"
            );
            assert!(pictures.insert(p.pixels), "two icon kinds drew identical pixels");
        }
    }

    #[test]
    fn icon_colour_is_honoured_and_geometry_scales_with_size() {
        let red = Rgb([255, 0, 0]);
        let small = render(Category::Gear, 16.0, 16.0, 24.0, red);
        let large = render(Category::Gear, 16.0, 16.0, 48.0, red);
        for p in [&small, &large] {
            assert!(p.pixels.iter().any(|&rgb| rgb != [0, 0, 0]));
            assert!(
                p.pixels.iter().all(|&rgb| rgb[1] == 0 && rgb[2] == 0),
                "an icon used a colour other than the requested one"
            );
        }
        let (sx0, _, sx1, _) = bbox(&small).unwrap();
        let (_, sy0, _, sy1) = bbox(&small).unwrap();
        let (lx0, _, lx1, _) = bbox(&large).unwrap();
        let (_, ly0, _, ly1) = bbox(&large).unwrap();
        assert!(lx1 - lx0 >= (sx1 - sx0) * 2 - 2, "width did not scale");
        assert!(ly1 - ly0 >= (sy1 - sy0) * 2 - 2, "height did not scale");
        let lit = |p: &Picture| p.pixels.iter().filter(|&&rgb| rgb != [0, 0, 0]).count();
        assert!(lit(&large) > lit(&small) * 2, "the larger icon did not cover more pixels");
    }
}
