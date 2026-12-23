//! The settings menu's new look: the whole
//! picture in a plum gradient, the tabs along the top, the rows of the tab
//! on the left and what the row picked does on the right. The rows, their
//! values and what changing them does are the menu's (`super::menu`); this
//! file says which tab and section a row is in and how it all looks.
//!
//! Painted on the processor with GDI (Bahnschrift and Verdana) into a
//! picture the size of the output only when something changes, and blended
//! over the game by each pixel's alpha (`larp_gpu::overlay`): the
//! background 20% see-through, the text and the controls solid. The layout
//! is that of a 1920 x 1080 reference, scaled and kept in a 16:9 area in
//! the middle. M switches to the classic panel; if the picture cannot be
//! painted the classic panel is shown instead.

use std::collections::HashMap;
use std::ffi::c_void;
use std::sync::Arc;

use larp_game::settings::{Page, When};

use crate::modules::gameinput::mnk;

use super::State;
use super::menu::{self, BACK, CONFIRM, DOWN, LEFT, NEXT_PAGE, PREV_PAGE, RESET, RESET_ALL, RIGHT, UP};

/// Where the cursor is in the new look.
#[derive(Default)]
pub(super) struct Place {
    tab: usize,
    /// Per tab: the row picked (an index into the tab's rows).
    row: Vec<usize>,
    /// Per tab: persistent scroll offset in design pixels (so mouse wheel,
    /// scrollbar drags, and clicking items never lose scroll position).
    scroll: Vec<f32>,
    /// Asking whether to reset the tab's options to their defaults.
    ask_reset: bool,
    /// Choosing a value of the row from its list (Enter opened it): the
    /// value the cursor is on.
    pub(super) choosing: Option<usize>,
    /// The last input came from a pad: its buttons are shown at the foot.
    pub(super) pad: bool,
    /// What the mouse pointer is hovering over in SettingsView.
    pub(super) hover: Option<larp_overlay::settings::Target>,
    /// Whether the left mouse button was down on the previous poll.
    mouse_down: bool,
    /// Active slider drag locked to the SettingsView row index.
    drag_slider: Option<usize>,
    /// Active scrollbar drag.
    drag_scrollbar: bool,
}

/// A row of a tab: an option (an index into the state's) or the menu's style.
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub(super) enum Item {
    Opt(usize),
    Style,
    OverlayStyle,
    Console,
    See,
    /// The size of the new look's text.
    Text,
    /// NVIDIA's shader heap.
    Heap,
    /// One of `super::extra::STARTS`.
    Start(usize),
    /// Writes every F10 setting to a shareable `.ini` (`super::share`).
    Export,
    /// Reads such a file, chosen in a dialog, and applies it.
    Import,
    /// Starts the game again (two presses).
    Restart,
    /// Keyboard driving (takes effect after a restart).
    KeyboardDriving,
    /// DLSS Ray Reconstruction toggle (backed by `upscaler = dlss-rr`).
    RayReconstruction(usize),
    /// Live MnK setting stored in `bindings.ini`.
    Mnk(MnkId),
    /// Live key binding from `mnk::CONTROLS[idx]`.
    Bind(usize),
    /// Resets all `bindings.ini` settings and key bindings to defaults.
    ResetBindings,
}

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub(super) enum MnkId {
    AimSensitivity,
    StickSensitivity,
    WheelWeaponSwitch,
    SprintMode,
    NativeActions,
    AutoPadLayout,
    AircraftBumperYaw,
    AircraftTenkeyless,
}

const AIM_SENS_STEPS: &[f32] = &[
    0.0004, 0.0006, 0.0008, 0.0010, 0.0012, 0.0015, 0.0018, 0.0022, 0.0026, 0.0030, 0.0040, 0.0050, 0.0060,
];
const STICK_SENS_STEPS: &[f32] = &[0.045, 0.075, 0.100, 0.135, 0.175, 0.220, 0.280, 0.350];

fn nearest_step(steps: &[f32], value: f32) -> usize {
    steps
        .iter()
        .enumerate()
        .min_by(|(_, a), (_, b)| (*a - value).abs().total_cmp(&(*b - value).abs()))
        .map_or(0, |(i, _)| i)
}

fn mnk_count(id: MnkId) -> usize {
    match id {
        MnkId::AimSensitivity => AIM_SENS_STEPS.len(),
        MnkId::StickSensitivity => STICK_SENS_STEPS.len(),
        MnkId::SprintMode => 4,
        MnkId::WheelWeaponSwitch
        | MnkId::NativeActions
        | MnkId::AutoPadLayout
        | MnkId::AircraftBumperYaw
        | MnkId::AircraftTenkeyless => 2,
    }
}

fn mnk_index(id: MnkId) -> usize {
    match id {
        MnkId::AimSensitivity => nearest_step(AIM_SENS_STEPS, mnk::aim_sensitivity()),
        MnkId::StickSensitivity => nearest_step(STICK_SENS_STEPS, mnk::stick_sensitivity()),
        MnkId::WheelWeaponSwitch => usize::from(mnk::wheel_weapon_switch_enabled()),
        MnkId::SprintMode => mnk::sprint_mode() as usize,
        MnkId::NativeActions => usize::from(mnk::native_actions_enabled()),
        MnkId::AutoPadLayout => usize::from(mnk::auto_pad_layout_enabled()),
        MnkId::AircraftBumperYaw => usize::from(mnk::aircraft_bumper_yaw_enabled()),
        MnkId::AircraftTenkeyless => usize::from(mnk::aircraft_tenkeyless_enabled()),
    }
}

fn mnk_default_index(id: MnkId) -> usize {
    match id {
        MnkId::AimSensitivity => nearest_step(AIM_SENS_STEPS, 0.0015),
        MnkId::StickSensitivity => nearest_step(STICK_SENS_STEPS, 0.135),
        MnkId::WheelWeaponSwitch | MnkId::NativeActions | MnkId::AutoPadLayout => 1,
        MnkId::SprintMode => mnk::SprintMode::default() as usize,
        MnkId::AircraftBumperYaw | MnkId::AircraftTenkeyless => 0,
    }
}

fn mnk_apply(s: &mut State, id: MnkId, to: usize) {
    let res = match id {
        MnkId::AimSensitivity => mnk::set_aim_sensitivity(AIM_SENS_STEPS[to.min(AIM_SENS_STEPS.len() - 1)]),
        MnkId::StickSensitivity => mnk::set_stick_sensitivity(STICK_SENS_STEPS[to.min(STICK_SENS_STEPS.len() - 1)]),
        MnkId::WheelWeaponSwitch => mnk::set_wheel_weapon_switch_enabled(to != 0),
        MnkId::SprintMode => mnk::set_sprint_mode(mnk::SprintMode::ALL[to.min(mnk::SprintMode::ALL.len() - 1)]),
        MnkId::NativeActions => mnk::set_native_actions_enabled(to != 0),
        MnkId::AutoPadLayout => mnk::set_auto_pad_layout(to != 0),
        MnkId::AircraftBumperYaw => mnk::set_aircraft_bumper_yaw_enabled(to != 0),
        MnkId::AircraftTenkeyless => mnk::set_aircraft_tenkeyless_enabled(to != 0),
    };
    if let Err(e) = res {
        s.menu.note = Some(e);
    }
}

fn mnk_words(id: MnkId) -> (&'static str, &'static str) {
    match id {
        MnkId::AimSensitivity => (t("controls.aim_sensitivity.label"), t("controls.aim_sensitivity.about")),
        MnkId::StickSensitivity => (t("controls.stick_sensitivity.label"), t("controls.stick_sensitivity.about")),
        MnkId::WheelWeaponSwitch => (t("controls.wheel_switch.label"), t("controls.wheel_switch.about")),
        MnkId::SprintMode => (t("controls.sprint_mode.label"), t("controls.sprint_mode.about")),
        MnkId::NativeActions => (t("controls.native_actions.label"), t("controls.native_actions.about")),
        MnkId::AutoPadLayout => (t("controls.auto_pad_layout.label"), t("controls.auto_pad_layout.about")),
        MnkId::AircraftBumperYaw => (t("controls.aircraft_bumper_yaw.label"), t("controls.aircraft_bumper_yaw.about")),
        MnkId::AircraftTenkeyless => (t("controls.aircraft_tenkeyless.label"), t("controls.aircraft_tenkeyless.about")),
    }
}

fn mnk_choices(id: MnkId) -> Vec<String> {
    match id {
        MnkId::AimSensitivity => AIM_SENS_STEPS.iter().map(|v| format!("{v:.4}")).collect(),
        MnkId::StickSensitivity => STICK_SENS_STEPS.iter().map(|v| format!("{v:.3}")).collect(),
        MnkId::SprintMode => vec![
            t("controls.sprint_mode.tap").to_owned(),
            t("controls.sprint_mode.hold_a").to_owned(),
            t("controls.sprint_mode.click").to_owned(),
            t("controls.sprint_mode.hold").to_owned(),
        ],
        MnkId::WheelWeaponSwitch
        | MnkId::NativeActions
        | MnkId::AutoPadLayout
        | MnkId::AircraftBumperYaw
        | MnkId::AircraftTenkeyless => vec![t("menu.choice.off").to_owned(), t("menu.choice.on").to_owned()],
    }
}

fn bind_words(meta: &mnk::ControlMeta) -> (String, String) {
    let key = meta.key.to_ascii_lowercase();
    let label_key = format!("controls.bind.{key}.label");
    let about_key = format!("controls.bind.{key}.about");
    let label = larp_core::i18n::text(&label_key);
    let about = larp_core::i18n::text(&about_key);
    let l = if label == label_key { meta.label.to_owned() } else { label.to_owned() };
    let a = if about == about_key { meta.about.to_owned() } else { about.to_owned() };
    (l, a)
}

struct Section {
    title: &'static str,
    items: Vec<Item>,
}

struct Tab {
    name: &'static str,
    sections: Vec<Section>,
}

/// The tested options' places across the settings tabs.
const LAYOUT: &[(&str, &[(&str, &[&str])])] = &[
    (
        "Display",
        &[
            ("Screen", &["+display_mode", "resolution", "+monitor", "frame_rate", "+vsync", "+no_tearing", "hud_placement", "hud_scale"]),
            ("Brightness and HDR", &["gamma", "exposure", "color_filter", "hdr", "+hdr_auto", "hdr_paper_white", "hdr_game_nits", "hdr_peak_nits", "+hdr_tonemap", "+hdr_max_nits"]),
            ("Camera", &["first_person"]),
        ],
    ),
    (
        "Graphics",
        &[
            ("Image quality", &["upscaler", "upscaler_mode", "ray_reconstruction", "rr_preset", "upscaler_sharpener", "upscaler_sharpening", "texture_bias", "+dlss_preset"]),
            ("Smoothness and response", &["frame_generation", "frame_generator", "+mfg_unlocker", "reflex", "frame_pacing"]),
            ("Frame Warp (Experimental)", &["frame_warp", "frame_warp_with_fg", "frame_warp_reach"]),
            ("Shadows", &["+tiled_shadows", "+hair_tile_shadows"]),
            ("Detail", &["texture_detail", "+aniso_16", "lod_scale", "imposter_quality", "reflection_quality", "crowd_density", "traffic_density"]),
            ("Effects", &["motion_blur", "+depth_of_field", "vignette", "aim_vignette", "+dark_edges", "+heat_haze"]),
            ("Ray tracing", &["+rt_experimental", "+rt_ultra"]),
            ("Experimental", &["neural_rendering", "neural_rendering_scale", "neural_rendering_passes", "neural_rendering_style", "neural_rendering_strength", "neural_rendering_detail", "neural_rendering_local_tone", "neural_rendering_skin_detail", "neural_rendering_auto_mask", "neural_rendering_preset"]),
        ],
    ),
    (
        "Controls",
        &[
            ("Mouse", &["*mnk_aim_sens", "*mnk_stick_sens", "+sensitivity", "+invert_y", "+wheel_invert", "*mnk_wheel_switch"]),
            ("Keyboard", &["*keyboard_driving", "*mnk_sprint_mode", "*mnk_native_actions", "*mnk_auto_pad_layout", "+mixed_input", "+prompts", "+adaptive_keys", "+ds_triggers"]),
            ("Magnetic keyboard", &["+magnetic_enabled", "+magnetic_steer", "+magnetic_deadzone", "+magnetic_gas_curve", "+magnetic_brake_curve", "+magnetic_steer_curve"]),
            ("Controller", &["+controls"]),
            ("Driving", &["+vehicle_auto_center"]),
            ("Aircraft", &["*mnk_aircraft_bumper_yaw", "*mnk_aircraft_tenkeyless"]),
        ],
    ),
    (
        "Key bindings",
        &[
            ("On foot", &["@MoveUp", "@MoveDown", "@MoveLeft", "@MoveRight", "@A", "@X", "@LS", "@RS", "@Dive", "@Sprint"]),
            ("Combat", &["@RT", "@LT", "@B", "@LB", "@RB", "@QuickThrow", "@SwitchShoulder", "@Focus"]),
            ("Vehicles", &["@Y", "@Handbrake", "@Horn", "@Headlights", "@VehicleAim"]),
            ("Aircraft", &["@AircraftYawLeft", "@AircraftYawRight", "@AircraftPitchForward", "@AircraftPitchBack", "@AircraftGear", "@AircraftRollLeft", "@AircraftRollRight", "@AircraftFire"]),
            ("Phone and menus", &["@DpadRight", "@DpadUp", "@View", "@Menu", "@DpadDown", "@DpadLeft"]),
            ("Minigames", &["@RightStickMouse", "@LookUp", "@LookDown", "@LookLeft", "@LookRight"]),
            ("Defaults", &["*mnk_reset_defaults"]),
        ],
    ),
    (
        "Advanced",
        &[
            ("Rendering", &["scaling_mode", "taa", "motion_blur_limit", "motion_blur_scale", "sync_interval"]),
            ("Shadows and ray tracing", &["directional_shadow_quality", "local_shadow_quality", "rt_directional_shadows", "rt_local_shadows", "rt_lod_light_shadows", "rt_dynamic_shadows", "bvh_quality", "directional_screen_space_shadow_quality", "world_height_shadow_quality", "shadow_alpha_shadow_quality", "shadow_alpha_tinted_shadows", "shadow_grass_shadows", "shadow_long_shadows", "shadow_particle_shadows", "shadow_soft_shadows"]),
            ("Lighting and fog", &["global_illumination_quality", "volumetrics_quality", "lighting_quality", "volumetrics_lighting_quality", "volumetrics_raymarch_resolution_unclamped", "alpha_transmission", "subsurface_scatter_quality", "lens_flares_screen_res_div_exponent", "timecycle_quality"]),
            ("Water and reflections", &["water_quality", "reflection_quality", "mirror_quality", "water_lighting_quality", "water_reflection_res_x", "water_reflection_res_y", "water_reflection_ssr", "water_simulation_quality", "water_surface_wave_sim_quality", "water_tessellation_quality", "ssro_sample_count"]),
            ("Textures and distance", &["grass_lod", "lod_scale", "tex_lod_scale_global", "tex_lod_scale_mat_high", "tex_lod_scale_mat_med", "tex_lod_scale_mat_low", "tex_lod_scale_buildings", "tex_lod_scale_objects", "tex_lod_scale_hd", "tex_lod_scale_orphan_hd", "tex_lod_scale_lod", "tex_lod_scale_slod1", "tex_lod_scale_slod2", "tex_lod_scale_slod3", "tex_lod_scale_slod4", "texture_quality", "texture_streaming_quality", "max_tex_upgrades_per_frame", "manual_mip_bias", "decoration_resolution_shift", "small_cull_threshold", "imposter_quality", "sharpen_intensity"]),
            ("World, vehicles and people", &["particle_quality", "tree_quality", "vehicle_hd_count", "vehicle_lod_bias", "vehicle_max_texture_quality", "damage_models_enabled", "ped_max_texture_quality", "ped_prop_max_texture_quality", "weapon_max_texture_quality", "hair_gpu_memory_budget", "hair_simulation_quality", "fur_display_quality", "tree_tessellation_enabled", "tessellation", "pom_quality", "decal_quality", "deepsurface_quality", "map_msaa", "vrs_enabled", "async_compute_enabled", "transfer_queues_enabled", "desired_fps", "graphics_quality_preset"]),
        ],
    ),
    (
        "look.tab.interface",
        &[
            ("look.section.language", &["language"]),
            ("look.section.menu", &["*export", "*import", "*restart"]),
            ("look.section.panels", &["+panel_shown", "+perf_overlay", "+hide_pipeline_banner", "+panel_scale", "+menu_scale", "+menu_opacity", "+panel_opacity", "+panel_offset_x", "+panel_offset_y"]),
            ("Memory", &["+stream_budget", "+card_budget", "vram_limit", "*heap", "nvapi_cvv"]),
        ],
    ),
];

