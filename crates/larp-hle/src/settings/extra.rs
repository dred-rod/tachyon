//! The new look's rows for what the layer reads at its start from
//! elsewhere than the settings file: the start options kept in the menu's
//! own file (read by `larp run` before the title starts, the environment
//! and the command line going first), the mouse and camera lines of
//! `controls.ini` (read by `crate::modules::gameinput`), and NVIDIA's
//! shader heap (read at the start, set by `larp nv-profile` as
//! Administrator).

use std::path::PathBuf;
use std::sync::Mutex;

use super::State;
use super::menu;

/// Where a start option is kept.
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub(super) enum Store {
    /// The menu's own file, by its key.
    Menu,
    /// `controls.ini`, by its key.
    Controls,
}

/// A row the layer takes at its next start.
pub(super) struct Start {
    pub(super) key: &'static str,
    pub(super) store: Store,
    /// Its values as kept and the message key of each one's name (or the
    /// name itself when it has no key); the first is the default.
    pub(super) values: &'static [(&'static str, &'static str)],
    /// The variable or option of the command line that goes first.
    pub(super) first: Option<&'static str>,
}

const OFF_ON: &[(&str, &str)] = &[("0", "menu.choice.off"), ("1", "menu.choice.on")];
const ON_OFF: &[(&str, &str)] = &[("1", "menu.choice.on"), ("0", "menu.choice.off")];

