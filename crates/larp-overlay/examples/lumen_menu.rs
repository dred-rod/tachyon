//! Lumen settings-menu preview: the first Lumen shell (sidebar, page heading,
//! two columns of glass cards, bottom description) filled with the Picture
//! page's real Tequila 0.5.0 option order and controls.
//!
//! `cargo run -p larp-overlay --example lumen_menu -- <output-dir>`

use larp_overlay::text::{self, Face, TextStyle, baseline, measure};
use larp_overlay::{Canvas, Picture, Point, Rect, Rgb, Size, brand};

const W: f32 = 1240.0;
const H: f32 = 690.0;
const NIGHT: Rgb = Rgb::hex(0x070a12);
const CARD: Rgb = Rgb::hex(0x0a1724);
const BORDER: Rgb = Rgb::hex(0x1b2a3b);
const RULE: Rgb = Rgb::hex(0x172331);
const WHITE: Rgb = Rgb::hex(0xf5f5f7);
const MUTED: Rgb = Rgb::hex(0x8e8e93);
const BLUE: Rgb = Rgb::hex(0x64d2ff);
const VIOLET: Rgb = Rgb::hex(0xbf5af2);

const MAIN_X: f32 = 304.0;
const MAIN_RIGHT: f32 = 1194.0;
const MAIN_W: f32 = 890.0;
const COL_W: f32 = 434.0;
const ROW_H: f32 = 34.0;
const ROW_PAD: f32 = 6.0;

fn left(c: &mut Canvas, x: f32, y: f32, text: &str, style: TextStyle, colour: Rgb) -> f32 {
    x + c.text(Point::new(x, baseline(y, style)), text, style, colour)
}

fn right(c: &mut Canvas, x: f32, y: f32, text: &str, style: TextStyle, colour: Rgb) -> f32 {
    let start = x - measure(text, style);
    left(c, start, y, text, style, colour);
    start
}

fn centered(c: &mut Canvas, x: f32, y: f32, text: &str, style: TextStyle, colour: Rgb) {
    left(c, x - measure(text, style) / 2.0, y, text, style, colour);
}

fn chevron(c: &mut Canvas, x: f32, middle: f32, colour: Rgb) {
    let points = [Point::new(x, middle - 2.0), Point::new(x + 3.6, middle + 1.8), Point::new(x + 7.2, middle - 2.0)];
    c.line(&points, 1.45, colour);
}

#[derive(Clone, Copy)]
enum Kind {
    Dropdown,
    Toggle(bool),
    Slider(f32),
}

#[derive(Clone, Copy)]
struct Row {
    label: &'static str,
    value: &'static str,
    kind: Kind,
    selected: bool,
}

impl Row {
    fn new(label: &'static str, value: &'static str, kind: Kind) -> Self {
        Self { label, value, kind, selected: false }
    }

    fn selected(mut self) -> Self {
        self.selected = true;
        self
    }
}