/// The untested options' tabs, by their keys.
const UNTESTED_TABS: [&str; 4] = ["look.tab.quality", "look.tab.shadows", "look.tab.textures", "look.tab.water"];

pub(super) fn layout_tab(key: &str) -> Option<&'static str> {
    LAYOUT.iter().find(|(_, sections)| sections.iter().any(|(_, keys)| keys.contains(&key))).map(|(name, _)| *name)
}

pub(super) fn untested_tab_name(key: &str) -> &'static str {
    UNTESTED_TABS[untested_tab(key)]
}

pub(super) const OTHER_TAB: &str = LAYOUT[0].0;

fn untested_tab(key: &str) -> usize {
    if key.contains("shadow") || key.starts_with("rt_") {
        1
    } else if key.starts_with("water") || key.starts_with("volumetrics") {
        3
    } else if key.starts_with("tex_")
        || key.contains("lod")
        || key.contains("texture")
        || key.contains("mip")
        || key.contains("cull")
        || key.contains("decoration")
    {
        2
    } else {
        0
    }
}

/// The tabs with the options there are, every option in one of them.
fn tabs(s: &State) -> Vec<Tab> {
    let find = |key: &str| s.opts.iter().position(|o| o.def.key == key);
    let mut placed = vec![false; s.opts.len()];
    let mut tabs: Vec<Tab> = LAYOUT
        .iter()
        .map(|(name, sections)| Tab {
            name,
            sections: sections
                .iter()
                .map(|(title, keys)| Section {
                    title,
                    items: keys
                        .iter()
                        .filter_map(|&k| {
                            if k == "*style" {
                                return Some(Item::Style);
                            }
                            if k == "*overlay_style" {
                                return Some(Item::OverlayStyle);
                            }
                            if k == "*see" {
                                return Some(Item::See);
                            }
                            if k == "*text" {
                                return Some(Item::Text);
                            }
                            if k == "*heap" {
                                return Some(Item::Heap);
                            }
                            if k == "*restart" {
                                return Some(Item::Restart);
                            }
                            if k == "*export" {
                                return Some(Item::Export);
                            }
                            if k == "*import" {
                                return Some(Item::Import);
                            }
                            if k == "*keyboard_driving" {
                                return Some(Item::KeyboardDriving);
                            }
                            if k == "*mnk_aim_sens" {
                                return Some(Item::Mnk(MnkId::AimSensitivity));
                            }
                            if k == "*mnk_stick_sens" {
                                return Some(Item::Mnk(MnkId::StickSensitivity));
                            }
                            if k == "*mnk_wheel_switch" {
                                return Some(Item::Mnk(MnkId::WheelWeaponSwitch));
                            }
                            if k == "*mnk_sprint_mode" {
                                return Some(Item::Mnk(MnkId::SprintMode));
                            }
                            if k == "*mnk_native_actions" {
                                return Some(Item::Mnk(MnkId::NativeActions));
                            }
                            if k == "*mnk_auto_pad_layout" {
                                return Some(Item::Mnk(MnkId::AutoPadLayout));
                            }
                            if k == "*mnk_aircraft_bumper_yaw" {
                                return Some(Item::Mnk(MnkId::AircraftBumperYaw));
                            }
                            if k == "*mnk_aircraft_tenkeyless" {
                                return Some(Item::Mnk(MnkId::AircraftTenkeyless));
                            }
                            if k == "*mnk_reset_defaults" {
                                return Some(Item::ResetBindings);
                            }
                            if let Some(bind_key) = k.strip_prefix('@') {
                                return mnk::CONTROLS
                                    .iter()
                                    .position(|c| c.key == bind_key)
                                    .map(Item::Bind);
                            }
                            if let Some(key) = k.strip_prefix('+') {
                                return super::extra::start(key).map(Item::Start);
                            }
                            if k == "*console" {
                                return Some(Item::Console);
                            }
                            if k == "ray_reconstruction" {
                                return find("upscaler")
                                    .filter(|&o| s.opts[o].def.page == Page::Picture)
                                    .map(Item::RayReconstruction);
                            }
                            let o = find(k).filter(|&o| s.opts[o].def.page == Page::Picture || matches!(k, "lod_scale" | "imposter_quality" | "reflection_quality"))?;
                            placed[o] = true;
                            Some(Item::Opt(o))
                        })
                        .collect(),
                })
                .collect(),
        })
        .collect();
    let mut untested: Vec<Vec<Item>> = vec![Vec::new(); UNTESTED_TABS.len()];
    for (o, opt) in s.opts.iter().enumerate() {
        if opt.def.page == Page::Untested && !placed[o] {
            untested[untested_tab(opt.def.key)].push(Item::Opt(o));
        }
    }
    for (name, items) in UNTESTED_TABS.iter().zip(untested) {
        if !items.is_empty() {
            if let Some(adv) = tabs.iter_mut().find(|t| t.name == "look.tab.advanced") {
                adv.sections.push(Section { title: name, items });
            }
        }
    }
    for t in &mut tabs {
        t.sections.retain(|s| !s.items.is_empty());
    }
    tabs.retain(|t| !t.sections.is_empty());
    tabs
}

fn rows(tab: &Tab) -> Vec<Item> {
    tab.sections.iter().flat_map(|s| s.items.iter().copied()).collect()
}

fn t(key: &str) -> &str {
    larp_core::i18n::text(key)
}

fn tr_label(key: &str) -> &str {
    let ru = larp_core::i18n::language().starts_with("ru");
    match key {
        "Display" => t("look.tab.display"),
        "Graphics" if ru => "Графика",
        "Controls" => t("look.tab.controls"),
        "Key bindings" => t("look.tab.key_bindings"),
        "Advanced" if ru => "Дополнительно",
        "Memory" => t("look.tab.memory"),
        "Screen" if ru => "Экран",
        "Brightness and HDR" if ru => "Яркость и HDR",
        "Camera" => t("look.section.camera"),
        "Image quality" => t("look.section.image"),
        "Smoothness and response" if ru => "Плавность и отклик",
        "Frame Warp (Experimental)" => t("look.section.frame_warp_exp"),
        "Detail" => t("look.section.detail"),
        "Effects" if ru => "Эффекты",
        "Ray tracing" if ru => "Трассировка лучей",
        "Experimental" if ru => "Экспериментально",
        "Mouse" => t("look.section.mouse"),
        "Keyboard" if ru => "Клавиатура",
        "Magnetic keyboard" if ru => "Магнитная клавиатура",
        "Controller" => t("look.section.pad"),
        "Driving" => t("look.section.vehicle"),
        "Aircraft" => t("look.section.aircraft"),
        "On foot" => t("look.section.on_foot"),
        "Combat" => t("look.section.combat"),
        "Vehicles" => t("look.section.vehicles"),
        "Phone and menus" => t("look.section.phone_menus"),
        "Minigames" => t("look.section.minigames"),
        "Defaults" => t("look.section.defaults"),
        "Rendering" if ru => "Рендеринг",
        "Shadows and ray tracing" if ru => "Тени и трассировка лучей",
        "Lighting and fog" if ru => "Освещение и туман",
        "Water and reflections" if ru => "Вода и отражения",
        "Textures and distance" if ru => "Текстуры и дальность",
        "World, vehicles and people" if ru => "Мир, транспорт и люди",
        _ => t(key),
    }
}

/// The new look's share of a press: `act`, the actions pressed or repeating.
/// How many values a row has and the index of the one it has, in the order
/// the help lists them; none for a row whose value is not chosen here.
fn default_choice_idx(opt: &super::Opt) -> Option<usize> {
    if opt.def.key == "resolution" {
        return None;
    }
    if let Some(ours) = opt.def.target.layer_default() {
        if let Some(idx) = opt.def.choices.iter().position(|c| c.text.eq_ignore_ascii_case(ours)) {
            return Some(idx);
        }
    }
    if let Some(title) = opt.title {
        if let Some(idx) = opt.def.choices.iter().position(|c| c.value == title) {
            return Some(idx);
        }
    }
    let layer = opt.def.target.layer_default().is_some();
    let short = larp_core::i18n::text(if layer { "menu.value.default" } else { "menu.value.title" });
    let shown = opt.display_text(None);
    if let Some(detail) = shown.strip_prefix(short).map(str::trim).and_then(|d| d.strip_prefix('(')).and_then(|d| d.strip_suffix(')')) {
        let count = opt_choice_count(opt);
        for i in 0..count {
            let ct = opt.display_text(Some(i));
            if ct.eq_ignore_ascii_case(detail) || detail.to_ascii_lowercase().starts_with(&ct.to_ascii_lowercase()) {
                return Some(i);
            }
        }
    }
    None
}

fn rr_on(opt: &super::Opt) -> bool {
    opt.wanted
        .or(opt.running)
        .is_some_and(|i| opt.def.choices.get(i).is_some_and(|c| c.text == "dlss-rr"))
}

fn opt_choice_count(opt: &super::Opt) -> usize {
    if opt.def.key == "upscaler" {
        opt.def.choices.iter().filter(|c| c.text != "dlss-rr").count()
    } else {
        opt.def.choices.len()
    }
}

fn opt_display_idx(opt: &super::Opt, idx: Option<usize>) -> Option<usize> {
    if opt.def.key == "upscaler"
        && idx.is_some_and(|i| opt.def.choices.get(i).is_some_and(|c| c.text == "dlss-rr"))
    {
        return opt.def.choices.iter().position(|c| c.text == "dlss");
    }
    idx
}

fn set_ray_reconstruction(s: &mut State, o: usize, on: bool) {
    if s.opts[o].env.is_some() {
        return;
    }
    if on {
        if let Some(rr) = s.opts[o].def.choices.iter().position(|c| c.text == "dlss-rr") {
            menu::change(s, o, Some(rr));
        }
    } else if rr_on(&s.opts[o]) {
        let dlss = s.opts[o].def.choices.iter().position(|c| c.text == "dlss");
        menu::change(s, o, dlss);
    }
}

fn values_of(s: &State, item: &Item) -> Option<(usize, usize)> {
    match *item {
        Item::Opt(o) if s.opts[o].env.is_none() => {
            let opt = &s.opts[o];
            let len = opt_choice_count(opt);
            let shown = opt_display_idx(opt, opt.wanted);
            if let Some(def_i) = default_choice_idx(opt) {
                Some((len, shown.unwrap_or(def_i)))
            } else {
                Some((len + 1, menu::index(shown)))
            }
        }
        Item::RayReconstruction(o) if s.opts[o].env.is_none() => {
            Some((2, usize::from(rr_on(&s.opts[o]))))
        }
        Item::Style => Some((2, usize::from(menu::classic(s)))),
        Item::OverlayStyle => Some((2, usize::from(super::overlay_style_classic(s)))),
        Item::Text => Some((TEXTS.len(), TEXTS.iter().position(|t| t.0 == text_size(s).0).unwrap_or(0))),
        Item::Heap => {
            let now = super::extra::asked().or(super::extra::heap().flatten());
            Some((super::extra::HEAPS.len(), super::extra::HEAPS.iter().position(|&mb| Some(mb) == now).unwrap_or(0)))
        }
        Item::Start(i) if !super::extra::fixed(i) => Some((super::extra::STARTS[i].values.len(), super::extra::current(s, i))),
        Item::See => Some((menu::SEES.len(), menu::SEES.iter().position(|&v| v == menu::see(s)).unwrap_or(0))),
        Item::Console if !menu::console_fixed() => Some((2, usize::from(menu::series_s(s)))),
        Item::KeyboardDriving => Some((2, usize::from(mnk::keyboard_driving_setting()))),
        Item::Mnk(id) => Some((mnk_count(id), mnk_index(id))),
        _ => None,
    }
}

/// The row given its value `to`, an index as [`values_of`] counts.
fn set_to(s: &mut State, item: Item, to: usize) {
    match item {
        Item::Opt(o) => {
            if let Some(def_i) = default_choice_idx(&s.opts[o]) {
                let pick = if to == def_i { None } else { Some(to) };
                if s.opts[o].wanted != pick {
                    menu::change(s, o, pick);
                }
            } else if menu::index(s.opts[o].wanted) != to {
                menu::change(s, o, menu::pick(to));
            }
        }
        Item::Style => {
            if (to == 1) != menu::classic(s) {
                menu::switch_style(s);
            }
        }
        Item::OverlayStyle => super::set_overlay_style(s, to == 1, super::overlay_style_classic(s)),
        Item::Text => menu::set_value(s, "text", (to != 0).then_some(TEXTS[to].0)),
        Item::Heap => {
            let mb = super::extra::HEAPS[to];
            let now = super::extra::asked().or(super::extra::heap().flatten());
            if Some(mb) != now && !super::extra::set_heap(mb) {
                s.menu.note = Some(t("look.heap.refused").to_owned());
            }
        }
        Item::Start(i) => {
            if super::extra::current(s, i) != to {
                super::extra::set(s, i, to);
            }
        }
        Item::See => menu::set_see(s, menu::SEES[to]),
        Item::Console => {
            if (to == 1) != menu::series_s(s) {
                menu::switch_console(s);
            }
        }
        Item::KeyboardDriving => menu::set_keyboard_driving(s, to != 0),
        Item::Mnk(id) => mnk_apply(s, id, to),
        Item::RayReconstruction(o) => set_ray_reconstruction(s, o, to != 0),
        Item::Restart | Item::Export | Item::Import | Item::Bind(_) | Item::ResetBindings => {}
    }
}