/// Every start option, by its key in `LAYOUT` (`+key`).
pub(super) const STARTS: &[Start] = &[
    Start {
        key: "vehicle_auto_center",
        store: Store::Controls,
        values: &[("auto", "menu.choice.auto"), ("1", "menu.choice.on"), ("0", "menu.choice.off")],
        first: Some("LARP_VEHICLE_AUTO_CENTER"),
    },
    Start { key: "invert_y", store: Store::Controls, values: OFF_ON, first: Some("LARP_MOUSE_INVERT_Y") },
    Start {
        key: "controls",
        store: Store::Menu,
        values: &[("auto", "menu.choice.auto"), ("mnk", "look.controls.mnk"), ("pad", "look.controls.pad")],
        first: Some("LARP_CONTROLS"),
    },
    Start {
        key: "prompts",
        store: Store::Menu,
        values: &[("auto", "menu.choice.auto"), ("keys", "look.prompts.keys"), ("xbox", "Xbox"), ("playstation", "PlayStation")],
        first: Some("LARP_PROMPTS"),
    },
    Start {
        key: "adaptive_keys",
        store: Store::Menu,
        values: ON_OFF,
        first: Some("LARP_ADAPTIVE_KEYS"),
    },
    Start {
        key: "ds_triggers",
        store: Store::Menu,
        values: &[("auto", "menu.choice.auto"), ("1", "menu.choice.on"), ("0", "menu.choice.off")],
        first: Some("LARP_DS_TRIGGERS"),
    },
    Start {
        key: "ds_trigger_strength",
        store: Store::Menu,
        values: &[
            ("strong", "menu.choice.strong"),
            ("medium", "menu.choice.medium"),
            ("weak", "menu.choice.weak"),
            ("off", "menu.choice.off"),
        ],
        first: Some("LARP_DS_TRIGGER_STRENGTH"),
    },
    Start {
        key: "ds_lightbar",
        store: Store::Menu,
        values: &[
            ("title", "menu.choice.title"),
            ("off", "menu.choice.off"),
            ("blue", "menu.choice.blue"),
            ("red", "menu.choice.red"),
            ("amber", "menu.choice.amber"),
            ("magenta", "menu.choice.magenta"),
            ("white", "menu.choice.white"),
        ],
        first: Some("LARP_DS_LIGHTBAR"),
    },
    Start {
        key: "mfg_unlocker",
        store: Store::Menu,
        values: &[("auto", "menu.choice.auto"), ("1", "menu.choice.on"), ("0", "menu.choice.off")],
        first: Some("LARP_MFG_UNLOCKER"),
    },
    Start {
        key: "fg_backend",
        store: Store::Menu,
        values: &[("ngx", "look.fg_backend.larp"), ("streamline", "Streamline")],
        first: Some("LARP_FG_BACKEND"),
    },
    Start {
        key: "panel_shown",
        store: Store::Menu,
        values: &[("0", "menu.choice.off"), ("mini", "look.perf.small"), ("1", "look.perf.medium"), ("full", "menu.choice.full")],
        first: None,
    },
    Start {
        key: "perf_overlay",
        store: Store::Menu,
        values: &[("0", "menu.choice.off"), ("mini", "look.perf.small"), ("1", "look.perf.medium"), ("full", "menu.choice.full")],
        first: Some("LARP_PERF_OVERLAY"),
    },
    Start {
        key: "hide_pipeline_banner",
        store: Store::Menu,
        values: OFF_ON,
        first: None,
    },
    Start {
        key: "panel_scale",
        store: Store::Menu,
        values: &[("50", "50%"), ("60", "60%"), ("70", "70%"), ("80", "80%"), ("90", "90%"), ("100", "100%"), ("110", "110%"), ("120", "120%")],
        first: Some("LARP_PANEL_SCALE"),
    },
    Start {
        key: "panel_opacity",
        store: Store::Menu,
        values: &[
            ("10", "10%"),
            ("20", "20%"),
            ("30", "30%"),
            ("40", "40%"),
            ("50", "50%"),
            ("60", "60%"),
            ("70", "70%"),
            ("80", "80%"),
            ("90", "90%"),
            ("100", "100%"),
        ],
        first: Some("LARP_PANEL_OPACITY"),
    },
    Start {
        key: "panel_offset_x",
        store: Store::Menu,
        values: &[
            ("0", "0 px"),
            ("20", "20 px"),
            ("40", "40 px"),
            ("60", "60 px"),
            ("80", "80 px"),
            ("100", "100 px"),
            ("140", "140 px"),
            ("180", "180 px"),
            ("220", "220 px"),
            ("260", "260 px"),
        ],
        first: Some("LARP_PANEL_OFFSET_X"),
    },
    Start {
        key: "panel_offset_y",
        store: Store::Menu,
        values: &[
            ("0", "0 px"),
            ("20", "20 px"),
            ("40", "40 px"),
            ("60", "60 px"),
            ("80", "80 px"),
            ("100", "100 px"),
            ("140", "140 px"),
            ("180", "180 px"),
            ("220", "220 px"),
            ("260", "260 px"),
        ],
        first: Some("LARP_PANEL_OFFSET_Y"),
    },
    Start {
        key: "menu_scale",
        store: Store::Menu,
        values: &[("80", "80%"), ("85", "85%"), ("90", "90%"), ("95", "95%"), ("100", "100%")],
        first: Some("LARP_MENU_SCALE"),
    },
    Start {
        key: "menu_opacity",
        store: Store::Menu,
        values: &[
            ("10", "10%"),
            ("20", "20%"),
            ("30", "30%"),
            ("40", "40%"),
            ("50", "50%"),
            ("60", "60%"),
            ("70", "70%"),
            ("80", "80%"),
            ("90", "90%"),
            ("100", "100%"),
        ],
        first: Some("LARP_MENU_OPACITY"),
    },
    Start { key: "advisor", store: Store::Menu, values: ON_OFF, first: Some("LARP_NO_ADVISOR") },
    Start {
        key: "panel_corner",
        store: Store::Menu,
        values: &[
            ("top-left", "look.corner.top_left"),
            ("top-right", "look.corner.top_right"),
            ("bottom-left", "look.corner.bottom_left"),
            ("bottom-right", "look.corner.bottom_right"),
        ],
        first: Some("LARP_PANEL_CORNER"),
    },
    Start {
        key: "panel_color",
        store: Store::Menu,
        values: &[("black", "look.color.black"), ("plum", "look.color.plum"), ("graphite", "look.color.graphite"), ("navy", "look.color.navy"), ("petrol", "look.color.petrol"), ("forest", "look.color.forest"), ("wine", "look.color.wine"), ("violet", "look.color.violet"), ("brown", "look.color.brown"), ("midnight", "look.color.midnight")],
        first: Some("LARP_PANEL_COLOR"),
    },
    Start { key: "panel_small_detail", store: Store::Menu, values: ON_OFF, first: Some("LARP_PANEL_SMALL_DETAIL") },
    Start { key: "stretch", store: Store::Menu, values: OFF_ON, first: Some("LARP_STRETCH") },
    Start {
        key: "stream_budget",
        store: Store::Menu,
        values: &[("", "menu.value.default"), ("2000", "2000 MB"), ("3000", "3000 MB"), ("4000", "4000 MB"), ("5000", "5000 MB"), ("6000", "6000 MB")],
        first: Some("--stream-budget"),
    },
    Start {
        key: "card_budget",
        store: Store::Menu,
        values: &[("", "menu.value.default"), ("4096", "4096 MB"), ("6144", "6144 MB"), ("8192", "8192 MB"), ("10240", "10240 MB"), ("12288", "12288 MB")],
        first: Some("--card-budget"),
    },
    Start {
        key: "mixed_input",
        store: Store::Menu,
        values: &[("on", "menu.choice.on"), ("off", "menu.choice.off")],
        first: Some("LARP_MIXED_INPUT"),
    },
    Start {
        key: "depth_of_field",
        store: Store::Menu,
        values: &[("on", "menu.choice.on"), ("off", "menu.choice.off")],
        first: None,
    },
    Start {
        key: "dark_edges",
        store: Store::Menu,
        values: &[("on", "menu.choice.on"), ("off", "menu.choice.off")],
        first: Some("LARP_DARK_EDGES"),
    },
    Start {
        key: "heat_haze",
        store: Store::Menu,
        values: &[("on", "menu.choice.on"), ("off", "menu.choice.off")],
        first: Some("LARP_HEAT_HAZE"),
    },
    Start {
        key: "rt_experimental",
        store: Store::Menu,
        values: OFF_ON,
        first: Some("LARP_RT_EXPERIMENTAL"),
    },
    Start {
        key: "rt_ultra",
        store: Store::Menu,
        values: &[
            ("off", "menu.choice.off"),
            ("auto", "menu.value.auto"),
            ("crisp", "menu.choice.crisp"),
            ("max", "menu.choice.max"),
            ("raw", "menu.choice.raw"),
        ],
        first: Some("LARP_RT_ULTRA"),
    },
    Start {
        key: "graphics_preset",
        store: Store::Menu,
        values: &[
            ("performance", "menu.choice.performance"),
            ("restore", "look.preset.performance.restore"),
        ],
        first: None,
    },
    Start {
        key: "dlss_preset",
        store: Store::Menu,
        values: &[
            ("default", "menu.value.auto"),
            ("m", "menu.choice.preset_m"), ("l", "menu.choice.preset_l"), ("k", "menu.choice.preset_k"), ("j", "menu.choice.preset_j"),
            ("e", "menu.choice.preset_e"), ("d", "menu.choice.preset_d"), ("c", "menu.choice.preset_c"), ("b", "menu.choice.preset_b"), ("a", "menu.choice.preset_a"),
        ],
        first: Some("LARP_DLSS_PRESET"),
    },
    Start {
        key: "movies",
        store: Store::Menu,
        values: &[
            ("on", "menu.choice.on"),
            ("off", "menu.choice.off"),
        ],
        first: None,
    },
    Start {
        key: "ultimate_edition",
        store: Store::Menu,
        values: &[("off", "menu.choice.off"), ("on", "menu.choice.on")],
        first: None,
    },
    Start {
        key: "vice_city_pack",
        store: Store::Menu,
        values: &[("off", "menu.choice.off"), ("on", "menu.choice.on")],
        first: None,
    },
    Start {
        key: "xess_fg",
        store: Store::Menu,
        values: &[("off", "menu.choice.off"), ("2", "2×"), ("3", "3×"), ("4", "4×")],
        first: Some("LARP_XESS_FG"),
    },
    Start {
        key: "tiled_shadows",
        store: Store::Menu,
        values: &[("default", "menu.value.auto"), ("stripped", "menu.choice.stripped"), ("pairs", "menu.choice.pairs"), ("all", "menu.choice.all")],
        first: Some("LARP_TILED_SHADOWS"),
    },
    Start {
        key: "hair_tile_shadows",
        store: Store::Menu,
        values: &[("on", "menu.choice.on"), ("off", "menu.choice.off")],
        first: Some("LARP_HAIR_TILE_SHADOWS"),
    },
    Start {
        key: "aniso_16",
        store: Store::Menu,
        values: &[("on", "menu.choice.on"), ("off", "menu.choice.off")],
        first: Some("LARP_ANISO_16"),
    },
    Start {
        key: "monitor",
        store: Store::Menu,
        values: &[("primary", "look.monitor.primary"), ("1", "1"), ("2", "2")],
        first: Some("LARP_MONITOR"),
    },
    Start {
        key: "vsync",
        store: Store::Menu,
        values: &[("off", "menu.choice.off"), ("on", "menu.choice.on")],
        first: Some("LARP_VSYNC"),
    },
    Start {
        key: "no_tearing",
        store: Store::Menu,
        values: &[("default", "menu.value.auto"), ("on", "menu.choice.on"), ("off", "menu.choice.off")],
        first: Some("LARP_NO_TEARING"),
    },
    Start {
        key: "hdr",
        store: Store::Menu,
        values: &[("off", "menu.choice.off"), ("on", "menu.choice.on")],
        first: Some("LARP_HDR"),
    },
    Start {
        key: "hdr_paper_white",
        store: Store::Menu,
        values: &[
            ("80", "80 nit"),
            ("100", "100 nit"),
            ("150", "150 nit"),
            ("200", "200 nit"),
            ("250", "250 nit"),
            ("300", "300 nit"),
            ("400", "400 nit"),
        ],
        first: Some("LARP_HDR_PAPER_WHITE"),
    },
    Start {
        key: "frame_pacing",
        store: Store::Menu,
        // Default auto now selects the adaptive blocking-flip pacer; cap/off
        // keep the old native-only behaviour for explicit opt-out.
        values: &[("auto", "menu.value.auto"), ("cap", "menu.choice.cap"), ("off", "menu.choice.off")],
        first: Some("LARP_FRAME_PACING"),
    },
    Start {
        key: "vignette",
        store: Store::Menu,
        values: &[("on", "menu.choice.on"), ("off", "menu.choice.off")],
        first: Some("LARP_VIGNETTE"),
    },
    Start {
        key: "aim_vignette",
        store: Store::Menu,
        values: &[("on", "menu.choice.on"), ("off", "menu.choice.off")],
        first: Some("LARP_AIM_VIGNETTE"),
    },
    Start {
        key: "hdr_auto",
        store: Store::Menu,
        values: &[("on", "menu.choice.on"), ("off", "menu.choice.off")],
        first: None,
    },
    Start {
        key: "hdr_max_nits",
        store: Store::Menu,
        values: &[("display", "menu.choice.display"), ("400", "400 nit"), ("600", "600 nit"), ("1000", "1000 nit")],
        first: None,
    },
];