fn group(c: &mut Canvas, x: f32, top: f32, title: &str, rows: &[Row]) -> f32 {
    let caption = TextStyle::new(Face::SemiBold, 10.0);
    let upper = title.to_uppercase();
    c.circle(Point::new(x + 4.0, top + 7.0), 2.1, BLUE);
    left(c, x + 13.0, top + 7.0, &upper, caption, Rgb::hex(0x8dabc2));

    let card_height = rows.len() as f32 * ROW_H + 2.0 * ROW_PAD;
    let card = Rect::new(x, top + 18.0, COL_W, card_height);
    c.surface(card, 18.0, CARD);
    c.outline(card, 18.0, 1.0, BORDER);

    let label_style = TextStyle::new(Face::Regular, 14.2);
    let value_style = TextStyle::new(Face::SemiBold, 14.0);
    let row_right = card.right() - 16.0;
    for (i, row) in rows.iter().enumerate() {
        let ry = card.y + ROW_PAD + i as f32 * ROW_H;
        let mid = ry + ROW_H / 2.0;
        if row.selected {
            let highlight = Rect::new(card.x + 5.0, ry + 2.5, card.width - 10.0, ROW_H - 5.0);
            c.rounded(highlight, 12.0, Rgb::hex(0x102a3f));
            c.outline(highlight, 12.0, 1.0, Rgb::hex(0x22516d));
        }
        if i + 1 < rows.len() {
            c.fill(Rect::new(card.x + 16.0, ry + ROW_H - 0.25, card.width - 32.0, 0.75), RULE);
        }

        let ink = if row.selected { WHITE } else { WHITE.mix(MUTED, 0.18) };
        left(c, card.x + 18.0, mid, row.label, label_style, ink);
        match row.kind {
            Kind::Dropdown => {
                right(c, row_right - 15.0, mid, row.value, value_style, WHITE);
                chevron(c, row_right - 8.0, mid, if row.selected { WHITE } else { MUTED });
            }
            Kind::Toggle(on) => {
                let track = Rect::new(row_right - 40.0, mid - 11.0, 40.0, 22.0);
                c.rounded(track, 11.0, if on { BLUE.mix(NIGHT, 0.18) } else { Rgb::hex(0x243441) });
                let knob_x = if on { track.right() - 11.0 } else { track.x + 11.0 };
                c.circle(Point::new(knob_x, mid), 8.0, if on { WHITE } else { Rgb::hex(0x8d95a1) });
            }
            Kind::Slider(fraction) => {
                let value_w = measure(row.value, value_style);
                right(c, row_right, mid, row.value, value_style, WHITE);
                let track_right = row_right - value_w - 13.0;
                let track = Rect::new(track_right - 78.0, mid - 1.5, 78.0, 3.0);
                c.rounded(track, 1.5, Rgb::hex(0x1f2f3e));
                c.rounded(Rect::new(track.x, track.y, (track.width * fraction).max(3.0), 3.0), 1.5, BLUE);
                let knob = Point::new(track.x + track.width * fraction, mid);
                c.glow(knob, 10.0, BLUE, 0.45);
                c.circle(knob, 4.5, WHITE);
            }
        }
    }
    card.bottom()
}

fn draw_sidebar(c: &mut Canvas, ru: bool, active: usize) {
    let _ = brand::logo(c, 36.0 + 134.0, 51.0, 134.0);
    left(c, 36.0, 86.0, if ru { "РАЗДЕЛЫ" } else { "SECTIONS" }, TextStyle::new(Face::SemiBold, 9.0), Rgb::hex(0x7894aa));

    let tabs: [&'static str; 5] = if ru {
        ["Картинка", "HDR и эффекты", "Непроверено", "Управление", "Tachyon"]
    } else {
        ["Picture", "HDR & FX", "Untested", "Controls", "Tachyon"]
    };
    for (i, tab) in tabs.iter().enumerate() {
        let top = 100.0 + i as f32 * 37.0;
        let row = Rect::new(28.0, top, 252.0, 34.0);
        let chosen = i == active;
        if chosen {
            c.rounded(row, 14.0, Rgb::hex(0x102a3f));
            c.outline(row, 14.0, 1.0, Rgb::hex(0x22516d));
        }
        c.circle(Point::new(48.0, top + 17.0), 2.3, if chosen { BLUE } else { Rgb::hex(0x2a3d4d) });
        let style = TextStyle::new(if chosen { Face::SemiBold } else { Face::Regular }, 14.6);
        left(c, 60.0, top + 17.0, tab, style, if chosen { WHITE } else { MUTED.mix(WHITE, 0.18) });
    }

    // The first Lumen mock did not repeat telemetry; the page's current
    // profile keeps the lower sidebar useful instead of leaving a hole.
    left(c, 36.0, 300.0, if ru { "ТЕКУЩИЙ ПРОФИЛЬ" } else { "CURRENT PROFILE" }, TextStyle::new(Face::SemiBold, 9.0), Rgb::hex(0x7894aa));
    let profile = Rect::new(28.0, 314.0, 252.0, 112.0);
    c.surface(profile, 16.0, Rgb::hex(0x0b1825));
    c.outline(profile, 16.0, 1.0, BORDER);
    let lines: [(&'static str, &'static str); 4] = if ru {
        [("Пресет", "PS5 Pro"), ("Апскейл", "DLSS RR"), ("Режим", "Качество"), ("Кадры", "DLSS · 2×")]
    } else {
        [("Preset", "PS5 Pro"), ("Upscaler", "DLSS RR"), ("Mode", "Quality"), ("Frames", "DLSS · 2×")]
    };
    for (i, (label, value)) in lines.iter().enumerate() {
        let y = profile.y + 20.0 + i as f32 * 23.0;
        left(c, profile.x + 16.0, y, label, TextStyle::new(Face::Regular, 11.3), MUTED);
        right(c, profile.right() - 16.0, y, value, TextStyle::new(Face::SemiBold, 11.3), WHITE);
    }

    let reset = Rect::new(28.0, 444.0, 252.0, 36.0);
    c.rounded(reset, 13.0, Rgb::hex(0x0a1420));
    c.outline(reset, 13.0, 1.0, BORDER);
    centered(c, reset.center().x, reset.center().y, if ru { "Сбросить всё" } else { "Reset all" }, TextStyle::new(Face::SemiBold, 12.0), MUTED.mix(WHITE, 0.16));
}