/// The new look's share of a press: `act`, the actions pressed or repeating.
pub(super) fn act_on(s: &mut State, act: u32) {
    let tabs = tabs(s);
    let n = tabs.len();
    s.menu.look.row.resize(n, 0);
    s.menu.look.tab = s.menu.look.tab.min(n - 1);
    let tab = s.menu.look.tab;
    let list = rows(&tabs[tab]);
    let at = s.menu.look.row[tab].min(list.len().saturating_sub(1));
    let armed = s.menu.note.as_deref() == Some(t("look.restart.again"));
    s.menu.note = None;
    // Reset the tab? Yes or no, nothing else.
    if s.menu.look.ask_reset {
        if act & CONFIRM != 0 {
            for item in &list {
                if let Item::Opt(o) = *item
                    && s.opts[o].env.is_none()
                {
                    menu::change(s, o, None);
                }
            }
            s.menu.look.ask_reset = false;
        } else if act & BACK != 0 {
            s.menu.look.ask_reset = false;
        }
        return;
    }
    // Choosing from the row's list: up and down move, Enter takes, back leaves.
    if let Some(k) = s.menu.look.choosing {
        let Some((n, _)) = list.get(at).and_then(|i| values_of(s, i)) else {
            s.menu.look.choosing = None;
            return;
        };
        if act & UP != 0 {
            s.menu.look.choosing = Some((k + n - 1) % n);
        } else if act & DOWN != 0 {
            s.menu.look.choosing = Some((k + 1) % n);
        } else if act & CONFIRM != 0 {
            s.menu.look.choosing = None;
            set_to(s, list[at], k);
        } else if act & BACK != 0 {
            s.menu.look.choosing = None;
        }
        return;
    }
    if act & UP != 0 {
        s.menu.look.row[tab] = (at + list.len() - 1) % list.len();
        s.menu.look.scroll.resize(n, 0.0);
        let sv = build_settings_view(&view(s));
        s.menu.look.scroll[tab] = sv.scroll_to(sv.selected);
    } else if act & DOWN != 0 {
        s.menu.look.row[tab] = (at + 1) % list.len();
        s.menu.look.scroll.resize(n, 0.0);
        let sv = build_settings_view(&view(s));
        s.menu.look.scroll[tab] = sv.scroll_to(sv.selected);
    } else if act & PREV_PAGE != 0 {
        s.menu.look.tab = (tab + n - 1) % n;
    } else if act & NEXT_PAGE != 0 {
        s.menu.look.tab = (tab + 1) % n;
    } else if act & RESET_ALL != 0 {
        s.menu.look.ask_reset = true;
    } else if act & (LEFT | RIGHT | CONFIRM | RESET) != 0 {
        if act & CONFIRM != 0
            && (act & (LEFT | RIGHT | RESET)) == 0
            && let Some(item) = list.get(at)
            && matches!(
                view(s).lines.into_iter().filter(|l| matches!(l, Line::Row { .. })).nth(at),
                Some(Line::Row { control: Control::Choice, .. })
            )
            && let Some((n, cur)) = values_of(s, item)
            && n > 1
        {
            s.menu.look.choosing = Some(cur);
            return;
        }
        let back = act & LEFT != 0;
        match list.get(at) {
            Some(Item::Export) => {
                if act & CONFIRM != 0 {
                    s.menu.note = Some(super::share::export(s));
                }
            }
            Some(Item::Import) => {
                if act & CONFIRM != 0 {
                    s.menu.note = Some(super::share::start_import(s));
                }
            }
            Some(Item::Restart) => {
                if act & CONFIRM != 0 {
                    if !armed {
                        s.menu.note = Some(t("look.restart.again").to_owned());
                    } else if !super::extra::restart() {
                        s.menu.note = Some(t("look.restart.failed").to_owned());
                    }
                }
            }
            Some(Item::Style) => {
                if act & RESET == 0 || menu::classic(s) {
                    menu::switch_style(s);
                }
            }
            Some(Item::OverlayStyle) => {
                let classic = act & (RESET | CONFIRM) == 0 && !super::overlay_style_classic(s);
                super::set_overlay_style(s, classic, act & RESET == 0);
            }
            Some(Item::Text) => {
                let now = TEXTS.iter().position(|t| t.0 == text_size(s).0).unwrap_or(0);
                let n = TEXTS.len();
                let to = if act & RESET != 0 { 0 } else if back { (now + n - 1) % n } else { (now + 1) % n };
                menu::set_value(s, "text", (to != 0).then_some(TEXTS[to].0));
            }
            Some(Item::Heap) => {
                if act & RESET == 0 {
                    let now = super::extra::asked().or(super::extra::heap().flatten());
                    let to = match now {
                        Some(1024) if !back => 2048,
                        Some(2048) if back => 1024,
                        Some(mb @ (1024 | 2048)) => mb,
                        _ => if back { 2048 } else { 1024 },
                    };
                    if Some(to) != now && !super::extra::set_heap(to) {
                        s.menu.note = Some(t("look.heap.refused").to_owned());
                    }
                }
            }
            Some(&Item::Start(i)) if super::extra::STARTS[i].key == "graphics_preset" => {
                if act & CONFIRM != 0 {
                    super::extra::toggle_performance_preset(s);
                } else if act & RIGHT != 0 {
                    super::extra::apply_performance_preset(s);
                } else if act & (RESET | LEFT) != 0 {
                    super::extra::restore_performance_preset(s);
                }
            }
            Some(&Item::Start(i)) if super::extra::fixed(i) => {
                s.menu.note = Some(t("look.start.fixed").to_owned());
            }
            Some(&Item::Start(i)) => {
                let n = super::extra::STARTS[i].values.len();
                let now = super::extra::current(s, i);
                let to = if act & RESET != 0 {
                    match super::extra::STARTS[i].key {
                        "panel_scale" | "menu_scale" | "menu_opacity" => super::extra::STARTS[i].values.iter().position(|(v, _)| *v == "100").unwrap_or(0),
                        "panel_opacity" => super::extra::STARTS[i].values.iter().position(|(v, _)| *v == "90").unwrap_or(0),
                        _ => 0,
                    }
                } else if back {
                    (now + n - 1) % n
                } else {
                    (now + 1) % n
                };
                super::extra::set(s, i, to);
                sync_menu_scale_pct(s);
            }
            Some(Item::See) => {
                let now = menu::SEES.iter().position(|&v| v == menu::see(s)).unwrap_or(2);
                let count = menu::SEES.len();
                let to = if act & RESET != 0 {
                    menu::SEE_DEFAULT
                } else {
                    menu::SEES[if back { (now + count - 1) % count } else { (now + 1) % count }]
                };
                menu::set_see(s, to);
            }
            Some(Item::Console) if menu::console_fixed() => {
                s.menu.note = Some(t("look.console.cli").to_owned());
            }
            Some(Item::Console) => {
                if act & RESET == 0 || menu::series_s(s) {
                    menu::switch_console(s);
                }
            }
            Some(Item::KeyboardDriving) => {
                let now = usize::from(mnk::keyboard_driving_setting());
                let to = if act & RESET != 0 { 0 } else { 1 - now };
                if to != now {
                    menu::set_keyboard_driving(s, to != 0);
                }
            }
            Some(&Item::Mnk(id)) => {
                let n = mnk_count(id);
                let now = mnk_index(id);
                let to = if act & RESET != 0 {
                    mnk_default_index(id)
                } else if matches!(id, MnkId::AimSensitivity | MnkId::StickSensitivity) {
                    if back { now.saturating_sub(1) } else { (now + 1).min(n - 1) }
                } else if back {
                    (now + n - 1) % n
                } else {
                    (now + 1) % n
                };
                if to != now {
                    mnk_apply(s, id, to);
                }
            }
            Some(&Item::Bind(idx)) => {
                if act & RESET != 0 {
                    if let Some(meta) = mnk::CONTROLS.get(idx) {
                        match mnk::reset_binding(meta) {
                            Ok(path) => {
                                let (label, _) = bind_words(meta);
                                s.menu.note = Some(format!(
                                    "{label} -> {} ({})",
                                    mnk::format_binding(meta.key),
                                    path.file_name().unwrap_or_default().to_string_lossy()
                                ));
                            }
                            Err(e) => s.menu.note = Some(e),
                        }
                    }
                } else if act & CONFIRM != 0 {
                    menu::start_rebind(s, idx);
                    s.menu.note = Some(t("controls.rebind_hint").to_owned());
                }
            }
            Some(Item::ResetBindings) => {
                if act & CONFIRM != 0 {
                    match mnk::reset_defaults() {
                        Ok(path) => {
                            s.menu.note = Some(format!(
                                "{} ({})",
                                t("controls.reset_done"),
                                path.file_name().unwrap_or_default().to_string_lossy()
                            ));
                        }
                        Err(e) => s.menu.note = Some(e),
                    }
                }
            }
            Some(&Item::RayReconstruction(o)) => match s.opts[o].def.env.filter(|_| s.opts[o].env.is_some()) {
                Some(var) => s.menu.note = Some(larp_core::i18n::format("menu.note.fixed_by_env", &[&var])),
                None => {
                    let now = rr_on(&s.opts[o]);
                    let to = act & RESET == 0 && !now;
                    set_ray_reconstruction(s, o, to);
                }
            },
            Some(&Item::Opt(o)) => match s.opts[o].def.env.filter(|_| s.opts[o].env.is_some()) {
                Some(var) => s.menu.note = Some(larp_core::i18n::format("menu.note.fixed_by_env", &[&var])),
                None if act & RESET != 0 => menu::change(s, o, None),
                None => {
                    let texts: Vec<&str> = s.opts[o].def.choices.iter().map(|c| c.text).collect();
                    if texts == ["off", "on"] {
                        let on = s.opts[o].wanted.or(s.opts[o].running) == Some(1);
                        let next = usize::from(!on);
                        menu::change(s, o, Some(next));
                    } else {
                        let count = opt_choice_count(&s.opts[o]) + 1;
                        let shown = opt_display_idx(&s.opts[o], s.opts[o].wanted);
                        let now = menu::index(shown);
                        let next = if back { (now + count - 1) % count } else { (now + 1) % count };
                        menu::change(s, o, menu::pick(next));
                    }
                }
            },
            None => {}
        }
    } else if act & BACK != 0 {
        menu::close(s);
    }
}

/// A row's control at the right of the list.
#[derive(Clone, Copy, PartialEq, Debug)]
enum Control {
    /// Off or on, as a switch.
    Switch(bool),
    /// A slider with fraction 0.0..=1.0 and value shown next to it.
    Slider(f32),
    /// One of a list: the value, its place ("2 / 5") and both arrows.
    Choice,
}

/// A line of the list as it is laid out.
#[derive(Clone)]
enum Line {
    Heading(String),
    Row { label: String, value: String, values: Vec<String>, control: Control, dim: bool, pending: bool },
}

/// What the picture shows, read from the state under its lock, so that the
/// painting (at the present) needs nothing of it.
#[derive(Clone)]
struct View {
    chinese: bool,
    title: String,
    tabs: Vec<String>,
    tab: usize,
    lines: Vec<Line>,
    picked: usize,
    help_title: String,
    help_text: String,
    options: Vec<(String, bool)>,
    /// The option the cursor is on while a value is chosen from the list.
    pub(super) choosing: Option<usize>,
    notes: Vec<String>,
    foot_note: Option<String>,
    pad: bool,
    ask_reset: bool,
    see: u8,
    /// The text's own scale (letters and button prompts, not the layout).
    text: f32,
    /// What the pointer is hovering over.
    hover: Option<larp_overlay::settings::Target>,
    /// Persistent pixel scroll offset for the active tab.
    scroll: f32,
    words: Words,
}

/// The look's own words in the language shown.
#[derive(Clone)]
struct Words {
    options: String,
    buttons: [(String, char); 5],
    reset_title: String,
    reset_text: String,
    yes: String,
    no: String,
}

fn upper(text: &str, chinese: bool) -> String {
    if chinese { text.to_owned() } else { text.to_uppercase() }
}

/// The sizes of the new look's text: kept value, message key, scale.
const TEXTS: [(&str, &str, f32); 4] =
    [("small", "look.text.small", 1.0), ("medium", "look.text.medium", 1.12), ("large", "look.text.large", 1.25), ("xlarge", "look.text.xlarge", 1.4)];

fn text_size(s: &State) -> (&'static str, &'static str, f32) {
    let kept = menu::value(s, "text");
    TEXTS.iter().copied().find(|t| Some(t.0) == kept.as_deref()).unwrap_or(TEXTS[0])
}

/// The text size kept in the menu's file, by its name (`small` when none).
pub(super) fn text_name(s: &State) -> &'static str {
    text_size(s).0
}

/// The names of the text sizes, the default first.
pub(super) fn text_names() -> Vec<&'static str> {
    TEXTS.iter().map(|t| t.0).collect()
}

fn heap_name(mb: Option<u32>) -> String {
    match mb {
        Some(mb) => format!("{mb} MiB"),
        None => format!("512 MiB ({})", t("look.heap.driver_default")),
    }
}

fn console_name(series_s: bool) -> &'static str {
    if series_s { "Xbox Series S" } else { "Xbox Series X" }
}