pub(super) fn start(key: &str) -> Option<usize> {
    STARTS.iter().position(|s| s.key == key)
}

/// A value's name as shown.
pub(super) fn name(text: &'static str) -> &'static str {
    larp_core::i18n::lookup(text).unwrap_or(match text {
        "menu.choice.strong" => "Strong",
        "menu.choice.weak" => "Weak",
        "menu.choice.title" => "Game's own",
        "menu.choice.raw" => "Raw",
        "menu.choice.stripped" => "Stripped",
        "menu.choice.pairs" => "Pairs",
        "menu.choice.all" => "All",
        "menu.choice.cap" => "Cap",
        "menu.choice.display" => "Display",
        "menu.choice.preset_a" => "Preset A",
        "menu.choice.preset_b" => "Preset B",
        "menu.choice.preset_c" => "Preset C",
        "menu.choice.preset_d" => "Preset D",
        "menu.choice.preset_e" => "Preset E",
        "menu.choice.preset_j" => "Preset J",
        "menu.choice.preset_k" => "Preset K",
        "menu.choice.preset_l" => "Preset L",
        "menu.choice.preset_m" => "Preset M",
        "look.movies.once" => "Skip startup movies",
        "look.movies.intro" => "Only the 4K intro",
        "look.movies.all" => "Skip all movies",
        "look.movies.off" => "Don't skip",
        _ => text,
    })
}

/// The `controls.ini` the layer reads: the first of its places that is
/// there (as `crate::modules::gameinput` looks), else one beside larp.exe.
fn controls_path() -> PathBuf {
    let mut places = Vec::new();
    if let Ok(p) = std::env::var("LARP_CONTROLS_INI")
        && !p.trim().is_empty()
    {
        places.push(PathBuf::from(p.trim()));
    }
    let exe = std::env::current_exe().ok();
    if let Some(root) = exe.as_deref().and_then(|e| e.parent()).and_then(|p| p.parent()) {
        places.push(root.join("controls.ini"));
        if let Ok(entries) = std::fs::read_dir(root.join("data")) {
            let mut dirs: Vec<PathBuf> = entries
                .flatten()
                .map(|e| e.path())
                .filter(|p| {
                    p.is_dir()
                        && p.file_name()
                            .and_then(|n| n.to_str())
                            .is_some_and(|s| s.len() == 8 && s.bytes().all(|b| b.is_ascii_hexdigit()))
                })
                .collect();
            dirs.sort();
            for d in dirs {
                places.push(d.join("controls.ini"));
            }
        }
    }
    let beside = exe.as_deref().and_then(|e| e.parent()).map(|b| b.join("controls.ini"));
    places.extend(beside.clone());
    if let Ok(cwd) = std::env::current_dir() {
        places.push(cwd.join("controls.ini"));
    }
    places.into_iter().find(|p| p.is_file()).or(beside).unwrap_or_else(|| PathBuf::from("controls.ini"))
}

fn controls_value(key: &str) -> Option<String> {
    let text = std::fs::read_to_string(controls_path()).ok()?;
    text.lines().find_map(|l| {
        let t = l.split([';', '#']).next()?.trim();
        let (k, v) = t.split_once('=')?;
        k.trim().eq_ignore_ascii_case(key).then(|| v.trim().to_owned())
    })
}

/// `key = to` in `controls.ini`, its other lines kept.
fn set_controls_value(key: &str, to: &str) -> std::io::Result<()> {
    set_controls_value_at(&controls_path(), key, to)
}

/// `key = to` in the `controls.ini` at `path`, decoded as the game reads it
/// (UTF-16 or a code page too). A file that is there but cannot be read is
/// left as it is: written from nothing, it would lose every other line.
fn decode_controls_bytes(bytes: &[u8]) -> String {
    if let Some(rest) = bytes.strip_prefix(&[0xFF, 0xFE]) {
        let units: Vec<u16> = rest.chunks_exact(2).map(|c| u16::from_le_bytes([c[0], c[1]])).collect();
        return String::from_utf16_lossy(&units);
    }
    if let Some(rest) = bytes.strip_prefix(&[0xFE, 0xFF]) {
        let units: Vec<u16> = rest.chunks_exact(2).map(|c| u16::from_be_bytes([c[0], c[1]])).collect();
        return String::from_utf16_lossy(&units);
    }
    if bytes.len() >= 2 && bytes.len() % 2 == 0 && bytes.iter().skip(1).step_by(2).any(|&b| b == 0) {
        let units: Vec<u16> = bytes.chunks_exact(2).map(|c| u16::from_le_bytes([c[0], c[1]])).collect();
        return String::from_utf16_lossy(&units);
    }
    let utf8 = bytes.strip_prefix(&[0xEF, 0xBB, 0xBF]).unwrap_or(bytes);
    String::from_utf8_lossy(utf8).into_owned()
}

fn set_controls_value_at(path: &std::path::Path, key: &str, to: &str) -> std::io::Result<()> {
    let text = match std::fs::read(path) {
        Ok(bytes) => decode_controls_bytes(&bytes),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => String::new(),
        Err(e) => {
            tracing::warn!(path = %path.display(), %e, "controls.ini not read, so not written");
            return Err(e);
        }
    };
    let mut found = false;
    let mut out: Vec<String> = text
        .lines()
        .map(|l| {
            let k = l.split([';', '#']).next().unwrap_or("").split_once('=').map(|(k, _)| k.trim().to_owned());
            if k.is_some_and(|k| k.eq_ignore_ascii_case(key)) {
                found = true;
                format!("{key} = {to}")
            } else {
                l.to_owned()
            }
        })
        .collect();
    if !found {
        out.push(format!("{key} = {to}"));
    }
    std::fs::write(path, out.join("\r\n") + "\r\n")
}

/// The index of a start option's value as kept (0, the default, when not kept).
pub(super) fn current(s: &State, i: usize) -> usize {
    if STARTS[i].key == "graphics_preset" {
        return usize::from(performance_backup_available(s));
    }
    let o = &STARTS[i];
    if o.key == "panel_shown" {
        // (What shows now: F9 changes it too.)
        return larp_gpu::overlay::perf::size() as usize;
    }
    if o.key == "mixed_input" {
        return usize::from(!crate::modules::gameinput::mnk::enabled());
    }
    if o.key == "depth_of_field" {
        return usize::from(!super::dof_enabled());
    }
    if o.store == Store::Controls {
        use crate::modules::gameinput::mnk;
        return match o.key {
            "vehicle_auto_center" => {
                let want = mnk::vehicle_auto_center_mode().as_str();
                o.values.iter().position(|(v, _)| *v == want).unwrap_or(0)
            }
            "invert_y" => usize::from(mnk::invert_y()),
            _ => controls_value(o.key)
                .and_then(|k| o.values.iter().position(|(v, _)| *v == k))
                .unwrap_or_else(|| default_of(o)),
        };
    }
    let kept = menu::value(s, o.key);
    kept.and_then(|k| o.values.iter().position(|(v, _)| *v == k)).unwrap_or_else(|| default_of(o))
}

/// The value an option has when the file has none: the first, except for
/// scales and menu opacity, whose defaults sit inside their choice lists.
pub(super) fn default_of(o: &Start) -> usize {
    if o.key == "panel_scale" {
        o.values.iter().position(|(v, _)| *v == "100").unwrap_or(0)
    } else if o.key == "menu_scale" {
        o.values.iter().position(|(v, _)| *v == "80").unwrap_or(0)
    } else if o.key == "menu_opacity" {
        o.values.iter().position(|(v, _)| *v == "100").unwrap_or(0)
    } else if o.key == "hdr_paper_white" {
        o.values.iter().position(|(v, _)| *v == "150").unwrap_or(0)
    } else if o.key == "panel_opacity" {
        o.values.iter().position(|(v, _)| *v == "90").unwrap_or(0)
    } else {
        0
    }
}

pub(super) fn wire_default(o: &Start) -> Option<&'static str> {
    if matches!(o.key, "mixed_input" | "panel_shown" | "graphics_preset") {
        return None;
    }
    Some(o.values[default_of(o)].0).filter(|v| !v.is_empty())
}