fn options(ru: bool) -> (&'static str, &'static str, &'static str, &'static str, &'static str, Vec<Row>, Vec<Row>, Vec<Row>, Vec<Row>, Vec<Row>) {
    if ru {
        (
            "Экран", "Апскейл", "Генерация кадров", "Детализация", "Мир",
            vec![
                Row::new("Режим окна", "Без рамки", Kind::Dropdown),
                Row::new("Лимит FPS", "Без ограничения", Kind::Dropdown),
            ],
            vec![
                Row::new("Режим апскейлера", "Качество", Kind::Dropdown).selected(),
                Row::new("Апскейлер", "DLSS", Kind::Dropdown),
                Row::new("Ray Reconstruction", "", Kind::Toggle(true)),
                Row::new("Neural Rendering (DLSS 5)", "по умолч. (выкл)", Kind::Dropdown),
            ],
            vec![
                Row::new("Генерация кадров", "2×", Kind::Dropdown),
                Row::new("NVIDIA Reflex", "Вкл + ускорение", Kind::Dropdown),
                Row::new("Reflex 2 Frame Warp", "", Kind::Toggle(false)),
            ],
            vec![
                Row::new("Угол обзора от 1-го лица", "96°", Kind::Slider(0.56)),
                Row::new("Детализация текстур", "Высокое", Kind::Dropdown),
                Row::new("Резкость", "0.25", Kind::Slider(0.25)),
                Row::new("Качество отражений", "Ультра", Kind::Dropdown),
            ],
            vec![Row::new("Плотность толпы", "100%", Kind::Dropdown)],
        )
    } else {
        (
            "Display", "Upscaling", "Frame generation", "Detail", "World",
            vec![
                Row::new("Display mode", "borderless", Kind::Dropdown),
                Row::new("Frame-rate cap", "unlimited", Kind::Dropdown),
            ],
            vec![
                Row::new("Upscaler mode", "Quality", Kind::Dropdown).selected(),
                Row::new("Upscaler", "DLSS", Kind::Dropdown),
                Row::new("Ray Reconstruction", "", Kind::Toggle(true)),
                Row::new("Neural Rendering (DLSS 5)", "default (off)", Kind::Dropdown),
            ],
            vec![
                Row::new("Frame generation", "2×", Kind::Dropdown),
                Row::new("NVIDIA Reflex", "On + boost", Kind::Dropdown),
                Row::new("Reflex 2 Frame Warp", "", Kind::Toggle(false)),
            ],
            vec![
                Row::new("First-person FOV", "96°", Kind::Slider(0.56)),
                Row::new("Texture detail", "High", Kind::Dropdown),
                Row::new("Sharpening", "0.25", Kind::Slider(0.25)),
                Row::new("Reflection quality", "Ultra", Kind::Dropdown),
            ],
            vec![Row::new("Crowd density", "100%", Kind::Dropdown)],
        )
    }
}