fn view(s: &State) -> View {
    let chinese = larp_core::i18n::language().starts_with("zh");
    let tabs = tabs(s);
    let tab = s.menu.look.tab.min(tabs.len() - 1);
    let list = rows(&tabs[tab]);
    let at = s.menu.look.row.get(tab).copied().unwrap_or(0).min(list.len().saturating_sub(1));
    let style_words = [t("look.menu_style.new").to_owned(), t("look.menu_style.classic").to_owned()];
    let console_words = [console_name(false).to_owned(), console_name(true).to_owned()];
    let mut lines = Vec::new();
    let mut picked = 0;
    let mut n = 0;
    let mut pending_any = false;
    for section in &tabs[tab].sections {
        lines.push(Line::Heading(upper(tr_label(section.title), chinese)));
        for item in &section.items {
            if n == at {
                picked = lines.len();
            }
            n += 1;
            lines.push(match *item {
                Item::Style => Line::Row {
                    label: t("look.menu_style.label").to_owned(),
                    value: style_words[usize::from(menu::classic(s))].clone(),
                    values: style_words.to_vec(),
                    control: Control::Choice,
                    dim: false,
                    pending: false,
                },
                Item::OverlayStyle => Line::Row {
                    label: menu::OVERLAY_STYLE_LABEL.to_owned(),
                    value: menu::OVERLAY_STYLE_WORDS[usize::from(super::overlay_style_classic(s))].to_owned(),
                    values: menu::OVERLAY_STYLE_WORDS.iter().map(|w| (*w).to_owned()).collect(),
                    control: Control::Choice,
                    dim: false,
                    pending: false,
                },
                Item::Export => Line::Row {
                    label: t("look.share.export.label").to_owned(),
                    value: t("look.share.export.value").to_owned(),
                    values: vec![t("look.share.export.value").to_owned()],
                    control: Control::Choice,
                    dim: false,
                    pending: false,
                },
                Item::Import => Line::Row {
                    label: t("look.share.import.label").to_owned(),
                    value: t("look.share.import.value").to_owned(),
                    values: vec![t("look.share.import.value").to_owned()],
                    control: Control::Choice,
                    dim: false,
                    pending: false,
                },
                Item::Restart => Line::Row {
                    label: t("look.restart.label").to_owned(),
                    value: t("look.restart.value").to_owned(),
                    values: vec![t("look.restart.value").to_owned()],
                    control: Control::Choice,
                    dim: false,
                    pending: false,
                },
                Item::KeyboardDriving => {
                    let on = mnk::keyboard_driving_setting();
                    let pending = on != crate::vehicle::keyboard_driving();
                    pending_any |= pending;
                    Line::Row {
                        label: t("controls.keyboard_driving.label").to_owned(),
                        value: t(if on { "menu.choice.on" } else { "menu.choice.off" }).to_owned(),
                        values: vec![t("menu.choice.off").to_owned(), t("menu.choice.on").to_owned()],
                        control: Control::Switch(on),
                        dim: false,
                        pending,
                    }
                }
                Item::Mnk(id) => {
                    let (label, _) = mnk_words(id);
                    let choices = mnk_choices(id);
                    let at = mnk_index(id).min(choices.len().saturating_sub(1));
                    let value = choices.get(at).cloned().unwrap_or_default();
                    let control = match id {
                        MnkId::AimSensitivity | MnkId::StickSensitivity => {
                            let frac = if choices.len() > 1 { at as f32 / (choices.len() - 1) as f32 } else { 0.0 };
                            Control::Slider(frac)
                        }
                        MnkId::SprintMode => Control::Choice,
                        MnkId::WheelWeaponSwitch
                        | MnkId::NativeActions
                        | MnkId::AutoPadLayout
                        | MnkId::AircraftBumperYaw
                        | MnkId::AircraftTenkeyless => Control::Switch(at != 0),
                    };
                    Line::Row {
                        label: label.to_owned(),
                        value,
                        values: choices,
                        control,
                        dim: false,
                        pending: false,
                    }
                }
                Item::Bind(idx) => {
                    let meta = &mnk::CONTROLS[idx];
                    let (label, _) = bind_words(meta);
                    let listening = menu::rebind_control_idx(s) == Some(idx);
                    let val = if listening {
                        t("controls.press_key").to_owned()
                    } else {
                        mnk::format_binding(meta.key)
                    };
                    Line::Row {
                        label,
                        value: val.clone(),
                        values: vec![val],
                        control: Control::Choice,
                        dim: false,
                        pending: false,
                    }
                }
                Item::ResetBindings => Line::Row {
                    label: t("controls.reset_defaults.label").to_owned(),
                    value: t("controls.reset_defaults.value").to_owned(),
                    values: vec![t("controls.reset_defaults.value").to_owned()],
                    control: Control::Choice,
                    dim: false,
                    pending: false,
                },
                Item::RayReconstruction(o) => {
                    let opt = &s.opts[o];
                    let on = rr_on(opt);
                    let pending = opt.wanted != opt.running && matches!(opt.when(s.live), When::Start(_));
                    pending_any |= pending;
                    Line::Row {
                        label: "Ray Reconstruction".to_owned(),
                        value: t(if on { "menu.choice.on" } else { "menu.choice.off" }).to_owned(),
                        values: vec![t("menu.choice.off").to_owned(), t("menu.choice.on").to_owned()],
                        control: Control::Switch(on),
                        dim: opt.env.is_some(),
                        pending,
                    }
                }
                Item::Text => Line::Row {
                    label: t("look.text.label").to_owned(),
                    value: t(text_size(s).1).to_owned(),
                    values: TEXTS.iter().map(|x| t(x.1).to_owned()).collect(),
                    control: Control::Choice,
                    dim: false,
                    pending: false,
                },
                Item::Heap => {
                    let read = super::extra::heap();
                    let pending = super::extra::asked().is_some_and(|a| Some(Some(a)) != read);
                    pending_any |= pending;
                    let shown = super::extra::asked().map(Some).or(read);
                    Line::Row {
                        label: t("look.heap.label").to_owned(),
                        value: shown.map_or_else(|| t("look.heap.unknown").to_owned(), heap_name),
                        values: super::extra::HEAPS.iter().map(|&mb| heap_name(Some(mb))).collect(),
                        control: Control::Choice,
                        dim: read.is_none(),
                        pending,
                    }
                }
                Item::Start(i) => {
                    let o = &super::extra::STARTS[i];
                    let at = super::extra::current(s, i);
                    let fixed = super::extra::fixed(i);
                    let values: Vec<String> = o.values.iter().map(|v| super::extra::name(v.1).to_owned()).collect();
                    let off_on = o.values.len() == 2 && o.values.iter().all(|v| v.1.starts_with("menu.choice.o"));
                    let label_key = format!("look.start.{}.label", o.key);
                    let label = larp_core::i18n::lookup(&label_key)
                        .unwrap_or_else(|| match o.key {
                            "depth_of_field" => "Depth of field",
                            "dark_edges" => "Dark screen edges",
                            "heat_haze" => "Heat haze",
                            "mixed_input" => "Mixed input",
                            _ => t(&label_key),
                        })
                        .to_owned();
                    let is_slider = matches!(o.key, "panel_scale" | "menu_scale" | "menu_opacity" | "panel_opacity" | "panel_offset_x" | "panel_offset_y");
                    let control = if off_on {
                        Control::Switch(matches!(o.values[at].0, "1" | "on"))
                    } else if is_slider {
                        let min_v = o.values.iter().filter_map(|v| v.0.parse::<f32>().ok()).fold(f32::MAX, f32::min);
                        let max_v = o.values.iter().filter_map(|v| v.0.parse::<f32>().ok()).fold(f32::MIN, f32::max);
                        let cur_v = o.values[at].0.parse::<f32>().unwrap_or(min_v);
                        let frac = if max_v > min_v { ((cur_v - min_v) / (max_v - min_v)).clamp(0.0, 1.0) } else { 0.0 };
                        Control::Slider(frac)
                    } else {
                        Control::Choice
                    };
                    Line::Row {
                        label,
                        value: values[at].clone(),
                        control,
                        values,
                        dim: fixed,
                        pending: false,
                    }
                }
                Item::See => Line::Row {
                    label: t("look.see.label").to_owned(),
                    value: format!("{} %", menu::see(s)),
                    values: menu::SEES.iter().map(|v| format!("{v} %")).collect(),
                    control: Control::Choice,
                    dim: false,
                    pending: false,
                },
                Item::Console => {
                    let chosen = menu::series_s(s);
                    let running = crate::console::current() == crate::console::Console::SeriesS;
                    let pending = !menu::console_fixed() && chosen != running;
                    pending_any |= pending;
                    Line::Row {
                        label: t("look.console.label").to_owned(),
                        value: console_words[usize::from(chosen)].clone(),
                        values: console_words.to_vec(),
                        control: Control::Choice,
                        dim: menu::console_fixed(),
                        pending,
                    }
                }
                Item::Opt(o) => {
                    let opt = &s.opts[o];
                    let label = menu::setting_label(opt.def).to_owned();
                    match &opt.env {
                        Some((text, _)) => Line::Row {
                            label,
                            value: text.clone(),
                            values: vec![text.clone()],
                            control: Control::Choice,
                            dim: true,
                            pending: false,
                        },
                        None => {
                            let choice_len = opt_choice_count(opt);
                            let values: Vec<String> = std::iter::once(opt.display_text(None))
                                .chain((0..choice_len).map(|i| opt.display_text(Some(i))))
                                .collect();
                            let texts: Vec<&str> = opt.def.choices.iter().map(|c| c.text).collect();
                            let is_slider = matches!(
                                opt.def.key,
                                "upscaler_sharpening" | "hud_scale" | "frame_warp_reach"
                            );
                            let control = if texts == ["off", "on"] {
                                let on = opt.wanted.or(opt.running) == Some(1);
                                Control::Switch(on)
                            } else if is_slider && !opt.def.choices.is_empty() {
                                let idx = opt.wanted.or(opt.running).unwrap_or(0);
                                let frac = if opt.def.choices.len() > 1 {
                                    (idx as f32 / (opt.def.choices.len() - 1) as f32).clamp(0.0, 1.0)
                                } else {
                                    0.0
                                };
                                Control::Slider(frac)
                            } else {
                                Control::Choice
                            };
                            let label = match opt.def.key {
                                "frame_warp" => "Reflex 2 Frame Warp".to_owned(),
                                _ => label,
                            };
                            let pending = opt.wanted != opt.running && matches!(opt.when(s.live), When::Start(_));
                            pending_any |= pending;
                            let values: Vec<String> = values.into_iter().enumerate().map(|(j, v)| with_size(s, opt, j.checked_sub(1), v)).collect();
                            let shown = opt_display_idx(opt, opt.wanted).or_else(|| default_choice_idx(opt));
                            let value = with_size(s, opt, shown, opt.display_text(shown));
                            Line::Row { label, value, values, control, dim: unused(s, opt), pending }
                        }
                    }
                }
            });
        }
    }
    let (help_title, help_text, options, mut notes) = match list.get(at) {
        Some(Item::Style) => (
            t("look.menu_style.label").to_owned(),
            t("look.menu_style.about").to_owned(),
            vec![(style_words[0].clone(), !menu::classic(s)), (style_words[1].clone(), menu::classic(s))],
            Vec::new(),
        ),
        Some(Item::OverlayStyle) => {
            let classic = super::overlay_style_classic(s);
            (
                menu::OVERLAY_STYLE_LABEL.to_owned(),
                menu::OVERLAY_STYLE_ABOUT.to_owned(),
                vec![
                    (menu::OVERLAY_STYLE_WORDS[0].to_owned(), !classic),
                    (menu::OVERLAY_STYLE_WORDS[1].to_owned(), classic),
                ],
                Vec::new(),
            )
        }
        Some(Item::Export) => (
            t("look.share.export.label").to_owned(),
            larp_core::i18n::format("look.share.export.about", &[&super::share::FILE_NAME]),
            Vec::new(),
            vec![t("look.share.effect").to_owned()],
        ),
        Some(Item::Import) => (
            t("look.share.import.label").to_owned(),
            t("look.share.import.about").to_owned(),
            Vec::new(),
            vec![t("look.share.effect").to_owned()],
        ),
        Some(Item::Restart) => (
            t("look.restart.label").to_owned(),
            t("look.restart.about").to_owned(),
            Vec::new(),
            Vec::new(),
        ),
        Some(Item::KeyboardDriving) => (
            t("controls.keyboard_driving.label").to_owned(),
            t("controls.about.keyboard_driving").to_owned(),
            vec![
                (t("menu.choice.off").to_owned(), !mnk::keyboard_driving_setting()),
                (t("menu.choice.on").to_owned(), mnk::keyboard_driving_setting()),
            ],
            Vec::new(),
        ),
        Some(&Item::Mnk(id)) => {
            let (label, about) = mnk_words(id);
            let choices = mnk_choices(id);
            let at = mnk_index(id);
            let def = mnk_default_index(id);
            let opts = if matches!(id, MnkId::AimSensitivity | MnkId::StickSensitivity) {
                Vec::new()
            } else {
                choices
                    .into_iter()
                    .enumerate()
                    .map(|(i, mut text)| {
                        if i == def {
                            text.push_str("\x00default");
                        }
                        (text, i == at)
                    })
                    .collect()
            };
            (label.to_owned(), about.to_owned(), opts, Vec::new())
        }
        Some(&Item::Bind(idx)) => {
            let meta = &mnk::CONTROLS[idx];
            let (label, about) = bind_words(meta);
            let notes = vec![
                format!("{}\t{}", t("controls.bind_default"), meta.default_text),
                format!("\t{}", t("controls.rebind_hint")),
            ];
            (label, about, Vec::new(), notes)
        }
        Some(Item::ResetBindings) => (
            t("controls.reset_defaults.label").to_owned(),
            t("controls.reset_defaults.about").to_owned(),
            Vec::new(),
            Vec::new(),
        ),
        Some(&Item::RayReconstruction(o)) => {
            let on = rr_on(&s.opts[o]);
            (
                "Ray Reconstruction".to_owned(),
                "Заменяет стандартные шумоподавители трассировки лучей нейросетью DLSS (требует DLSS).".to_owned(),
                vec![
                    (t("menu.choice.off").to_owned(), !on),
                    (t("menu.choice.on").to_owned(), on),
                ],
                Vec::new(),
            )
        }
        Some(Item::Text) => (
            t("look.text.label").to_owned(),
            t("look.text.about").to_owned(),
            TEXTS.iter().map(|x| (t(x.1).to_owned(), x.0 == text_size(s).0)).collect(),
            Vec::new(),
        ),
        Some(Item::Heap) => {
            let read = super::extra::heap();
            let mut notes = vec![t("look.heap.admin").to_owned()];
            if read.is_none() {
                notes.push(t("look.heap.unknown").to_owned());
            }
            if let Some(a) = super::extra::asked() {
                notes.push(format!("\t{}", larp_core::i18n::format("look.heap.asked", &[&heap_name(Some(a))])));
            }
            (
                t("look.heap.label").to_owned(),
                t("look.heap.about").to_owned(),
                super::extra::HEAPS.iter().map(|&mb| (heap_name(Some(mb)), read == Some(Some(mb)))).collect(),
                notes,
            )
        }
        Some(&Item::Start(i)) => {
            let o = &super::extra::STARTS[i];
            let at = super::extra::current(s, i);
            let mut notes = if matches!(o.key, "display_mode" | "graphics_preset" | "depth_of_field" | "mixed_input")
                || o.key.starts_with("panel_")
                || o.store == super::extra::Store::Controls
            {
                Vec::new()
            } else {
                vec![t("look.console.next").to_owned()]
            };
            if super::extra::fixed(i) {
                notes.push(larp_core::i18n::format("look.start.fixed_by", &[&o.first.unwrap_or("")]));
            }
            let label_key = format!("look.start.{}.label", o.key);
            let about_key = format!("look.start.{}.about", o.key);
            let label = larp_core::i18n::lookup(&label_key)
                .unwrap_or_else(|| match o.key {
                    "depth_of_field" => "Depth of field",
                    "dark_edges" => "Dark screen edges",
                    "heat_haze" => "Heat haze",
                    "mixed_input" => "Mixed input",
                    _ => t(&label_key),
                })
                .to_owned();
            let about = larp_core::i18n::lookup(&about_key)
                .unwrap_or_else(|| match o.key {
                    "depth_of_field" => "Toggles depth of field blur passes live (LARP_DOF).",
                    "dark_edges" => "The screen-edge darkening gradient in post-processing (LARP_DARK_EDGES).",
                    "heat_haze" => "Shimmer above hot roads and engines (LARP_HEAT_HAZE).",
                    "mixed_input" => "Uses controller and keyboard/mouse together; off lets an active controller take over (LARP_MIXED_INPUT).",
                    _ => t(&about_key),
                })
                .to_owned();
            (
                label,
                about,
                o.values
                    .iter()
                    .enumerate()
                    .map(|(j, v)| {
                        let mut name = super::extra::name(v.1).to_owned();
                        if j == 0 {
                            name.push_str("\x00default");
                        }
                        (name, j == at)
                    })
                    .collect(),
                notes,
            )
        }
        Some(Item::See) => (
            t("look.see.label").to_owned(),
            t("look.see.about").to_owned(),
            menu::SEES.iter().map(|&v| (format!("{v} %"), v == menu::see(s))).collect(),
            Vec::new(),
        ),
        Some(Item::Console) => {
            let chosen = menu::series_s(s);
            let running = crate::console::current() == crate::console::Console::SeriesS;
            let mut notes = vec![t("look.console.next").to_owned()];
            if menu::console_fixed() {
                notes.push(t("look.console.cli").to_owned());
            }
            notes.push(format!("\t{}", larp_core::i18n::format("menu.status.this_run", &[&console_name(running)])));
            (
                t("look.console.label").to_owned(),
                t("look.console.about").to_owned(),
                vec![(console_words[0].clone(), !chosen), (console_words[1].clone(), chosen)],
                notes,
            )
        }
        Some(&Item::Opt(o)) => {
            let opt = &s.opts[o];
            // The default named for whose it is: the game's or the layer's.
            let layer = opt.def.target.layer_default().is_some();
            let short = larp_core::i18n::text(if layer { "menu.value.default" } else { "menu.value.title" });
            let shown = opt.display_text(None);
            let whose = t(if layer { "look.default.layer_name" } else { "look.default.title_name" });
            // "Default (Larp): DLSS ...", the value known after a colon.
            let detail = shown.strip_prefix(short).map(str::trim).and_then(|d| d.strip_prefix('(')).and_then(|d| d.strip_suffix(')'));
            let default_text = match detail {
                Some(d) if !d.is_empty() => format!("{whose}: {d}"),
                _ => whose.to_owned(),
            };
            let mut options = Vec::new();
            let choice_len = opt_choice_count(opt);
            let shown_wanted = opt_display_idx(opt, opt.wanted);
            if let Some(def_i) = default_choice_idx(opt) {
                for i in 0..choice_len {
                    let mut text = with_size(s, opt, Some(i), opt.display_text(Some(i)));
                    if i == def_i {
                        text.push_str("\x00default");
                    }
                    let selected = shown_wanted.unwrap_or(def_i) == i;
                    options.push((text, selected));
                }
            } else {
                let mut first = with_size(s, opt, None, default_text);
                first.push_str("\x00default");
                options.push((first, shown_wanted.is_none()));
                options.extend((0..choice_len).map(|i| (with_size(s, opt, Some(i), opt.display_text(Some(i))), shown_wanted == Some(i))));
            }
            let mut notes = Vec::new();
            if matches!(opt.def.key, "scaling_mode" | "upscaler_mode") {
                let (w, h) = output_size(s);
                notes.push(larp_core::i18n::format("look.res.output", &[&format!("{w} × {h}")]));
                if unused(s, opt) {
                    notes.push(t(if opt.def.key == "scaling_mode" { "look.res.unused_upscaler" } else { "look.res.needs_upscaler" }).to_owned());
                }
            }
            match (&opt.env, opt.def.env) {
                (Some((text, _)), Some(var)) => notes.push(larp_core::i18n::format("menu.effect.env", &[&var, text])),
                _ => {
                    let when = opt.when(s.live);
                    let soon = matches!(when, When::Now | When::Reset);
                    let running = if opt.wanted != opt.running && !soon {
                        larp_core::i18n::format("menu.status.this_run", &[&opt.display_text(opt.running)])
                    } else {
                        super::ours_status(opt.def.target)
                    };
                    // A line after a tab: plain help under the pink note, in white.
                    notes.push(format!("{}\t{running}", super::file::when_localized(when)));
                }
            }
            if opt.env.is_none() && default_choice_idx(opt).is_none() {
                // What the first value, the default, is.
                let key = if opt.def.target.layer_default().is_some() { "look.default.layer" } else { "look.default.title" };
                notes.push(format!("	{}", t(key)));
            }
            if s.manager.is_none() && opt.def.target.in_block() {
                notes.push(t("menu.status.no_hooks").to_owned());
            }
            (menu::setting_label(opt.def).to_owned(), menu::setting_about(opt.def).to_owned(), options, notes)
        }
        None => (String::new(), String::new(), Vec::new(), Vec::new()),
    };
    if tabs[tab].sections.iter().any(|s| s.title == "look.section.untested") {
        notes.push(format!("\t{}", t("menu.page_about.untested")));
    }
    let foot_note = match &s.menu.note {
        Some(note) => Some(note.clone()),
        None if pending_any => Some(t("look.pending_restart").to_owned()),
        None => None,
    };
    View {
        chinese,
        title: t("look.title").to_owned(),
        tabs: tabs.iter().map(|t_| tr_label(t_.name).to_owned()).collect(),
        tab,
        lines,
        picked,
        help_title: upper(&help_title, chinese),
        help_text,
        options,
        choosing: s.menu.look.choosing,
        notes,
        foot_note,
        pad: s.menu.look.pad,
        ask_reset: s.menu.look.ask_reset,
        see: menu::see(s),
        text: text_size(s).2,
        hover: s.menu.look.hover,
        scroll: s.menu.look.scroll.get(tab).copied().unwrap_or(0.0),
        words: Words {
            options: t("look.options").to_owned(),
            buttons: [
                (upper(t("look.foot.reset_all"), chinese), 'Y'),
                (upper(t("look.foot.reset_default"), chinese), 'X'),
                (upper(t("look.foot.switch_tab"), chinese), 'T'),
                (upper(t("look.foot.select"), chinese), 'A'),
                (upper(t("look.foot.back"), chinese), 'B'),
            ],
            reset_title: upper(t("look.reset.title"), chinese),
            reset_text: t("look.reset.text").to_owned(),
            yes: upper(t("look.reset.yes"), chinese),
            no: upper(t("look.reset.no"), chinese),
        },
    }
}