pub(super) fn variable(o: &Start) -> Option<&'static str> {
    match o.first {
        _ if o.key == "depth_of_field" => Some("LARP_DOF"),
        Some(first) if !first.starts_with("--") => Some(first),
        _ => None,
    }
}

pub(super) fn live(o: &Start) -> bool {
    o.store == Store::Controls
        || o.key.starts_with("panel_")
        || matches!(o.key, "mixed_input" | "adaptive_keys" | "depth_of_field" | "graphics_preset" | "menu_opacity" | "hide_pipeline_banner")
}

pub(super) fn kept(o: &Start) -> bool {
    !matches!(o.key, "panel_shown" | "graphics_preset")
}

/// Whether what goes first (the environment, the command line) fixes the option.
pub(super) fn fixed(i: usize) -> bool {
    match STARTS[i].first {
        Some(first) if first.starts_with("--") => std::env::args().any(|a| a == first || a.starts_with(&format!("{first}="))),
        Some(var) => fixed_by_user(var),
        None => false,
    }
}

/// True when native_launch exported this variable from the canonical settings
/// files rather than from the user's env.ini/environment. Such a value is a
/// menu default and must stay editable in F10; a real environment override
/// is deliberately left out of this list by the launcher.
pub(super) fn launcher_managed(var: &str) -> bool {
    launcher_managed_in(std::env::var("LARP_LAUNCHER_MANAGED").ok().as_deref(), var)
}