fn draw_options(c: &mut Canvas, ru: bool) {
    let (t1, t2, t3, t4, t5, display, upscaler, generation, detail, world) = options(ru);
    let display_bottom = group(c, MAIN_X, 106.0, t1, &display);
    let upscaler_bottom = group(c, MAIN_X, display_bottom + 20.0, t2, &upscaler);
    let _ = group(c, MAIN_X, upscaler_bottom + 20.0, t5, &world);
    let generation_bottom = group(c, MAIN_X + COL_W + 22.0, 106.0, t3, &generation);
    let _ = group(c, MAIN_X + COL_W + 22.0, generation_bottom + 20.0, t4, &detail);
}

fn draw_info(c: &mut Canvas, ru: bool, top: f32, title: &str, description: &str) {
    let info = Rect::new(MAIN_X, top, MAIN_W, 78.0);
    c.surface(info, 17.0, Rgb::hex(0x0b1522));
    c.outline(info, 17.0, 1.0, Rgb::hex(0x1e3042));
    c.rounded(Rect::new(info.x + 18.0, info.y + 18.0, 3.0, 43.0), 1.5, BLUE);

    left(c, info.x + 30.0, info.y + 18.0, title, TextStyle::new(Face::SemiBold, 9.8), BLUE);
    let chip_text = if ru { "Применяется сразу" } else { "Takes effect at once" };
    let chip_style = TextStyle::new(Face::SemiBold, 9.8);
    let chip_w = measure(chip_text, chip_style) + 22.0;
    let chip = Rect::new(info.right() - 16.0 - chip_w, info.y + 8.0, chip_w, 22.0);
    c.rounded(chip, 11.0, Rgb::hex(0x103448));
    c.outline(chip, 11.0, 1.0, Rgb::hex(0x20536c));
    centered(c, chip.center().x, chip.center().y, chip_text, chip_style, BLUE);

    let style = TextStyle::new(Face::Regular, 10.8);
    for (i, line) in text::wrap(description, style, MAIN_W - 70.0, 2).iter().enumerate() {
        left(c, info.x + 30.0, info.y + 39.0 + i as f32 * 15.0, line, style, WHITE.mix(MUTED, 0.16));
    }
}