fn opt_of<'a>(s: &'a State, key: &str) -> Option<&'a super::Opt> {
    s.opts.iter().find(|o| o.def.key == key)
}

/// The value an option has in the file (the environment's first), if any.
fn value_of(opt: &super::Opt) -> Option<f64> {
    match &opt.env {
        Some((_, v)) => Some(*v),
        None => opt.wanted.map(|i| opt.def.choices[i].value),
    }
}

/// The output size chosen (at the next start), else the console's default.
fn output_size(s: &State) -> (u32, u32) {
    match opt_of(s, "resolution").and_then(value_of) {
        Some(v) => larp_game::settings::size_of(v),
        None if crate::console::current() == crate::console::Console::SeriesS => (1920, 1080),
        None => (3840, 2160),
    }
}

/// Whether DLSS or FSR upscales (the default is the layer's DLSS or FSR).
fn upscaler_on(s: &State) -> bool {
    opt_of(s, "upscaler").and_then(value_of).is_none_or(|v| v != 0.0)
}

/// Whether the option does nothing as the others stand.
fn unused(s: &State, opt: &super::Opt) -> bool {
    match opt.def.key {
        "scaling_mode" => upscaler_on(s),
        "upscaler_mode" => !upscaler_on(s),
        _ => false,
    }
}

/// The render size of a value of the render scale or of the upscaler's mode,
/// after its name: "2/3 · 1280 × 720".
fn with_size(s: &State, opt: &super::Opt, pick: Option<usize>, text: String) -> String {
    let text = if pick.is_none() && text.contains("the launcher") {
        larp_core::i18n::text("menu.value.default").to_owned()
    } else {
        text
    };
    let text = match opt.def.key {
        "upscaler" => match text.as_str() {
            "dlss" => "DLSS".to_owned(),
            "fsr" => "FSR".to_owned(),
            "xess" => "XeSS".to_owned(),
            "dittosr" => "DittoSR".to_owned(),
            "off" if larp_core::i18n::language().starts_with("ru") => "TAAU / Выкл".to_owned(),
            _ => text,
        },
        "upscaler_sharpener" => match text.as_str() {
            "rcas" => "RCAS".to_owned(),
            "cas" => "CAS".to_owned(),
            "nis" => "NIS".to_owned(),
            "luma" => "Luma".to_owned(),
            _ => text,
        },
        "texture_bias" => {
            let ru = larp_core::i18n::language().starts_with("ru");
            match text.as_str() {
                "crisp" | "auto" => (if ru { "Чёткие" } else { "Crisp" }).to_owned(),
                "balanced" => (if ru { "Сбалансированные" } else { "Balanced" }).to_owned(),
                "soft" => (if ru { "Мягкие" } else { "Soft" }).to_owned(),
                _ => text,
            }
        }
        _ => text,
    };
    let (w, h) = output_size(s);
    let size = match opt.def.key {
        "scaling_mode" => {
            let i = match pick {
                Some(i) => Some(i),
                None => opt.title.map(|v| v as usize),
            };
            i.and_then(|i| opt.def.choices.get(i)).and_then(|c| {
                let (a, b) = c.text.split_once('/')?;
                let (a, b): (f64, f64) = (a.parse().ok()?, b.parse().ok()?);
                Some(((w as f64 * a / b).round() as u32, (h as f64 * a / b).round() as u32))
            })
        }
        "upscaler_mode" => {
            let r = match &opt.env {
                Some((_, v)) => *v,
                None => pick.map_or(0.5, |i| opt.def.choices[i].value),
            };
            let side = |x: u32| (((x as f64 * r) / 16.0).round() as u32 * 16).max(16);
            Some((side(w), side(h)))
        }
        _ => None,
    };
    match size {
        Some((a, b)) => format!("{text} · {a} × {b}"),
        None => text,
    }
}

/// Shows the menu as it stands in the modern overlay look, from the next present on.
/// False if it cannot be (the caller shows the classic panel).
pub(super) fn show(s: &State) -> bool {
    if s.opts.is_empty() {
        return false;
    }
    sync_menu_scale_pct(s);
    let v = view(s);
    larp_gpu::overlay::show_painted(Arc::new(move |w, h| paint_overlay(&v, w, h)));
    true
}

fn build_settings_view(v: &View) -> larp_overlay::SettingsView {
    use larp_overlay::settings::{Control as OvControl, Info, Row as OvRow, Setting as OvSetting, SettingsView, Status, Tag};
    use larp_overlay::KeyHint;

    let mut rows = Vec::with_capacity(v.lines.len());
    for line in &v.lines {
        match line {
            Line::Heading(title) => {
                rows.push(OvRow::Heading {
                    title: title.clone(),
                    note: None,
                    major: false,
                });
            }
            Line::Row {
                label,
                value,
                values,
                control,
                dim,
                pending,
            } => {
                let ov_control = match control {
                    Control::Switch(on) => OvControl::Switch(*on),
                    Control::Slider(fraction) => OvControl::Slider {
                        value: value.clone(),
                        fraction: *fraction,
                    },
                    Control::Choice if values.len() > 1 => {
                        let idx = values.iter().position(|x| x == value).unwrap_or(0);
                        OvControl::Stepper {
                            value: value.clone(),
                            index: idx,
                            count: values.len(),
                        }
                    }
                    Control::Choice => OvControl::Button(value.clone()),
                };
                let tag = if *pending {
                    Some(Tag {
                        text: t("look.tag.next_start").into(),
                        warn: false,
                    })
                } else if *dim {
                    Some(Tag {
                        text: t("look.tag.locked").into(),
                        warn: true,
                    })
                } else {
                    None
                };
                rows.push(OvRow::Setting(OvSetting {
                    label: label.clone(),
                    control: ov_control,
                    changed: *pending,
                    tag,
                }));
            }
        }
    }

    let mut facts = Vec::new();
    for note in &v.notes {
        if let Some((a, b)) = note.split_once('\t') {
            if !a.trim().is_empty() {
                facts.push(("Applies".into(), a.trim().to_owned()));
            }
            if !b.trim().is_empty() {
                facts.push(("Status".into(), b.trim().to_owned()));
            }
        } else if !note.trim().is_empty() {
            facts.push(("Note".into(), note.trim().to_owned()));
        }
    }

    let selected = v.picked.min(rows.len().saturating_sub(1));
    let mut sv = SettingsView {
        version: format!("Tachyon v{}", env!("CARGO_PKG_VERSION")),
        tabs: v.tabs.clone(),
        tab: v.tab.min(v.tabs.len().saturating_sub(1)),
        limiter: None,
        fps: larp_gpu::overlay::perf::current_fps(),
        vram: larp_gpu::overlay::perf::current_vram(),
        rows,
        selected,
        scroll: v.scroll,
        info: Info {
            title: v.help_title.clone(),
            notice: v.ask_reset.then(|| v.words.reset_text.clone()),
            about: v.help_text.clone(),
            facts,
            reset: true,
        },
        status: v.foot_note.as_ref().map(|text| Status {
            text: text.clone(),
            problem: false,
        }),
        hints: if larp_core::i18n::language().starts_with("ru") {
            vec![
                KeyHint { keys: vec!["↑".into(), "↓".into()], action: "Выбор".into() },
                KeyHint { keys: vec!["←".into(), "→".into()], action: "Изменить".into() },
                KeyHint { keys: vec!["Tab".into()], action: "Вкладка".into() },
                KeyHint { keys: vec!["F10".into()], action: "Скрыть".into() },
            ]
        } else {
            vec![
                KeyHint { keys: vec!["↑".into(), "↓".into()], action: "Move".into() },
                KeyHint { keys: vec!["←".into(), "→".into()], action: "Change".into() },
                KeyHint { keys: vec!["Tab".into()], action: "Next tab".into() },
                KeyHint { keys: vec!["F10".into()], action: "Hide".into() },
            ]
        },
        hover: v.hover,
        choosing: v.choosing,
        choices: if v.choosing.is_some() {
            v.options.iter().map(|(label, _)| label.clone()).collect()
        } else {
            Vec::new()
        },
    };
    sv.scroll = sv.scroll.clamp(0.0, sv.scroll_most());
    sv
}

static MENU_WHEEL: std::sync::atomic::AtomicI32 = std::sync::atomic::AtomicI32::new(0);
static MENU_SCALE_PCT: std::sync::atomic::AtomicU32 = std::sync::atomic::AtomicU32::new(100);
static MENU_OPACITY_PCT: std::sync::atomic::AtomicU32 = std::sync::atomic::AtomicU32::new(100);

pub(super) fn push_menu_wheel(delta: i32) {
    MENU_WHEEL.fetch_add(delta, std::sync::atomic::Ordering::Relaxed);
}

fn sync_menu_scale_pct(s: &State) {
    let pct = super::extra::STARTS
        .iter()
        .position(|o| o.key == "menu_scale")
        .and_then(|i| super::extra::STARTS[i].values.get(super::extra::current(s, i)))
        .and_then(|(v, _)| v.parse::<u32>().ok())
        .unwrap_or(100)
        .clamp(70, 120);
    MENU_SCALE_PCT.store(pct, std::sync::atomic::Ordering::Relaxed);
    sync_menu_opacity_pct(s);
}

pub(super) fn sync_menu_opacity_pct(s: &State) {
    let pct = super::extra::STARTS
        .iter()
        .position(|o| o.key == "menu_opacity")
        .and_then(|i| super::extra::STARTS[i].values.get(super::extra::current(s, i)))
        .and_then(|(v, _)| v.parse::<u32>().ok())
        .unwrap_or(100)
        .clamp(40, 100);
    MENU_OPACITY_PCT.store(pct, std::sync::atomic::Ordering::Relaxed);
}

fn overlay_scale(w: u32, h: u32) -> f32 {
    let pct = MENU_SCALE_PCT.load(std::sync::atomic::Ordering::Relaxed).clamp(70, 120) as f32 / 100.0;
    let fit = (w as f32 * 0.86 / larp_overlay::settings::SIZE.width)
        .min(h as f32 * 0.86 / larp_overlay::settings::SIZE.height);
    let max_fit = (w as f32 * 0.98 / larp_overlay::settings::SIZE.width)
        .min(h as f32 * 0.98 / larp_overlay::settings::SIZE.height);
    (fit * pct).clamp(0.45, max_fit.max(0.5))
}

fn paint_overlay(v: &View, w: u32, h: u32) -> Option<(u32, u32, Vec<[u8; 4]>)> {
    if w < 320 || h < 180 {
        return None;
    }
    let sv = build_settings_view(v);
    let menu_pct = MENU_OPACITY_PCT.load(std::sync::atomic::Ordering::Relaxed).clamp(40, 100);
    let theme = larp_overlay::Theme::LUMEN.for_opacity(menu_pct);
    let scale = overlay_scale(w, h);
    let pic = sv.draw_with_opacity(&theme, scale, 100);
    Some(larp_gpu::overlay::painted::picture_to_rgba_with_opacity(pic, menu_pct))
}