fn launcher_managed_in(list: Option<&str>, var: &str) -> bool {
    list.is_some_and(|list| list.split(';').any(|name| name == var))
}

pub(super) fn fixed_by_user(var: &str) -> bool {
    if launcher_managed(var) {
        return false;
    }
    std::env::var_os(var).is_some_and(|v| !v.is_empty()) && !SET_BY_MENU.lock().unwrap_or_else(|e| e.into_inner()).contains(&var)
}

/// The variables `larp run` set from the menu's file (not fixed by the user).
static SET_BY_MENU: Mutex<Vec<&'static str>> = Mutex::new(Vec::new());

/// Notes that `var` was set from the menu's file at the start.
pub fn set_by_menu(var: &'static str) {
    SET_BY_MENU.lock().unwrap_or_else(|e| e.into_inner()).push(var);
}

/// A start option set to its value `to` and kept.
pub(super) fn set(s: &mut State, i: usize, to: usize) {
    let o = &STARTS[i];
    let value = o.values[to].0;
    if o.key == "panel_shown" {
        // At once and not kept: the panel at the start is `perf_overlay`'s.
        larp_gpu::overlay::perf::set_size(larp_gpu::overlay::perf::Size::of(to as u32));
        println!("settings       menu: panel_shown -> {}", name(o.values[to].1));
        return;
    }
    if o.key == "ultimate_edition" || o.key == "vice_city_pack" {
        // The launcher and LARP_OWNED both consume one comma-separated
        // owned_addons value, so keep that in step with either toggle.
        menu::set_value(s, o.key, (to != default_of(o)).then_some(value));
        let on = |key: &str| menu::value(s, key).as_deref() == Some("on");
        let mut ids = Vec::new();
        if on("ultimate_edition") {
            ids.push("9PN4LLBR8RCH");
        }
        if on("vice_city_pack") {
            ids.push("9PLVSSH8849X");
        }
        let owned = (!ids.is_empty()).then(|| ids.join(","));
        menu::set_value(s, "owned_addons", owned.as_deref());
        println!("settings       menu: {} at the next start -> {}", o.key, name(o.values[to].1));
        return;
    }
    if o.key == "mixed_input" {
        menu::set_value(s, o.key, Some(value));
        println!("settings       menu: mixed_input -> {}", name(o.values[to].1));
        return;
    }
    if o.key == "hide_pipeline_banner" {
        let hide = value == "on";
        menu::set_value(s, o.key, (to != default_of(o)).then_some(value));
        larp_gpu::pipeline::set_hide_banner(hide);
        println!("settings       menu: hide_pipeline_banner -> {}", name(o.values[to].1));
        return;
    }
    if o.key == "depth_of_field" {
        let on = value == "on";
        menu::set_value(s, o.key, (to != default_of(o)).then_some(value));
        super::set_dof_enabled(on);
        println!("settings       menu: depth_of_field -> {}", name(o.values[to].1));
        return;
    }
    if o.key == "adaptive_keys" {
        menu::set_value(s, o.key, (to != default_of(o)).then_some(value));
        println!("settings       menu: adaptive_keys -> {}", name(o.values[to].1));
        return;
    }
    if o.key == "menu_opacity" {
        menu::set_value(s, o.key, (to != default_of(o)).then_some(value));
        super::look::sync_menu_opacity_pct(s);
        println!("settings       menu: menu_opacity -> {}", name(o.values[to].1));
        return;
    }
    match o.store {
        Store::Menu => menu::set_value(s, o.key, (to != default_of(o) && !value.is_empty()).then_some(value)),
        Store::Controls => {
            use crate::modules::gameinput::mnk;
            let live_res = match o.key {
                "vehicle_auto_center" => crate::vehicle::AutoCenterMode::parse(value)
                    .map(mnk::set_vehicle_auto_center_mode)
                    .unwrap_or_else(|| Err(format!("invalid mode: {value}"))),
                "invert_y" => mnk::set_invert_y(value == "1"),
                _ => set_controls_value(o.key, value)
                    .map(|()| controls_path())
                    .map_err(|e| e.to_string()),
            };
            match live_res {
                Ok(_) => {
                    println!("settings       menu: {} -> {}", o.key, name(o.values[to].1));
                    return;
                }
                Err(e) => println!("settings       menu: controls.ini not written ({e})"),
            }
        }
    }
    if o.key.starts_with("panel_") {
        // At once: the panels read it at their next painting.
        larp_gpu::overlay::panels::set(o.key, value);
        println!("settings       menu: {} -> {}", o.key, name(o.values[to].1));
        return;
    }
    println!("settings       menu: {} at the next start -> {}", o.key, name(o.values[to].1));
}