fn draw_tachyon(c: &mut Canvas, ru: bool) {
    let (stats_title, offsets_title, menu_title, look_title): (&str, &str, &str, &str) = if ru {
        ("СТАТИСТИКА", "ПОЛОЖЕНИЕ", "МЕНЮ", "ОФОРМЛЕНИЕ")
    } else {
        ("STATISTICS", "POSITION", "MENU", "APPEARANCE")
    };
    let (stats, offsets, menu, look): (Vec<Row>, Vec<Row>, Vec<Row>, Vec<Row>) = if ru {
        (
            vec![
                Row::new("Показывать при запуске", "", Kind::Toggle(true)).selected(),
                Row::new("Вид при запуске", "Средняя", Kind::Dropdown),
                Row::new("Прозрачность", "50%", Kind::Slider(0.50)),
                Row::new("Размер", "60%", Kind::Slider(0.60)),
            ],
            vec![
                Row::new("Положение", "Сверху слева", Kind::Dropdown),
                Row::new("Отступ X", "24 px", Kind::Slider(0.24)),
                Row::new("Отступ Y", "60 px", Kind::Slider(0.60)),
            ],
            vec![
                Row::new("Прозрачность", "92%", Kind::Slider(0.92)),
                Row::new("Размер", "85%", Kind::Slider(0.85)),
                Row::new("Отступ X", "24 px", Kind::Slider(0.24)),
                Row::new("Отступ Y", "36 px", Kind::Slider(0.36)),
            ],
            vec![
                Row::new("Скругление", "28 px", Kind::Slider(0.28)),
                Row::new("Подсветка", "", Kind::Toggle(true)),
                Row::new("Плавные переходы", "", Kind::Toggle(true)),
            ],
        )
    } else {
        (
            vec![
                Row::new("Show at launch", "", Kind::Toggle(true)).selected(),
                Row::new("View at launch", "Medium", Kind::Dropdown),
                Row::new("Opacity", "50%", Kind::Slider(0.50)),
                Row::new("Size", "60%", Kind::Slider(0.60)),
            ],
            vec![
                Row::new("Position", "Top left", Kind::Dropdown),
                Row::new("Offset X", "24 px", Kind::Slider(0.24)),
                Row::new("Offset Y", "60 px", Kind::Slider(0.60)),
            ],
            vec![
                Row::new("Opacity", "92%", Kind::Slider(0.92)),
                Row::new("Size", "85%", Kind::Slider(0.85)),
                Row::new("Offset X", "24 px", Kind::Slider(0.24)),
                Row::new("Offset Y", "36 px", Kind::Slider(0.36)),
            ],
            vec![
                Row::new("Corner radius", "28 px", Kind::Slider(0.28)),
                Row::new("Glow", "", Kind::Toggle(true)),
                Row::new("Smooth transitions", "", Kind::Toggle(true)),
            ],
        )
    };

    let stats_bottom = group(c, MAIN_X, 106.0, stats_title, &stats);
    let offsets_bottom = group(c, MAIN_X, stats_bottom + 20.0, offsets_title, &offsets);
    let menu_bottom = group(c, MAIN_X + COL_W + 22.0, 106.0, menu_title, &menu);
    let look_bottom = group(c, MAIN_X + COL_W + 22.0, menu_bottom + 20.0, look_title, &look);
    let info_top = offsets_bottom.max(look_bottom) + 16.0;

    let (title, description) = if ru {
        (
            "ПОКАЗЫВАТЬ ПРИ ЗАПУСКЕ",
            "Показывать статистику Lumen при запуске игры. F9 во время игры переключает вид: Мини → Средняя → Полная → Выкл.",
        )
    } else {
        (
            "SHOW AT LAUNCH",
            "Show the Lumen performance panel when the game starts. In game F9 cycles: Mini → Medium → Full → Off.",
        )
    };
    draw_info(c, ru, info_top, title, description);
}