/// Polls mouse hover and left-click on the F10 SettingsView overlay.
/// Returns true if the view changed and needs repainting.
pub(super) fn poll_mouse(s: &mut State) -> bool {
    #[cfg(not(windows))]
    {
        let _ = s;
        return false;
    }
    #[cfg(windows)]
    {
        use larp_overlay::settings::Target;
        use windows_sys::Win32::Foundation::{POINT, RECT};
        use windows_sys::Win32::Graphics::Gdi::ScreenToClient;
        use windows_sys::Win32::UI::Input::KeyboardAndMouse::GetAsyncKeyState;
        use windows_sys::Win32::UI::WindowsAndMessaging::{
            GetClientRect, GetCursorPos, GetForegroundWindow, GetWindowThreadProcessId,
        };

        let (mx, my, cw, ch, lbtn, rbtn) = unsafe {
            let hwnd = GetForegroundWindow();
            if hwnd.is_null() {
                return false;
            }
            let mut pid = 0u32;
            GetWindowThreadProcessId(hwnd, &mut pid);
            if pid != std::process::id() {
                return false;
            }
            windows_sys::Win32::UI::WindowsAndMessaging::ClipCursor(std::ptr::null());
            let mut rect: RECT = std::mem::zeroed();
            if GetClientRect(hwnd, &mut rect) == 0 {
                return false;
            }
            let mut pt: POINT = std::mem::zeroed();
            if GetCursorPos(&mut pt) == 0 || ScreenToClient(hwnd, &mut pt) == 0 {
                return false;
            }
            let down = GetAsyncKeyState(0x01) < 0;
            let rdown = GetAsyncKeyState(0x02) < 0;
            (
                pt.x as f32,
                pt.y as f32,
                (rect.right - rect.left).max(1) as u32,
                (rect.bottom - rect.top).max(1) as u32,
                down,
                rdown,
            )
        };

        let prev_scale = MENU_SCALE_PCT.load(std::sync::atomic::Ordering::Relaxed);
        if s.menu.look.drag_slider.is_none() {
            sync_menu_scale_pct(s);
        }
        let scale_changed = prev_scale != MENU_SCALE_PCT.load(std::sync::atomic::Ordering::Relaxed);
        let scale = overlay_scale(cw, ch);
        let pw = (larp_overlay::settings::SIZE.width * scale).round();
        let ph = (larp_overlay::settings::SIZE.height * scale).round();
        let ox = ((cw as f32) - pw) * 0.5;
        let oy = ((ch as f32) - ph) * 0.5;
        let dx = (mx - ox) / scale;
        let dy = (my - oy) / scale;
        let pt = larp_overlay::Point::new(dx, dy);

        let tabs_list = tabs(s);
        let n = tabs_list.len();
        if s.menu.look.row.len() < n {
            s.menu.look.row.resize(n, 0);
        }
        if s.menu.look.scroll.len() < n {
            s.menu.look.scroll.resize(n, 0.0);
        }
        let tab = s.menu.look.tab.min(n.saturating_sub(1));

        // Handle mouse wheel scrolling inside F10 menu (120 per notch, positive = up).
        // Scrolls the list smoothly in design pixels WITHOUT changing the selected row.
        let wheel_delta = MENU_WHEEL.swap(0, std::sync::atomic::Ordering::AcqRel);
        let mut wheel_changed = false;
        if wheel_delta != 0 {
            let v_pre = view(s);
            let sv_pre = build_settings_view(&v_pre);
            let max_scroll = sv_pre.scroll_most();
            let notches = (wheel_delta as f32 / 120.0).clamp(-6.0, 6.0);
            let step_px = if notches.abs() > 0.01 { notches * 72.0 } else { wheel_delta.signum() as f32 * 72.0 };
            let cur_scroll = s.menu.look.scroll[tab];
            let next_scroll = (cur_scroll - step_px).clamp(0.0, max_scroll);
            if (next_scroll - cur_scroll).abs() > 0.1 {
                s.menu.look.scroll[tab] = next_scroll;
                wheel_changed = true;
            }
        }

        let v = view(s);
        let sv = build_settings_view(&v);
        s.menu.look.scroll[tab] = sv.scroll;
        let target = if dx >= 0.0
            && dy >= 0.0
            && dx <= larp_overlay::settings::SIZE.width
            && dy <= larp_overlay::settings::SIZE.height
        {
            sv.target(pt)
        } else {
            None
        };

        let clicked = lbtn && !s.menu.look.mouse_down;
        let choice_hit = sv.choice_at(pt);
        if rbtn && s.menu.look.choosing.is_some() {
            s.menu.look.choosing = None;
            s.menu.look.mouse_down = lbtn;
            return true;
        }
        if clicked && s.menu.look.choosing.is_some() {
            if let Some(k) = choice_hit {
                s.menu.look.choosing = Some(k);
                act_on(s, CONFIRM);
            } else {
                s.menu.look.choosing = None;
            }
            s.menu.look.mouse_down = lbtn;
            return true;
        }
        if !lbtn {
            s.menu.look.drag_slider = None;
            s.menu.look.drag_scrollbar = false;
            sync_menu_scale_pct(s);
        }
        let release_scale_changed = !lbtn && prev_scale != MENU_SCALE_PCT.load(std::sync::atomic::Ordering::Relaxed);
        if clicked {
            s.menu.look.drag_slider = None;
            s.menu.look.drag_scrollbar = false;
            match target {
                Some(Target::Slider(r, _)) => s.menu.look.drag_slider = Some(r),
                Some(Target::Scrollbar(_)) => s.menu.look.drag_scrollbar = true,
                _ => {}
            }
        }

        let row_index_of = |line_idx: usize| -> Option<usize> {
            if !matches!(v.lines.get(line_idx), Some(Line::Row { .. })) {
                return None;
            }
            Some(v.lines[..line_idx].iter().filter(|l| matches!(l, Line::Row { .. })).count())
        };

        // Continuous drag support for sliders and scrollbar while left button is held.
        // Uses SettingsView's locked-row helpers so cursor drift never drops or jumps the drag.
        let drag_target = if lbtn && !clicked {
            if let Some(r) = s.menu.look.drag_slider {
                let frac = sv.slider_fraction(r, pt);
                Some(Target::Slider(r, frac))
            } else if s.menu.look.drag_scrollbar {
                let pos = sv.scroll_at(pt);
                Some(Target::Scrollbar(pos))
            } else {
                target
            }
        } else {
            target
        };

        s.menu.look.mouse_down = lbtn;
        let hover_changed = s.menu.look.hover != drag_target;
        s.menu.look.hover = drag_target;

        if lbtn && !clicked {
            if let Some(hit) = drag_target {
                match hit {
                    Target::Slider(r, frac) => {
                        if let Some(idx) = row_index_of(r) {
                            s.menu.look.row[tab] = idx;
                            let list = rows(&tabs_list[tab]);
                            let mut changed = false;
                            match list.get(idx) {
                                Some(&Item::Opt(o)) if s.opts[o].env.is_none() => {
                                    let count = s.opts[o].def.choices.len();
                                    if count > 0 {
                                        let choice_idx = (frac * (count - 1) as f32).round() as usize;
                                        let target_idx = choice_idx.min(count - 1);
                                        let current_val = value_of(&s.opts[o]);
                                        let target_val = s.opts[o].def.choices[target_idx].value;
                                        if current_val != Some(target_val) {
                                            menu::change(s, o, Some(target_idx));
                                            changed = true;
                                        }
                                    }
                                }
                                Some(&Item::Start(i)) if !super::extra::fixed(i) => {
                                    let count = super::extra::STARTS[i].values.len();
                                    if count > 0 {
                                        let choice_idx = (frac * (count - 1) as f32).round() as usize;
                                        let target_idx = choice_idx.min(count - 1);
                                        if super::extra::current(s, i) != target_idx {
                                            super::extra::set(s, i, target_idx);
                                            if super::extra::STARTS[i].key != "menu_scale" {
                                                sync_menu_scale_pct(s);
                                            }
                                            changed = true;
                                        }
                                    }
                                }
                                Some(&Item::Mnk(id)) if matches!(id, MnkId::AimSensitivity | MnkId::StickSensitivity) => {
                                    let count = mnk_count(id);
                                    if count > 0 {
                                        let choice_idx = (frac * (count - 1) as f32).round() as usize;
                                        let target_idx = choice_idx.min(count - 1);
                                        if mnk_index(id) != target_idx {
                                            mnk_apply(s, id, target_idx);
                                            changed = true;
                                        }
                                    }
                                }
                                _ => {}
                            }
                            if changed {
                                return true;
                            }
                        }
                    }
                    Target::Scrollbar(pos) => {
                        let next_scroll = pos.clamp(0.0, sv.scroll_most());
                        if (s.menu.look.scroll[tab] - next_scroll).abs() > 0.1 {
                            s.menu.look.scroll[tab] = next_scroll;
                            return true;
                        }
                    }
                    _ => {}
                }
            }
        }

        if clicked {
            if let Some(hit) = target {
                match hit {
                    Target::Tab(i) if i < n => {
                        s.menu.look.tab = i;
                        return true;
                    }
                    Target::Close => {
                        menu::close(s);
                        return true;
                    }
                    Target::Row(r) => {
                        if let Some(idx) = row_index_of(r) {
                            s.menu.look.row[tab] = idx;
                            if matches!(v.lines.get(r), Some(Line::Row { control: Control::Choice, .. })) {
                                act_on(s, CONFIRM);
                            }
                            return true;
                        }
                    }
                    Target::Previous(r) => {
                        if let Some(idx) = row_index_of(r) {
                            s.menu.look.row[tab] = idx;
                            act_on(s, LEFT);
                            return true;
                        }
                    }
                    Target::Next(r) => {
                        if let Some(idx) = row_index_of(r) {
                            s.menu.look.row[tab] = idx;
                            act_on(s, RIGHT);
                            return true;
                        }
                    }
                    Target::Switch(r) | Target::Press(r) => {
                        if let Some(idx) = row_index_of(r) {
                            s.menu.look.row[tab] = idx;
                            act_on(s, CONFIRM);
                            return true;
                        }
                    }
                    Target::Slider(r, frac) => {
                        if let Some(idx) = row_index_of(r) {
                            s.menu.look.row[tab] = idx;
                            let list = rows(&tabs_list[tab]);
                            match list.get(idx) {
                                Some(&Item::Opt(o)) if s.opts[o].env.is_none() => {
                                    let count = s.opts[o].def.choices.len();
                                    if count > 0 {
                                        let choice_idx = (frac * (count - 1) as f32).round() as usize;
                                        menu::change(s, o, Some(choice_idx.min(count - 1)));
                                    }
                                }
                                Some(&Item::Start(i)) if !super::extra::fixed(i) => {
                                    let count = super::extra::STARTS[i].values.len();
                                    if count > 0 {
                                        let choice_idx = (frac * (count - 1) as f32).round() as usize;
                                        super::extra::set(s, i, choice_idx.min(count - 1));
                                        // Scaling the whole menu on the press would move the
                                        // slider out from under the pointer. Keep the old
                                        // geometry while the button is down; the release
                                        // branch syncs menu_scale once.
                                        if super::extra::STARTS[i].key != "menu_scale" {
                                            sync_menu_scale_pct(s);
                                        }
                                    }
                                }
                                Some(&Item::Mnk(id)) if matches!(id, MnkId::AimSensitivity | MnkId::StickSensitivity) => {
                                    let count = mnk_count(id);
                                    if count > 0 {
                                        let choice_idx = (frac * (count - 1) as f32).round() as usize;
                                        mnk_apply(s, id, choice_idx.min(count - 1));
                                    }
                                }
                                _ => {}
                            }
                            return true;
                        }
                    }
                    Target::Scrollbar(pos) => {
                        s.menu.look.scroll[tab] = pos.clamp(0.0, sv.scroll_most());
                        return true;
                    }
                    Target::Reset => {
                        act_on(s, RESET);
                        sync_menu_scale_pct(s);
                        return true;
                    }
                    _ => {}
                }
            }
        }
        wheel_changed || hover_changed || scale_changed || release_scale_changed
    }
}

// ---------------------------------------------------------------- painting

type Rgb = (u8, u8, u8);

const PLUM_TL: Rgb = (0x5A, 0x2E, 0x63);
const PLUM_BL: Rgb = (0x45, 0x24, 0x56);
const PLUM_TR: Rgb = (0x92, 0x4D, 0x8A);
const PLUM_BR: Rgb = (0x5B, 0x25, 0x65);
const WHITE: Rgb = (0xFF, 0xFF, 0xFF);
const IVORY: Rgb = (0xFB, 0xF3, 0xED);
const LILAC: Rgb = (0xD5, 0xA2, 0xD4);
const INK: Rgb = (0x24, 0x00, 0x38);
const PINK: Rgb = (0xFD, 0x74, 0xAF);
const DIM: Rgb = (0xB8, 0x9C, 0xC0);

const TITLE_FACE: &str = "Bahnschrift SemiBold Condensed";
const HEAD_FACE: &str = "Bahnschrift SemiBold Condensed";
const BODY_FACE: &str = "Verdana";
const CHINESE_FACE: &str = "Microsoft YaHei UI";

#[repr(C)]
struct BitmapInfoHeader {
    size: u32,
    width: i32,
    height: i32,
    planes: u16,
    bit_count: u16,
    compression: u32,
    size_image: u32,
    x_pels_per_meter: i32,
    y_pels_per_meter: i32,
    clr_used: u32,
    clr_important: u32,
}

#[repr(C)]
struct BitmapInfo {
    header: BitmapInfoHeader,
    colors: [u32; 1],
}

#[repr(C)]
struct GdiSize {
    cx: i32,
    cy: i32,
}

#[link(name = "gdi32")]
unsafe extern "system" {
    fn CreateCompatibleDC(hdc: *mut c_void) -> *mut c_void;
    fn DeleteDC(hdc: *mut c_void) -> i32;
    fn CreateDIBSection(
        hdc: *mut c_void,
        info: *const BitmapInfo,
        usage: u32,
        bits: *mut *mut c_void,
        section: *mut c_void,
        offset: u32,
    ) -> *mut c_void;
    fn SelectObject(hdc: *mut c_void, object: *mut c_void) -> *mut c_void;
    fn DeleteObject(object: *mut c_void) -> i32;
    #[allow(clippy::too_many_arguments)]
    fn CreateFontW(
        height: i32,
        width: i32,
        escapement: i32,
        orientation: i32,
        weight: i32,
        italic: u32,
        underline: u32,
        strikeout: u32,
        charset: u32,
        out_precision: u32,
        clip_precision: u32,
        quality: u32,
        pitch_and_family: u32,
        face: *const u16,
    ) -> *mut c_void;
    fn SetBkMode(hdc: *mut c_void, mode: i32) -> i32;
    fn SetTextColor(hdc: *mut c_void, color: u32) -> u32;
    fn TextOutW(hdc: *mut c_void, x: i32, y: i32, text: *const u16, count: i32) -> i32;
    fn GetTextExtentPoint32W(hdc: *mut c_void, text: *const u16, count: i32, size: *mut GdiSize) -> i32;
    fn GdiFlush() -> i32;
}

const TRANSPARENT: i32 = 1;
const ANTIALIASED_QUALITY: u32 = 4;
const DEFAULT_CHARSET: u32 = 1;