const PERFORMANCE_SETTINGS: &[(&str, &str)] = &[
    ("upscaler_mode", "ultra performance"),
    ("texture_detail", "2 levels down"),
];
const PERFORMANCE_BACKUP_MARKER: &str = "performance_preset_backup";

fn performance_backup_key(key: &str) -> String {
    format!("{PERFORMANCE_BACKUP_MARKER}_{key}")
}

pub(super) fn performance_backup_available(s: &State) -> bool {
    menu::value(s, PERFORMANCE_BACKUP_MARKER).as_deref() == Some("1")
}

/// Apply only the two graphics options with a documented, direct performance
/// trade-off. Save their previous values in menu_style.ini for later restore.
pub(super) fn apply_performance_preset(s: &mut State) {
    let had_backup = performance_backup_available(s);
    let targets: Vec<(usize, &str, super::Pick)> = PERFORMANCE_SETTINGS
        .iter()
        .filter_map(|&(key, value)| {
            let index = s.opts.iter().position(|o| o.def.key == key)?;
            let opt = &s.opts[index];
            if opt.env.is_some() {
                return None;
            }
            Some((index, key, super::parse(opt.def, value)?))
        })
        .collect();

    if targets.is_empty() {
        s.menu.note = Some(larp_core::i18n::text("look.preset.performance.fixed").to_owned());
        return;
    }

    if !had_backup {
        for &(index, key, _) in &targets {
            let opt = &s.opts[index];
            let previous = opt.wanted.map_or_else(
                || "default".to_owned(),
                |i| opt.def.choices[i].text.to_owned(),
            );
            menu::set_value(s, &performance_backup_key(key), Some(&previous));
        }
        menu::set_value(s, PERFORMANCE_BACKUP_MARKER, Some("1"));
    }

    for (index, _, value) in targets {
        menu::change(s, index, value);
    }
    s.menu.note = Some(larp_core::i18n::text("look.preset.performance.applied").to_owned());
}