fn draw_controls(c: &mut Canvas, ru: bool) {
    let (keyboard_title, magnetic_title, gamepad_title, input_title): (&str, &str, &str, &str) = if ru {
        ("МЫШЬ И КЛАВИАТУРА", "МАГНИТНАЯ КЛАВИАТУРА", "ГЕЙМПАД", "СПОСОБЫ ВВОДА")
    } else {
        ("MOUSE & KEYBOARD", "MAGNETIC KEYBOARD", "GAMEPAD", "INPUT METHODS")
    };
    let (keyboard, magnetic, gamepad, inputs): (Vec<Row>, Vec<Row>, Vec<Row>, Vec<Row>) = if ru {
        (
            vec![
                Row::new("Чувствительность мыши", "1.00", Kind::Slider(0.40)),
                Row::new("Инверсия по Y", "", Kind::Toggle(false)),
                Row::new("Инверсия колеса", "", Kind::Toggle(false)),
                Row::new("Клавиатурное вождение", "", Kind::Toggle(true)),
            ],
            vec![
                Row::new("Адаптивные клавиши", "", Kind::Toggle(true)).selected(),
                Row::new("Устройство", "MCHOSE Ace 68 GT", Kind::Dropdown),
                Row::new("Мёртвая зона", "4%", Kind::Slider(0.13)),
                Row::new("Кривая газа", "1.65", Kind::Slider(0.25)),
            ],
            vec![
                Row::new("Чувствительность стика", "0.22", Kind::Slider(0.55)),
                Row::new("Мёртвая зона стика", "30%", Kind::Slider(0.30)),
                Row::new("Смешанный ввод", "", Kind::Toggle(true)),
                Row::new("Подсказки кнопок", "Авто", Kind::Dropdown),
            ],
            vec![
                Row::new("Мышь", "", Kind::Toggle(true)),
                Row::new("Клавиатура", "", Kind::Toggle(true)),
                Row::new("Геймпад", "", Kind::Toggle(true)),
            ],
        )
    } else {
        (
            vec![
                Row::new("Mouse sensitivity", "1.00", Kind::Slider(0.40)),
                Row::new("Invert Y", "", Kind::Toggle(false)),
                Row::new("Invert wheel", "", Kind::Toggle(false)),
                Row::new("Keyboard driving", "", Kind::Toggle(true)),
            ],
            vec![
                Row::new("Adaptive keys", "", Kind::Toggle(true)).selected(),
                Row::new("Device", "MCHOSE Ace 68 GT", Kind::Dropdown),
                Row::new("Dead zone", "4%", Kind::Slider(0.13)),
                Row::new("Throttle curve", "1.65", Kind::Slider(0.25)),
            ],
            vec![
                Row::new("Stick sensitivity", "0.22", Kind::Slider(0.55)),
                Row::new("Stick dead zone", "30%", Kind::Slider(0.30)),
                Row::new("Mixed input", "", Kind::Toggle(true)),
                Row::new("Button prompts", "Auto", Kind::Dropdown),
            ],
            vec![
                Row::new("Mouse", "", Kind::Toggle(true)),
                Row::new("Keyboard", "", Kind::Toggle(true)),
                Row::new("Gamepad", "", Kind::Toggle(true)),
            ],
        )
    };

    let keyboard_bottom = group(c, MAIN_X, 106.0, keyboard_title, &keyboard);
    let magnetic_bottom = group(c, MAIN_X, keyboard_bottom + 20.0, magnetic_title, &magnetic);
    let gamepad_bottom = group(c, MAIN_X + COL_W + 22.0, 106.0, gamepad_title, &gamepad);
    let inputs_bottom = group(c, MAIN_X + COL_W + 22.0, gamepad_bottom + 20.0, input_title, &inputs);
    let info_top = magnetic_bottom.max(inputs_bottom) + 16.0;

    let (title, description) = if ru {
        (
            "АДАПТИВНЫЕ КЛАВИШИ",
            "Аналоговое считывание хода клавиш магнитной клавиатуры. Включается и выключается сразу, без перезапуска. Поддерживаемая клавиатура определяется автоматически.",
        )
    } else {
        (
            "ADAPTIVE KEYS",
            "Reads analog key travel from a magnetic keyboard. Toggles at once, without a restart. A supported keyboard is detected automatically.",
        )
    };
    draw_info(c, ru, info_top, title, description);
}

fn key_hint(c: &mut Canvas, x: f32, middle: f32, key: &str, label: &str) -> f32 {
    let key_style = TextStyle::new(Face::SemiBold, 9.0);
    let label_style = TextStyle::new(Face::Regular, 10.5);
    let kw = measure(key, key_style) + 13.0;
    let key_rect = Rect::new(x, middle - 10.5, kw, 21.0);
    c.rounded(key_rect, 6.0, Rgb::hex(0x0e1c2a));
    c.outline(key_rect, 6.0, 1.0, Rgb::hex(0x27394b));
    centered(c, key_rect.center().x, middle, key, key_style, Rgb::hex(0xc4d0dc));
    let end = left(c, key_rect.right() + 7.0, middle, label, label_style, MUTED);
    end + 18.0
}