type Font = (&'static str, u32, i32);

/// A DIB section to paint on: shapes into its pixels, text with GDI as it
/// comes (GDI leaves the alpha byte of the pixels it touched at 0, which
/// [`Canvas::finish`] makes solid).
struct Canvas {
    dc: *mut c_void,
    bitmap: *mut c_void,
    old: *mut c_void,
    bits: *mut u8,
    w: i32,
    h: i32,
    fonts: HashMap<Font, *mut c_void>,
    chinese: bool,
}

impl Canvas {
    fn new(w: u32, h: u32, chinese: bool) -> Option<Canvas> {
        let info = BitmapInfo {
            header: BitmapInfoHeader {
                size: size_of::<BitmapInfoHeader>() as u32,
                width: w as i32,
                height: -(h as i32),
                planes: 1,
                bit_count: 32,
                compression: 0,
                size_image: 0,
                x_pels_per_meter: 0,
                y_pels_per_meter: 0,
                clr_used: 0,
                clr_important: 0,
            },
            colors: [0],
        };
        // SAFETY: a DC and a DIB section of our own, released in `drop`.
        unsafe {
            let dc = CreateCompatibleDC(std::ptr::null_mut());
            if dc.is_null() {
                return None;
            }
            let mut bits: *mut c_void = std::ptr::null_mut();
            let bitmap = CreateDIBSection(dc, &info, 0, &mut bits, std::ptr::null_mut(), 0);
            if bitmap.is_null() || bits.is_null() {
                DeleteDC(dc);
                return None;
            }
            let old = SelectObject(dc, bitmap);
            SetBkMode(dc, TRANSPARENT);
            Some(Canvas { dc, bitmap, old, bits: bits.cast(), w: w as i32, h: h as i32, fonts: HashMap::new(), chinese })
        }
    }

    fn px(&mut self) -> &mut [u8] {
        // SAFETY: the DIB section's pixels, 4 bytes each, ours while the canvas lives; GDI's
        // drawing so far is finished first.
        unsafe {
            GdiFlush();
            std::slice::from_raw_parts_mut(self.bits, (self.w * self.h * 4) as usize)
        }
    }

    fn font(&mut self, (face, px, weight): Font) -> *mut c_void {
        let face = if self.chinese { CHINESE_FACE } else { face };
        *self.fonts.entry((face, px, weight)).or_insert_with(|| {
            let name: Vec<u16> = face.encode_utf16().chain([0]).collect();
            // SAFETY: a font of our own, deleted in `drop`.
            unsafe { CreateFontW(-(px as i32), 0, 0, 0, weight, 0, 0, 0, DEFAULT_CHARSET, 0, 0, ANTIALIASED_QUALITY, 0, name.as_ptr()) }
        })
    }

    fn width(&mut self, text: &str, font: Font) -> f32 {
        let f = self.font(font);
        let wide: Vec<u16> = text.encode_utf16().collect();
        let mut size = GdiSize { cx: 0, cy: 0 };
        // SAFETY: our DC and font; the text and size are ours.
        unsafe {
            SelectObject(self.dc, f);
            GetTextExtentPoint32W(self.dc, wide.as_ptr(), wide.len() as i32, &mut size);
        }
        size.cx as f32
    }

    /// Text at `x` with its middle at `mid`.
    fn text(&mut self, x: f32, mid: f32, text: &str, font: Font, (r, g, b): Rgb) {
        let f = self.font(font);
        let wide: Vec<u16> = text.encode_utf16().collect();
        let top = mid - font.1 as f32 * if font.0 == BODY_FACE { 0.70 } else { 0.62 };
        // SAFETY: our DC and font; the text is ours.
        unsafe {
            SelectObject(self.dc, f);
            SetTextColor(self.dc, u32::from(r) | u32::from(g) << 8 | u32::from(b) << 16);
            TextOutW(self.dc, x.round() as i32, top.round() as i32, wide.as_ptr(), wide.len() as i32);
        }
    }

    fn text_right(&mut self, right: f32, mid: f32, text: &str, font: Font, rgb: Rgb) {
        let w = self.width(text, font);
        self.text(right - w, mid, text, font, rgb);
    }

    /// `text` cut with "…" to fit `room`.
    fn fitted(&mut self, text: &str, font: Font, room: f32) -> String {
        if self.width(text, font) <= room {
            return text.to_owned();
        }
        let chars: Vec<char> = text.chars().collect();
        for n in (0..chars.len()).rev() {
            let cut = chars[..n].iter().collect::<String>().trim_end().to_owned() + "…";
            if self.width(&cut, font) <= room {
                return cut;
            }
        }
        String::new()
    }

    /// `text` broken into lines no wider than `room`.
    fn wrap(&mut self, text: &str, font: Font, room: f32) -> Vec<String> {
        let mut lines = Vec::new();
        let mut line = String::new();
        let cjk = text.chars().any(|c| larp_core::i18n::char_width(c) > 1);
        let pieces: Vec<String> =
            if cjk { text.chars().map(String::from).collect() } else { text.split_whitespace().map(|w| format!("{w} ")).collect() };
        for p in pieces {
            let next = format!("{line}{p}");
            if !line.is_empty() && self.width(next.trim_end(), font) > room {
                lines.push(line.trim_end().to_owned());
                line = p;
            } else {
                line = next;
            }
        }
        if !line.trim().is_empty() {
            lines.push(line.trim_end().to_owned());
        }
        lines
    }

    /// `rgb` over pixel `(x, y)` by `a`; `solid`: the pixel becomes as solid as that much of it.
    fn put(px: &mut [u8], w: i32, h: i32, x: i32, y: i32, (r, g, b): Rgb, a: f32, solid: bool) {
        if x < 0 || y < 0 || x >= w || y >= h || a <= 0.0 {
            return;
        }
        let a = a.min(1.0);
        let i = (y * w + x) as usize * 4;
        let p = &mut px[i..i + 4];
        p[0] = mix(p[0], b, a);
        p[1] = mix(p[1], g, a);
        p[2] = mix(p[2], r, a);
        if solid {
            let old = if p[3] == 0 { 255.0 } else { f32::from(p[3]) };
            p[3] = (old + (255.0 - old) * a).round().clamp(1.0, 255.0) as u8;
        }
    }

    fn rect(&mut self, x0: f32, y0: f32, x1: f32, y1: f32, rgb: Rgb, a: f32, solid: bool) {
        let (w, h) = (self.w, self.h);
        let px = self.px();
        for y in (y0.floor() as i32).max(0)..(y1.ceil() as i32).min(h) {
            let cy = (y1.min(y as f32 + 1.0) - y0.max(y as f32)).clamp(0.0, 1.0);
            for x in (x0.floor() as i32).max(0)..(x1.ceil() as i32).min(w) {
                let cx = (x1.min(x as f32 + 1.0) - x0.max(x as f32)).clamp(0.0, 1.0);
                Self::put(px, w, h, x, y, rgb, a * cx * cy, solid);
            }
        }
    }

    fn gradient(&mut self, x0: f32, y0: f32, x1: f32, y1: f32, left: Rgb, right: Rgb) {
        let (w, h) = (self.w, self.h);
        let px = self.px();
        let span = (x1 - x0).max(1.0);
        for x in (x0.floor() as i32).max(0)..(x1.ceil() as i32).min(w) {
            let t = ((x as f32 + 0.5 - x0) / span).clamp(0.0, 1.0);
            let cx = (x1.min(x as f32 + 1.0) - x0.max(x as f32)).clamp(0.0, 1.0);
            let c = mix_rgb(left, right, t);
            for y in (y0.floor() as i32).max(0)..(y1.ceil() as i32).min(h) {
                let cy = (y1.min(y as f32 + 1.0) - y0.max(y as f32)).clamp(0.0, 1.0);
                Self::put(px, w, h, x, y, c, cx * cy, true);
            }
        }
    }

    fn outline(&mut self, x0: f32, y0: f32, x1: f32, y1: f32, t: f32, rgb: Rgb, a: f32) {
        self.rect(x0, y0, x1, y0 + t, rgb, a, true);
        self.rect(x0, y1 - t, x1, y1, rgb, a, true);
        self.rect(x0, y0 + t, x0 + t, y1 - t, rgb, a, true);
        self.rect(x1 - t, y0 + t, x1, y1 - t, rgb, a, true);
    }

    /// A shape by its signed distance (negative inside) over its box, smoothed at the edge.
    fn shape(&mut self, (x0, y0, x1, y1): (f32, f32, f32, f32), rgb: Rgb, a: f32, solid: bool, d: impl Fn(f32, f32) -> f32) {
        let (w, h) = (self.w, self.h);
        let px = self.px();
        for y in (y0.floor() as i32 - 1).max(0)..(y1.ceil() as i32 + 1).min(h) {
            for x in (x0.floor() as i32 - 1).max(0)..(x1.ceil() as i32 + 1).min(w) {
                let cover = (0.5 - d(x as f32 + 0.5, y as f32 + 0.5)).clamp(0.0, 1.0);
                if cover > 0.0 {
                    Self::put(px, w, h, x, y, rgb, a * cover, solid);
                }
            }
        }
    }

    fn capsule(&mut self, x: f32, y: f32, w: f32, h: f32, rgb: Rgb) {
        let r = h / 2.0;
        let (ax, bx, cy) = (x + r, x + w - r, y + r);
        self.shape((x, y, x + w, y + h), rgb, 1.0, true, |px, py| {
            let qx = px.clamp(ax, bx);
            ((px - qx).powi(2) + (py - cy).powi(2)).sqrt() - r
        });
    }

    fn disc(&mut self, cx: f32, cy: f32, r: f32, rgb: Rgb) {
        self.shape((cx - r, cy - r, cx + r, cy + r), rgb, 1.0, true, |px, py| ((px - cx).powi(2) + (py - cy).powi(2)).sqrt() - r);
    }

    fn ring(&mut self, cx: f32, cy: f32, r: f32, t: f32, rgb: Rgb) {
        self.shape((cx - r - t, cy - r - t, cx + r + t, cy + r + t), rgb, 1.0, true, |px, py| {
            (((px - cx).powi(2) + (py - cy).powi(2)).sqrt() - r).abs() - t / 2.0
        });
    }

    fn line(&mut self, (ax, ay): (f32, f32), (bx, by): (f32, f32), t: f32, rgb: Rgb) {
        let (dx, dy) = (bx - ax, by - ay);
        let len2 = (dx * dx + dy * dy).max(1e-6);
        let r = t / 2.0;
        let b = (ax.min(bx) - r, ay.min(by) - r, ax.max(bx) + r, ay.max(by) + r);
        self.shape(b, rgb, 1.0, true, |px, py| {
            let s = (((px - ax) * dx + (py - ay) * dy) / len2).clamp(0.0, 1.0);
            ((px - ax - s * dx).powi(2) + (py - ay - s * dy).powi(2)).sqrt() - r
        });
    }

    /// A chevron pointing left or right, its middle at `(x, y)`, `h` high.
    fn chevron(&mut self, x: f32, y: f32, h: f32, right: bool, rgb: Rgb) {
        let w = h * 0.45 * if right { 1.0 } else { -1.0 };
        let t = (h * 0.13).max(1.4);
        self.line((x - w / 2.0, y - h / 2.0), (x + w / 2.0, y), t, rgb);
        self.line((x + w / 2.0, y), (x - w / 2.0, y + h / 2.0), t, rgb);
    }

    /// The picture as RGBA: GDI's letters (alpha left at 0) made solid.
    fn finish(mut self) -> Vec<[u8; 4]> {
        self.px().chunks_exact(4).map(|p| [p[2], p[1], p[0], if p[3] == 0 { 255 } else { p[3] }]).collect()
    }
}

impl Drop for Canvas {
    fn drop(&mut self) {
        // SAFETY: objects created by `new` and `font`, deselected before deletion.
        unsafe {
            SelectObject(self.dc, self.old);
            for &f in self.fonts.values() {
                DeleteObject(f);
            }
            DeleteObject(self.bitmap);
            DeleteDC(self.dc);
        }
    }
}

fn mix(a: u8, b: u8, t: f32) -> u8 {
    (f32::from(a) + (f32::from(b) - f32::from(a)) * t).round().clamp(0.0, 255.0) as u8
}

fn mix_rgb(a: Rgb, b: Rgb, t: f32) -> Rgb {
    (mix(a.0, b.0, t), mix(a.1, b.1, t), mix(a.2, b.2, t))
}

/// The reference's measures scaled into the picture: `k` reference pixels to one, and the
/// 16:9 area's corner.
#[derive(Clone, Copy)]
struct Geo {
    k: f32,
    ox: f32,
    oy: f32,
    /// The text's own scale ([`TEXTS`]).
    text: f32,
}

impl Geo {
    fn x(&self, v: f32) -> f32 {
        self.ox + v * self.k
    }
    fn y(&self, v: f32) -> f32 {
        self.oy + v * self.k
    }
    fn s(&self, v: f32) -> f32 {
        v * self.k
    }
    fn px(&self, v: f32) -> u32 {
        (v * self.k * self.text).round().max(8.0) as u32
    }
}

/// A row's control at the right of the list, its middle at `mid`.
#[allow(clippy::too_many_arguments)]
fn draw_control(
    c: &mut Canvas,
    geo: Geo,
    control: Control,
    value: &str,
    values: &[String],
    mid: f32,
    arrow_right: f32,
    picked: bool,
    dim: bool,
    font: Font,
    label_end: f32,
    yes_no: (&str, &str),
) {
    let ink = if picked { INK } else if dim { DIM } else { WHITE };
    let chevron_h = geo.s(17.0);
    match control {
        Control::Switch(on) => {
            // The word, then the switch at the right.
            let (x, wd, ht) = (geo.x(875.0), geo.s(61.0), geo.s(28.0));
            let track = if on { PINK } else if picked { (0xB9, 0xA6, 0xBE) } else { (0x8F, 0x7B, 0x96) };
            c.capsule(x, mid - ht / 2.0, wd, ht, track);
            let r = ht / 2.0 - geo.s(3.0);
            let cx = if on { x + wd - ht / 2.0 } else { x + ht / 2.0 };
            c.disc(cx, mid, r, IVORY);
            c.text_right(geo.x(855.0), mid, if on { yes_no.0 } else { yes_no.1 }, font, ink);
        }
        Control::Choice | Control::Slider(_) => {
            // Layout: the value, its place in the list ("1 / 4"), then both arrows at the right.
            let left = geo.x(arrow_right - 36.0);
            let right = geo.x(arrow_right);
            let at = values.iter().position(|v| v == value);
            let mut end = geo.x(855.0);
            if let (Some(i), true) = (at, values.len() > 1) {
                let count = format!("{}  /  {}", i + 1, values.len());
                c.text_right(end, mid, &count, font, ink);
                end -= c.width(&count, font) + geo.s(26.0);
            }
            let room = (end - label_end - geo.s(40.0)).max(geo.s(200.0));
            let shown = c.fitted(value, font, room);
            c.text_right(end, mid, &shown, font, ink);
            if values.len() > 1 {
                c.chevron(left, mid, chevron_h, false, ink);
                c.chevron(right, mid, chevron_h, true, ink);
            }
        }
    }
}

/// A button's word and its key at the foot, ending at `right`. Where it begins.
#[allow(clippy::too_many_arguments)]
fn foot_button(c: &mut Canvas, geo: Geo, right: f32, mid: f32, word: &str, key: char, pad: bool, px: u32) -> f32 {
    let r = geo.s(17.0) * geo.text;
    let gap = geo.s(14.0) * geo.text;
    let key_font = (HEAD_FACE, geo.px(19.0), 400);
    let boxed = |c: &mut Canvas, k: &str| {
        let kw = c.width(k, key_font);
        let key_w = kw + geo.s(22.0);
        c.outline(right - key_w, mid - r, right, mid + r, geo.s(2.0).max(1.0), WHITE, 1.0);
        c.text(right - key_w + geo.s(11.0), mid, k, key_font, WHITE);
        key_w
    };
    let key_w = if key == 'T' {
        boxed(c, if pad { "LB / RB" } else { "Q / E" })
    } else if pad {
        let cx = right - r;
        c.ring(cx, mid, r - geo.s(1.0), geo.s(2.2), WHITE);
        let k = key.to_string();
        let kf = (HEAD_FACE, geo.px(22.0), 400);
        let kw = c.width(&k, kf);
        c.text(cx - kw / 2.0, mid, &k, kf, WHITE);
        2.0 * r
    } else {
        boxed(
            c,
            match key {
                'A' => "ENTER",
                'X' => "SPACE",
                'Y' => "F",
                _ => "ESC",
            },
        )
    };
    let font = (HEAD_FACE, px, 400);
    let ww = c.width(word, font);
    let x = right - key_w - gap - ww;
    c.text(x, mid, word, font, WHITE);
    x
}

/// The picture of `v` for an output `w` x `h`.
fn paint(v: &View, w: u32, h: u32) -> Option<(u32, u32, Vec<[u8; 4]>)> {
    if w < 64 || h < 36 {
        return None;
    }
    let mut c = Canvas::new(w, h, v.chinese)?;
    let k = (w as f32 / 1920.0).min(h as f32 / 1080.0);
    let geo = Geo { k, ox: (w as f32 - 1920.0 * k) / 2.0, oy: (h as f32 - 1080.0 * k) / 2.0, text: v.text };
    // The background: the plum gradient (darkest bottom left, lightest top right), see-through.
    {
        let alpha = (255.0 * (1.0 - f32::from(v.see) / 100.0)).round() as u8;
        let (fw, fh) = ((w.max(2) - 1) as f32, (h.max(2) - 1) as f32);
        let px = c.px();
        for y in 0..h as usize {
            let t = y as f32 / fh;
            let (l, r) = (mix_rgb(PLUM_TL, PLUM_BL, t), mix_rgb(PLUM_TR, PLUM_BR, t));
            for x in 0..w as usize {
                let col = mix_rgb(l, r, x as f32 / fw);
                let i = (y * w as usize + x) * 4;
                px[i..i + 4].copy_from_slice(&[col.2, col.1, col.0, alpha]);
            }
        }
    }
    let line_t = geo.s(1.5).max(1.0);
    let tab_font = (TITLE_FACE, geo.px(27.0), 400);
    let heading_font = (HEAD_FACE, geo.px(35.0), 400);
    let label_font = (BODY_FACE, geo.px(24.0), 400);
    let help_font = (BODY_FACE, geo.px(25.0), 400);
    let help_strong = (BODY_FACE, geo.px(25.0), 600);

    // The title and the tabs.
    c.text(geo.x(33.0), geo.y(45.0), &v.title, (TITLE_FACE, geo.px(37.0), 400), WHITE);
    // Tab bar: a narrow strip over the list's width, each tab a light see-through
    // block as wide as its name, slanted at both sides, the tab shown white with dark letters.
    // What does not fit is hidden, faded out where it begins; the strip slides so the tab shown
    // is in sight. The keys that turn the tabs at both ends.
    let (ty0, ty1) = (geo.y(77.0), geo.y(112.0));
    let tmid = (ty0 + ty1) / 2.0;
    let (key_l, key_r) = if v.pad { ("LB", "RB") } else { ("Q", "E") };
    let (room0, room1) = (geo.x(76.0), geo.x(985.0));
    let (pad_x, gap, slant, fade) = (geo.s(15.0), geo.s(6.0), geo.s(6.0), geo.s(56.0));
    let widths: Vec<f32> = v.tabs.iter().map(|n| c.width(n, tab_font) + 2.0 * pad_x).collect();
    let mut starts = Vec::with_capacity(widths.len());
    let mut x = 0.0;
    for wd in &widths {
        starts.push(x);
        x += wd + gap;
    }
    let row_len = x - gap;
    let room = room1 - room0;
    let shown_end = starts[v.tab] + widths[v.tab] + if v.tab + 1 < widths.len() { fade } else { 0.0 };
    let shift = (shown_end - room).max(0.0).min((row_len - room).max(0.0));
    // The strip's ground before the tabs: what hidden parts and the fade go back to.
    let (sx0, sx1) = (0u32, ((room1 + slant * 2.0 + geo.s(400.0)) as u32).min(w));
    let (sy0, sy1) = ((ty0.floor() as u32).saturating_sub(1), (ty1.ceil() as u32 + 1).min(h));
    let ground: Vec<[u8; 4]> = {
        let bits = c.px();
        (sy0..sy1)
            .flat_map(|y| (sx0..sx1).map(move |x| (x, y)))
            .map(|(x, y)| {
                let i = ((y * w + x) * 4) as usize;
                [bits[i], bits[i + 1], bits[i + 2], bits[i + 3]]
            })
            .collect()
    };
    for (i, name) in v.tabs.iter().enumerate() {
        let x0 = room0 + starts[i] - shift;
        let x1 = x0 + widths[i];
        if x1 <= room0 - slant || x0 >= room1 + slant {
            continue;
        }
        let active = i == v.tab;
        let (hh, s) = (ty1 - ty0, slant);
        // Both sides lean as "/": the bottom further left than the top.
        c.shape((x0 - s, ty0, x1 + s, ty1), WHITE, if active { 1.0 } else { 0.16 }, !active, |px, py| {
            let off = s * ((py - ty0) / hh - 0.5);
            (x0 - off - px).max(px - (x1 - off)).max(ty0 - py).max(py - ty1)
        });
        let tw = c.width(name, tab_font);
        c.text(x0 + (widths[i] - tw) / 2.0, tmid, name, tab_font, if active { INK } else { WHITE });
    }
    // Past the ends: the ground again; just inside an end with more hidden past it, a fade to it.
    let (hidden_l, hidden_r) = (shift > 0.5, row_len - shift > room + 0.5);
    {
        let out = c.px();
        for y in sy0..sy1 {
            for x in sx0..sx1 {
                let fx = x as f32 + 0.5;
                let back = if fx < room0 || fx > room1 {
                    1.0
                } else if hidden_r && fx > room1 - fade {
                    (fx - (room1 - fade)) / fade
                } else if hidden_l && fx < room0 + fade {
                    ((room0 + fade) - fx) / fade
                } else {
                    0.0
                };
                if back > 0.0 {
                    let g = ground[((y - sy0) * (sx1 - sx0) + (x - sx0)) as usize];
                    let (i, k) = (((y * w + x) * 4) as usize, back.min(1.0));
                    for b in 0..3 {
                        out[i + b] = (f32::from(out[i + b]) * (1.0 - k) + f32::from(g[b]) * k).round() as u8;
                    }
                    // GDI's letters leave the alpha at 0: the ground's is kept.
                    out[i + 3] = g[3].max(out[i + 3]);
                }
            }
        }
    }
    let right_key = (room0 + row_len.min(room) + geo.s(35.0)).min(room1 + geo.s(35.0));
    for (kname, kx) in [(key_l, geo.x(48.0)), (key_r, right_key)] {
        let kf = (HEAD_FACE, geo.px(19.0), 700);
        let kw = c.width(kname, kf);
        let (bw, bh) = ((kw + geo.s(12.0)).max(geo.s(30.0)), geo.s(22.0));
        c.rect(kx - bw / 2.0, tmid - bh / 2.0, kx + bw / 2.0, tmid + bh / 2.0, WHITE, 1.0, true);
        c.text(kx - kw / 2.0, tmid, kname, kf, INK);
    }

    // The list: rows always 68 high (the list scrolls), a heading 68 high with 30 before it.
    let (top, bottom): (f32, f32) = (171.0, 850.0);
    let mut ys: Vec<(f32, f32)> = Vec::with_capacity(v.lines.len());
    let mut y = top;
    for (i, l) in v.lines.iter().enumerate() {
        if matches!(l, Line::Heading(_)) && i > 0 {
            y += 30.0;
        }
        ys.push((y, y + 68.0));
        y += 68.0;
    }
    let content_end = y;
    let mut scroll: f32 = 0.0;
    if let Some(&(_, end)) = ys.get(v.picked) {
        let at = v.picked;
        let first = if at > 0 && matches!(v.lines[at - 1], Line::Heading(_)) { at - 1 } else { at };
        if end > bottom {
            scroll = end - bottom;
        }
        if ys[first].0 - scroll < top {
            scroll = ys[first].0 - top;
        }
    }
    scroll = scroll.clamp(0.0, (content_end - bottom).max(0.0));
    let (lx0, lx1): (f32, f32) = (33.0, 970.0);
    let arrow_right = 925.0;
    let yes_no = (t("menu.choice.on"), t("menu.choice.off"));
    let mut counter = (0, 0);
    for (i, (l, &(y0, y1))) in v.lines.iter().zip(&ys).enumerate() {
        if matches!(l, Line::Row { .. }) {
            counter.1 += 1;
            if i == v.picked {
                counter.0 = counter.1;
            }
        }
        let (y0, y1) = (y0 - scroll, y1 - scroll);
        if y0 < top - 0.5 || y1 > bottom + 0.5 {
            continue;
        }
        // A heading is not left at the foot without its first row.
        if matches!(l, Line::Heading(_)) && ys.get(i + 1).is_some_and(|&(_, next)| next - scroll > bottom + 0.5) {
            continue;
        }
        let mid = geo.y((y0 + y1) / 2.0);
        match l {
            Line::Heading(title) => c.text(geo.x(lx0), geo.y(y0 + 35.0), title, heading_font, WHITE),
            Line::Row { label, value, values, control, dim, pending } => {
                let picked = i == v.picked;
                let ink = if picked { INK } else if *dim { DIM } else { WHITE };
                if picked {
                    c.gradient(geo.x(lx0), geo.y(y0 + 2.0), geo.x(lx1), geo.y(y1 - 2.0), IVORY, LILAC);
                } else {
                    c.rect(geo.x(lx0), geo.y(y1) - line_t, geo.x(950.0), geo.y(y1), WHITE, 0.18, false);
                }
                if *pending {
                    c.disc(geo.x(lx0 + 7.0), mid, geo.s(3.5), PINK);
                }
                let label = c.fitted(label, label_font, geo.s(520.0));
                c.text(geo.x(lx0 + 16.0), mid, &label, label_font, ink);
                let label_end = geo.x(lx0 + 16.0) + c.width(&label, label_font);
                draw_control(&mut c, geo, *control, value, values, mid, arrow_right, picked, *dim, label_font, label_end, yes_no);
            }
        }
    }
    // Where the row picked is in the list, under it at the left: "17 / 24".
    if counter.0 > 0 {
        let (cf, cy) = ((BODY_FACE, geo.px(23.0), 400), geo.y(879.0));
        let here = counter.0.to_string();
        let rest = format!("  /  {}", counter.1);
        c.text(geo.x(lx0), cy, &here, cf, WHITE);
        let hw = c.width(&here, cf);
        c.text(geo.x(lx0) + hw, cy, &rest, cf, DIM);
    }
    // More above or below: a thin light bar at the list's right, as long as the part shown.
    let total = content_end - top;
    if total > bottom - top + 0.5 {
        let (bx0, bx1) = (geo.x(978.0), geo.x(985.0));
        let shown = (bottom - top) / total;
        let t0 = top + (bottom - top) * (scroll / total);
        let t1 = (t0 + (bottom - top) * shown).min(bottom);
        c.rect(bx0, geo.y(t0), bx1, geo.y(t1), WHITE, 0.3, true);
    }

    // The help on the right: the title level with the first heading, a pink line under it,
    // then the text 39 a line.
    let (hx0, hx1): (f32, f32) = (1182.0, 1869.0);
    let mut hy = top;
    c.text(geo.x(hx0), geo.y(hy + 35.0), &v.help_title, heading_font, WHITE);
    c.rect(geo.x(hx0), geo.y(hy + 63.0), geo.x(hx1), geo.y(hy + 63.0) + line_t, PINK, 0.9, true);
    hy += 109.0;
    let step = 39.0;
    for l in c.wrap(&v.help_text, help_font, geo.s(hx1 - hx0)) {
        c.text(geo.x(hx0), geo.y(hy), &l, help_font, WHITE);
        hy += step;
    }
    if v.options.len() > 1 {
        hy += 18.0;
        c.text(geo.x(hx0), geo.y(hy), &v.words.options, help_strong, WHITE);
        hy += 40.0;
        for (n, (o, current)) in v.options.iter().enumerate() {
            if hy > 960.0 {
                break;
            }
            if v.choosing == Some(n) {
                c.rect(geo.x(hx0), geo.y(hy - 19.0), geo.x(hx1), geo.y(hy + 19.0), WHITE, 0.25, true);
                c.rect(geo.x(hx0), geo.y(hy - 19.0), geo.x(hx0 + 6.0), geo.y(hy + 19.0), PINK, 0.9, true);
            }
            c.text(geo.x(hx0 + 26.0), geo.y(hy), o, if *current { help_strong } else { help_font }, if *current { IVORY } else { WHITE });
            hy += 38.0;
        }
    }
    if !v.notes.is_empty() {
        hy += 18.0;
        for note in &v.notes {
            // A line after a tab: plain help under the pink warning, in white.
            let (warn, plain) = note.split_once('\t').unwrap_or((note.as_str(), ""));
            for (part, ink, f) in [(warn, PINK, (BODY_FACE, geo.px(23.0), 400)), (plain, WHITE, help_font)] {
                for l in c.wrap(part, f, geo.s(hx1 - hx0)) {
                    if hy > 990.0 {
                        break;
                    }
                    c.text(geo.x(hx0), geo.y(hy), &l, f, ink);
                    hy += step;
                }
            }
        }
    }

    // The foot: what the menu says, and the buttons.
    let foot_mid = geo.y(1036.0);
    let foot_px = geo.px(30.0);
    let mut right = geo.x(1884.0);
    for (word, key) in v.words.buttons.iter().rev() {
        right = foot_button(&mut c, geo, right, foot_mid, word, *key, v.pad, foot_px);
        right -= geo.s(36.0);
    }
    if let Some(note) = &v.foot_note {
        let f = (BODY_FACE, geo.px(24.0), 400);
        let beside = right - geo.x(33.0);
        let (mid, room) = if c.width(note, f) <= beside { (foot_mid, beside) } else { (geo.y(990.0), geo.s(1851.0)) };
        let note = c.fitted(note, f, room);
        c.text(geo.x(33.0), mid, &note, f, PINK);
    }

    // Reset the tab? Over all of it.
    if v.ask_reset {
        c.rect(0.0, 0.0, w as f32, h as f32, (0x72, 0x3A, 0x60), 1.0, true);
        let big = (HEAD_FACE, geo.px(80.0), 400);
        let mut yy = 448.0;
        for l in c.wrap(&v.words.reset_title, big, geo.s(900.0)) {
            c.text(geo.x(480.0), geo.y(yy), &l, big, WHITE);
            yy += 86.0;
        }
        let ly = yy - 86.0 + 53.0;
        c.gradient(geo.x(480.0), geo.y(ly), geo.x(1130.0), geo.y(ly) + geo.s(2.0).max(1.0), PINK, mix_rgb(PINK, (0x72, 0x3A, 0x60), 0.8));
        let mut ty = ly + 45.0;
        for l in c.wrap(&v.words.reset_text, help_font, geo.s(620.0)) {
            c.text(geo.x(480.0), geo.y(ty), &l, help_font, WHITE);
            ty += 39.0;
        }
        let mut right = geo.x(1884.0);
        right = foot_button(&mut c, geo, right, foot_mid, &v.words.no, 'B', v.pad, foot_px);
        right -= geo.s(36.0);
        foot_button(&mut c, geo, right, foot_mid, &v.words.yes, 'A', v.pad, foot_px);
    }
    Some((w, h, c.finish()))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn untested_tabs() {
        assert_eq!(untested_tab("shadow_soft_shadows"), 1);
        assert_eq!(untested_tab("rt_local_shadows"), 1);
        assert_eq!(untested_tab("water_quality"), 3);
        assert_eq!(untested_tab("tex_lod_scale_hd"), 2);
        assert_eq!(untested_tab("lighting_quality"), 0);
    }

    #[test]
    fn f10_selects_ultrawide_output_size_for_next_start() {
        let mut state = super::super::MenuProbe::new().0;
        let resolution = state.opts.iter().position(|opt| opt.def.key == "resolution").unwrap();
        let (tab, row) = tabs(&state)
            .iter()
            .enumerate()
            .find_map(|(tab, section)| {
                rows(section).iter().position(|item| *item == Item::Opt(resolution)).map(|row| (tab, row))
            })
            .expect("resolution row in F10");
        state.menu.look.tab = tab;
        state.menu.look.row.resize(tab + 1, 0);
        state.menu.look.row[tab] = row;

        let choice = state.opts[resolution].def.choices.iter().position(|c| c.text == "5120x2160")
            .expect("5120x2160 choice in F10");
        struct TempDir(std::path::PathBuf);

        impl Drop for TempDir {
            fn drop(&mut self) {
                let _ = std::fs::remove_dir_all(&self.0);
            }
        }

        let dir = std::env::temp_dir().join(format!("larp-f10-resolution-{}", std::process::id()));
        std::fs::create_dir(&dir).unwrap();
        let dir = TempDir(dir);
        state.path = dir.0.join("settings.ini");

        act_on(&mut state, CONFIRM);
        assert_eq!(state.menu.look.choosing, Some(0));
        for _ in 0..=choice {
            act_on(&mut state, DOWN);
        }
        act_on(&mut state, CONFIRM);
        let saved = std::fs::read_to_string(&state.path).unwrap();

        let opt = &state.opts[resolution];
        assert_eq!(opt.display_text(opt.wanted), "5120x2160");
        assert_eq!(opt.running, None);
        assert!(matches!(opt.when(state.live), When::Start(_)));
        assert!(saved.lines().any(|line| line == "resolution = 5120x2160"));
    }

    #[test]
    fn controls_tab_includes_keyboard_driving_toggle() {
        let controls = LAYOUT
            .iter()
            .find(|(tab, _)| *tab == "look.tab.controls")
            .expect("controls tab");
        assert!(
            controls
                .1
                .iter()
                .any(|(_, items)| items.contains(&"*keyboard_driving"))
        );
    }

    fn sample(ask_reset: bool) -> View {
        let row = |label: &str, control| Line::Row {
            label: label.into(),
            value: "b".into(),
            values: vec!["a".into(), "b".into()],
            control,
            dim: false,
            pending: true,
        };
        View {
            chinese: false,
            title: "LARP SETTINGS".into(),
            tabs: (0..7).map(|i| format!("TAB NUMBER {i}")).collect(),
            tab: 5,
            lines: vec![Line::Heading("H".into()), row("one", Control::Choice), row("two", Control::Switch(true))],
            picked: 1,
            help_title: "T".into(),
            help_text: "some help text that wraps".into(),
            options: vec![("a".into(), true), ("b".into(), false)],
            choosing: None,
            notes: vec!["note\tplain".into()],
            foot_note: Some("pending".into()),
            pad: false,
            ask_reset,
            see: 20,
            text: 1.0,
            hover: None,
            scroll: 0.0,
            words: Words {
                options: "Options".into(),
                buttons: [('Y', "RESET ALL"), ('X', "RESET"), ('T', "TAB"), ('A', "SELECT"), ('B', "BACK")].map(|(k, w)| (w.to_owned(), k)),
                reset_title: "RESET?".into(),
                reset_text: "text".into(),
                yes: "YES".into(),
                no: "NO".into(),
            },
        }
    }

    #[test]
    fn paints() {
        for ask in [false, true] {
            let (w, h, px) = paint(&sample(ask), 1280, 720).expect("painted");
            assert_eq!(px.len(), (w * h) as usize);
            assert!(px.iter().any(|p| p[3] == 255));
        }
        // The background is see-through.
        let (_, _, px) = paint(&sample(false), 1280, 720).unwrap();
        assert!(px.iter().any(|p| p[3] == 204));
    }

    /// A picture of the look in `LARP_MENU_SHOT` (a .ppm file) for visual inspection.
    #[test]
    #[ignore = "writes a picture; run with LARP_MENU_SHOT"]
    fn look_picture() {
        let Some(path) = std::env::var_os("LARP_MENU_SHOT") else { return };
        let (w, h, px) = paint(&sample(false), 1920, 1080).unwrap();
        let mut ppm = format!("P6\n{w} {h}\n255\n").into_bytes();
        for p in px {
            ppm.extend_from_slice(&p[..3]);
        }
        std::fs::write(path, ppm).unwrap();
    }
}