/// Restore the exact values captured before the first preset application.
pub(super) fn restore_performance_preset(s: &mut State) {
    if !performance_backup_available(s) {
        s.menu.note = Some(larp_core::i18n::text("look.preset.performance.no_backup").to_owned());
        return;
    }

    let previous: Vec<(usize, super::Pick)> = PERFORMANCE_SETTINGS
        .iter()
        .filter_map(|&(key, _)| {
            let value = menu::value(s, &performance_backup_key(key))?;
            let index = s.opts.iter().position(|o| o.def.key == key)?;
            Some((index, super::parse(s.opts[index].def, &value)?))
        })
        .collect();

    for (index, value) in previous {
        menu::change(s, index, value);
    }
    for &(key, _) in PERFORMANCE_SETTINGS {
        menu::set_value(s, &performance_backup_key(key), None);
    }
    menu::set_value(s, PERFORMANCE_BACKUP_MARKER, None);
    s.menu.note = Some(larp_core::i18n::text("look.preset.performance.restored").to_owned());
}

pub(super) fn toggle_performance_preset(s: &mut State) {
    if performance_backup_available(s) {
        restore_performance_preset(s);
    } else {
        apply_performance_preset(s);
    }
}

// ---------------------------------------------------------------- restart

/// Starts larp again with the same command line and ends this run. The
/// variables `larp run` set from the menu's file are left out, so the new
/// run reads that file again. False if the new run could not be started.
pub(super) fn restart() -> bool {
    let Ok(exe) = std::env::current_exe() else { return false };
    let mut cmd = std::process::Command::new(exe);
    cmd.args(std::env::args_os().skip(1));
    for var in SET_BY_MENU.lock().unwrap_or_else(|e| e.into_inner()).iter() {
        cmd.env_remove(var);
    }
    match cmd.spawn() {
        Ok(_) => {
            println!("settings       menu: restarting");
            crate::modules::gameinput::shutdown();
            larp_core::logging::flush(larp_core::logging::FLUSH_LIMIT);
            std::process::exit(0);
        }
        Err(e) => {
            println!("settings       menu: restart not started ({e})");
            false
        }
    }
}

// ------------------------------------------------------------ shader heap

/// The driver profile's heap size, or the driver default if no size is set.
type HeapStatus = Option<Option<u32>>;
static HEAP: Mutex<HeapStatus> = Mutex::new(None);
static READ_HEAP: std::sync::OnceLock<fn() -> HeapStatus> = std::sync::OnceLock::new();

/// The startup profile read and the query to use after an elevated write.
pub fn shader_heap_is(status: HeapStatus, read: fn() -> HeapStatus) {
    *HEAP.lock().unwrap_or_else(|e| e.into_inner()) = status;
    let _ = READ_HEAP.set(read);
}

pub(super) fn heap() -> HeapStatus {
    *HEAP.lock().unwrap_or_else(|e| e.into_inner())
}

/// The sizes `larp nv-profile` sets.
pub(super) const HEAPS: [u32; 3] = [512, 1024, 2048];

/// The heap's size asked of `larp nv-profile` in this run, if any.
static ASKED: Mutex<Option<u32>> = Mutex::new(None);

pub(super) fn asked() -> Option<u32> {
    *ASKED.lock().unwrap_or_else(|e| e.into_inner())
}

// Keep this binding local so enabling a new Windows feature does not change
// the graphics crate's symbol names and invalidate the release profiles.
#[repr(C)]
struct ShellExecuteInfo {
    size: u32,
    mask: u32,
    window: windows_sys::Win32::Foundation::HWND,
    verb: *const u16,
    file: *const u16,
    parameters: *const u16,
    directory: *const u16,
    show: i32,
    instance: windows_sys::Win32::Foundation::HINSTANCE,
    id_list: *mut std::ffi::c_void,
    class: *const u16,
    class_key: *mut std::ffi::c_void,
    hot_key: u32,
    icon_or_monitor: windows_sys::Win32::Foundation::HANDLE,
    process: windows_sys::Win32::Foundation::HANDLE,
}

#[cfg(target_pointer_width = "64")]
const _: () = assert!(size_of::<ShellExecuteInfo>() == 112);

#[link(name = "shell32")]
unsafe extern "system" {
    fn ShellExecuteExW(info: *mut ShellExecuteInfo) -> i32;
}