fn draw_header(c: &mut Canvas, ru: bool, active: usize) {
    let (title, subtitle) = match active {
        3 => (
            if ru { "Управление" } else { "Controls" },
            if ru { "Мышь, клавиатура, геймпад и привязки." } else { "Mouse, keyboard, gamepad, and bindings." },
        ),
        4 => (
            "Tachyon",
            if ru { "Статистика, меню и оформление Lumen." } else { "Lumen statistics, menu and appearance." },
        ),
        _ => (
            if ru { "Картинка" } else { "Picture" },
            if ru { "Дисплей, производительность, апскейл и плотность мира." } else { "Display, performance, upscaling, and world density." },
        ),
    };
    left(c, MAIN_X, 55.0, title, TextStyle::new(Face::Heading, 31.0), WHITE);
    left(c, MAIN_X, 86.0, subtitle, TextStyle::new(Face::Regular, 10.5), MUTED.mix(BLUE, 0.18));
    if active == 0 {
        right(c, MAIN_RIGHT, 55.0, "3 / 19", TextStyle::new(Face::SemiBold, 10.5), MUTED);
    }
}

fn draw_footer(c: &mut Canvas, ru: bool) {
    c.fill(Rect::new(32.0, 584.0, W - 64.0, 1.0), RULE);
    let hints: [(&str, &str); 5] = if ru {
        [
            ("Мышь / ↑↓ / D-Pad", "Выбор"),
            ("Колесо", "Прокрутка"),
            ("Enter / A", "Изменить"),
            ("Esc / B", "Назад"),
            ("F10", "Закрыть"),
        ]
    } else {
        [
            ("Mouse / ↑↓ / D-Pad", "Select"),
            ("Wheel", "Scroll"),
            ("Enter / A", "Change"),
            ("Esc / B", "Back"),
            ("F10", "Close"),
        ]
    };
    let mut x = 34.0;
    for (key, label) in hints {
        x = key_hint(c, x, 638.0, key, label);
    }
}

fn screen(ru: bool, active: usize) -> Picture {
    let mut c = Canvas::panel(Size::new(W, H), 1.5, NIGHT, 95);
    c.glow(Point::new(120.0, 20.0), 360.0, Rgb::hex(0x0a84ff), 0.19);
    c.glow(Point::new(W - 110.0, H - 20.0), 300.0, VIOLET, 0.075);
    draw_sidebar(&mut c, ru, active);
    draw_header(&mut c, ru, active);
    match active {
        4 => draw_tachyon(&mut c, ru),
        3 => draw_controls(&mut c, ru),
        _ => {
            draw_options(&mut c, ru);
            let (title, description) = if ru {
                (
                    "РЕЖИМ АПСКЕЙЛЕРА",
                    "Масштаб рендера, передаваемый в DLSS, FSR или XeSS перед апскейлом до выходного размера. Качество даёт чёткие детали 4K и освобождает значительный запас GPU.",
                )
            } else {
                (
                    "UPSCALER MODE",
                    "Render scale fed into DLSS, FSR, or XeSS before upscaling to output size. Quality delivers crisp 4K detail while freeing significant GPU headroom.",
                )
            };
            draw_info(&mut c, ru, 490.0, title, description);
        }
    }
    draw_footer(&mut c, ru);
    c.outline(Rect::new(0.0, 0.0, W, H), 36.0, 1.0, Rgb::hex(0x263c50));
    c.finish(36.0)
}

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
    let file = std::fs::File::create(path).expect("create menu preview");
    let mut encoder = png::Encoder::new(std::io::BufWriter::new(file), picture.width, picture.height);
    encoder.set_color(png::ColorType::Rgba);
    encoder.set_depth(png::BitDepth::Eight);
    encoder.write_header().expect("png header").write_image_data(&rgb).expect("png image");
}

fn main() {
    let dir = std::env::args().nth(1).map(std::path::PathBuf::from).unwrap_or_else(|| ".".into());
    std::fs::create_dir_all(&dir).expect("create output directory");
    for (name, active) in [("picture", 0usize), ("controls", 3), ("tachyon", 4)] {
        save(&dir.join(format!("menu-{name}-ru-panel.png")), &screen(true, active));
        save(&dir.join(format!("menu-{name}-en-panel.png")), &screen(false, active));
        println!("{name}: {} and {}", dir.join(format!("menu-{name}-ru-panel.png")).display(), dir.join(format!("menu-{name}-en-panel.png")).display());
    }
}