/// Starts the running executable's profile command with elevation and refreshes the menu after it exits.
pub(super) fn set_heap(mb: u32) -> bool {
    use std::os::windows::ffi::OsStrExt;
    use std::os::windows::io::{FromRawHandle, OwnedHandle};
    use windows_sys::Win32::Foundation::WAIT_OBJECT_0;
    use windows_sys::Win32::System::Threading::{GetExitCodeProcess, INFINITE, WaitForSingleObject};
    use windows_sys::Win32::UI::WindowsAndMessaging::SW_SHOWNORMAL;
    const SEE_MASK_NOCLOSEPROCESS: u32 = 0x40;
    const SEE_MASK_NOASYNC: u32 = 0x100;

    let Ok(exe) = std::env::current_exe() else { return false };
    let Some(leaf) = exe.file_name().and_then(|name| name.to_str()) else { return false };
    let mut pending = ASKED.lock().unwrap_or_else(|e| e.into_inner());
    if pending.is_some() {
        return false;
    }
    let command: Vec<u16> = format!("nv-profile --mb {mb} --exe \"{leaf}\"").encode_utf16().chain([0]).collect();
    let file: Vec<u16> = exe.as_os_str().encode_wide().chain([0]).collect();
    let verb: Vec<u16> = "runas".encode_utf16().chain([0]).collect();
    let mut shell = ShellExecuteInfo {
        size: size_of::<ShellExecuteInfo>() as u32,
        mask: SEE_MASK_NOCLOSEPROCESS | SEE_MASK_NOASYNC,
        verb: verb.as_ptr(),
        file: file.as_ptr(),
        parameters: command.as_ptr(),
        show: SW_SHOWNORMAL,
        // SAFETY: the remaining fields are unused optional pointers or integers.
        ..unsafe { std::mem::zeroed() }
    };
    // SAFETY: the structure and its strings live through the call.
    if unsafe { ShellExecuteExW(&mut shell) } == 0 || shell.process.is_null() {
        return false;
    }
    *pending = Some(mb);
    drop(pending);
    // SAFETY: SEE_MASK_NOCLOSEPROCESS transferred this process handle to us.
    let process = unsafe { OwnedHandle::from_raw_handle(shell.process) };
    std::thread::spawn(move || {
        use std::os::windows::io::AsRawHandle;
        let mut exit = 1;
        // SAFETY: the worker owns the handle until after the wait and exit query.
        let completed = unsafe {
            WaitForSingleObject(process.as_raw_handle(), INFINITE) == WAIT_OBJECT_0
                && GetExitCodeProcess(process.as_raw_handle(), &mut exit) != 0
        };
        if completed && exit == 0 && let Some(read) = READ_HEAP.get() {
            *HEAP.lock().unwrap_or_else(|e| e.into_inner()) = read();
        }
        *ASKED.lock().unwrap_or_else(|e| e.into_inner()) = None;
        println!("settings       menu: shader heap {mb} MiB profile command exited with {exit}");
    });
    true
}

#[cfg(test)]
mod tests {
    use super::*;

    /// A start option toggled in a UTF-16 controls.ini (PowerShell 5's `>`)
    /// changes its line and keeps the others, instead of writing a file of
    /// that one line.
    #[test]
    fn a_toggle_in_a_utf16_controls_ini_keeps_its_other_lines() {
        let dir = std::env::temp_dir().join(format!("larp-extra-{}", std::process::id()));
        std::fs::create_dir_all(&dir).expect("a scratch folder");
        let path = dir.join("controls.ini");
        let text = "jump = E\r\nkeyboard_driving = 0\r\nsensitivity = 2\r\n";
        let mut bytes = vec![0xFF, 0xFE];
        bytes.extend(text.encode_utf16().flat_map(u16::to_le_bytes));
        std::fs::write(&path, bytes).expect("the file written");
        set_controls_value_at(&path, "keyboard_driving", "1").expect("written");
        let after = std::fs::read_to_string(&path).unwrap_or_default();
        let _ = std::fs::remove_dir_all(&dir);
        assert_eq!(
            after,
            "jump = E\r\nkeyboard_driving = 1\r\nsensitivity = 2\r\n"
        );
    }

    /// A missing controls.ini is made with the one line; one that is there
    /// but cannot be read (here a folder by that name) is not written over.
    #[test]
    fn a_controls_ini_that_cannot_be_read_is_not_written_over() {
        let dir = std::env::temp_dir().join(format!("larp-extra-unread-{}", std::process::id()));
        std::fs::create_dir_all(dir.join("folder.ini")).expect("a scratch folder");
        let missing = dir.join("missing.ini");
        set_controls_value_at(&missing, "keyboard_driving", "1").expect("made");
        let made = std::fs::read_to_string(&missing).unwrap_or_default();
        let refused = set_controls_value_at(&dir.join("folder.ini"), "keyboard_driving", "1");
        let still_a_folder = dir.join("folder.ini").is_dir();
        let _ = std::fs::remove_dir_all(&dir);
        assert_eq!(made, "keyboard_driving = 1\r\n");
        assert!(refused.is_err());
        assert!(still_a_folder);
    }

    #[test]
    fn performance_preset_only_uses_known_picture_settings() {
        for &(key, value) in PERFORMANCE_SETTINGS {
            let setting = larp_game::settings::SETTINGS
                .iter()
                .find(|setting| setting.key == key)
                .unwrap();
            assert_eq!(
                setting.page,
                larp_game::settings::Page::Picture,
                "{key} must remain a tested picture setting"
            );
            assert!(super::super::parse(setting, value).is_some(), "{key} must offer {value}");
        }
    }

    #[test]
    fn every_start_option_has_a_default_first_and_distinct_values() {
        for o in STARTS {
            let mut seen: Vec<&str> = Vec::new();
            for (v, _) in o.values {
                assert!(!seen.contains(v), "{}: {v} twice", o.key);
                seen.push(v);
            }
        }
    }

    #[test]
    fn launcher_managed_env_list_matches_only_named_variables() {
        assert!(super::launcher_managed_in(
            Some("LARP_FRAME_GENERATOR;LARP_MFG_UNLOCKER"),
            "LARP_MFG_UNLOCKER"
        ));
        assert!(!super::launcher_managed_in(
            Some("LARP_FRAME_GENERATOR;LARP_MFG_UNLOCKER"),
            "LARP_MFG"
        ));
        assert!(!super::launcher_managed_in(None, "LARP_MFG_UNLOCKER"));
    }
}
