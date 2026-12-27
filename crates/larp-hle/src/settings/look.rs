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
//! the middle.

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
    /// VODKA 0.9.2's F10 header: title frame rate and VRAM sampled on demand.
    header_fps: Option<f32>,
    header_vram: Option<larp_overlay::Vram>,
    header_sampled: Option<std::time::Instant>,
}

/// A row of a tab: an option (an index into the state's) or one of its special rows.
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub(super) enum Item {
    Opt(usize),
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
    InvertY,
    WheelWeaponSwitch,
    PromptStyle,
    VehicleAutoCenter,
    SprintMode,
    NativeActions,
    AutoPadLayout,
    AircraftBumperYaw,
    AircraftTenkeyless,
    GasRamp,
}

const AIM_SENS_STEPS: &[f32] = &[
    0.0004, 0.0006, 0.0008, 0.0010, 0.0012, 0.0015, 0.0018, 0.0022, 0.0026, 0.0030, 0.0040, 0.0050, 0.0060,
];
const STICK_SENS_STEPS: &[f32] = &[0.045, 0.075, 0.100, 0.135, 0.175, 0.220, 0.280, 0.350];
/// Keyboard gas ramp choices in milliseconds, in the order of the stepper's names. 0 is off.
const GAS_RAMP_STEPS: [u16; 6] = [0, 300, 500, 700, 1000, 1500];

/// The step closest to the saved `GasRiseMs`, so a hand-edited value still shows a choice.
fn gas_ramp_index() -> usize {
    let saved = mnk::gas_rise_ms();
    GAS_RAMP_STEPS
        .iter()
        .enumerate()
        .skip(usize::from(saved != 0))
        .min_by_key(|(_, ms)| ms.abs_diff(saved))
        .map_or(0, |(i, _)| i)
}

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
        MnkId::InvertY => 2,
        MnkId::PromptStyle => 4,
        MnkId::VehicleAutoCenter => 3,
        MnkId::SprintMode => 4,
        MnkId::GasRamp => GAS_RAMP_STEPS.len(),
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
        MnkId::InvertY => usize::from(mnk::invert_y()),
        MnkId::PromptStyle => mnk::prompt_mode() as usize,
        MnkId::VehicleAutoCenter => mnk::vehicle_auto_center_mode() as usize,
        MnkId::WheelWeaponSwitch => usize::from(mnk::wheel_weapon_switch_enabled()),
        MnkId::SprintMode => mnk::sprint_mode() as usize,
        MnkId::NativeActions => usize::from(mnk::native_actions_enabled()),
        MnkId::AutoPadLayout => usize::from(mnk::auto_pad_layout_enabled()),
        MnkId::AircraftBumperYaw => usize::from(mnk::aircraft_bumper_yaw_enabled()),
        MnkId::AircraftTenkeyless => usize::from(mnk::aircraft_tenkeyless_enabled()),
        MnkId::GasRamp => gas_ramp_index(),
    }
}

fn mnk_default_index(id: MnkId) -> usize {
    match id {
        MnkId::AimSensitivity => nearest_step(AIM_SENS_STEPS, 0.0015),
        MnkId::StickSensitivity => nearest_step(STICK_SENS_STEPS, 0.135),
        MnkId::InvertY => 0,
        MnkId::PromptStyle => mnk::PromptMode::default() as usize,
        MnkId::VehicleAutoCenter => crate::vehicle::AutoCenterMode::default() as usize,
        MnkId::WheelWeaponSwitch | MnkId::NativeActions | MnkId::AutoPadLayout => 1,
        MnkId::SprintMode => mnk::SprintMode::default() as usize,
        MnkId::AircraftBumperYaw | MnkId::AircraftTenkeyless => 0,
        MnkId::GasRamp => 0,
    }
}

fn mnk_apply(s: &mut State, id: MnkId, to: usize) {
    let res = match id {
        MnkId::AimSensitivity => mnk::set_aim_sensitivity(AIM_SENS_STEPS[to.min(AIM_SENS_STEPS.len() - 1)]),
        MnkId::StickSensitivity => mnk::set_stick_sensitivity(STICK_SENS_STEPS[to.min(STICK_SENS_STEPS.len() - 1)]),
        MnkId::InvertY => mnk::set_invert_y(to != 0),
        MnkId::PromptStyle => mnk::set_prompt_mode(mnk::PromptMode::ALL[to.min(mnk::PromptMode::ALL.len() - 1)]),
        MnkId::VehicleAutoCenter => mnk::set_vehicle_auto_center_mode(
            crate::vehicle::AutoCenterMode::from_u8(to.min(2) as u8),
        ),
        MnkId::WheelWeaponSwitch => mnk::set_wheel_weapon_switch_enabled(to != 0),
        MnkId::SprintMode => mnk::set_sprint_mode(mnk::SprintMode::ALL[to.min(mnk::SprintMode::ALL.len() - 1)]),
        MnkId::NativeActions => mnk::set_native_actions_enabled(to != 0),
        MnkId::AutoPadLayout => mnk::set_auto_pad_layout(to != 0),
        MnkId::AircraftBumperYaw => mnk::set_aircraft_bumper_yaw_enabled(to != 0),
        MnkId::AircraftTenkeyless => mnk::set_aircraft_tenkeyless_enabled(to != 0),
        MnkId::GasRamp => mnk::set_gas_rise_ms(GAS_RAMP_STEPS[to.min(GAS_RAMP_STEPS.len() - 1)]),
    };
    if let Err(e) = res {
        s.menu.note = Some(e);
    }
}

fn mnk_words(id: MnkId) -> (&'static str, &'static str) {
    match id {
        MnkId::AimSensitivity => (t("controls.aim_sensitivity.label"), t("controls.aim_sensitivity.about")),
        MnkId::StickSensitivity => (t("controls.stick_sensitivity.label"), t("controls.stick_sensitivity.about")),
        MnkId::InvertY => (t("look.start.invert_y.label"), t("look.start.invert_y.about")),
        MnkId::PromptStyle => (t("look.start.prompts.label"), t("look.start.prompts.about")),
        MnkId::VehicleAutoCenter => (t("look.start.vehicle_auto_center.label"), t("look.start.vehicle_auto_center.about")),
        MnkId::WheelWeaponSwitch => (t("controls.wheel_switch.label"), t("controls.wheel_switch.about")),
        MnkId::SprintMode => (t("controls.sprint_mode.label"), t("controls.sprint_mode.about")),
        MnkId::NativeActions => (t("controls.native_actions.label"), t("controls.native_actions.about")),
        MnkId::AutoPadLayout => (t("controls.auto_pad_layout.label"), t("controls.auto_pad_layout.about")),
        MnkId::AircraftBumperYaw => (t("controls.aircraft_bumper_yaw.label"), t("controls.aircraft_bumper_yaw.about")),
        MnkId::AircraftTenkeyless => (t("controls.aircraft_tenkeyless.label"), t("controls.aircraft_tenkeyless.about")),
        MnkId::GasRamp => (t("controls.gas_ramp.label"), t("controls.gas_ramp.about")),
    }
}

fn mnk_choices(id: MnkId) -> Vec<String> {
    match id {
        MnkId::AimSensitivity => AIM_SENS_STEPS.iter().map(|v| format!("{v:.4}")).collect(),
        MnkId::StickSensitivity => STICK_SENS_STEPS.iter().map(|v| format!("{v:.3}")).collect(),
        MnkId::InvertY => vec![t("menu.choice.off").to_owned(), t("menu.choice.on").to_owned()],
        MnkId::PromptStyle => vec![
            t("menu.choice.auto").to_owned(),
            t("look.prompts.keys").to_owned(),
            "Xbox".to_owned(),
            "PlayStation".to_owned(),
        ],
        MnkId::VehicleAutoCenter => vec![
            t("menu.choice.off").to_owned(),
            t("menu.choice.auto").to_owned(),
            t("menu.choice.on").to_owned(),
        ],
        MnkId::SprintMode => vec![
            t("controls.sprint_mode.tap").to_owned(),
            t("controls.sprint_mode.hold_a").to_owned(),
            t("controls.sprint_mode.click").to_owned(),
            t("controls.sprint_mode.hold").to_owned(),
        ],
        MnkId::GasRamp => vec![
            t("menu.choice.off").to_owned(),
            "300 ms".to_owned(),
            "500 ms".to_owned(),
            "700 ms".to_owned(),
            "1000 ms".to_owned(),
            "1500 ms".to_owned(),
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
        "Graphics",
        &[
            ("Image quality", &["upscaler", "upscaler_mode", "+dlss_preset", "ray_reconstruction", "rr_preset", "upscaler_sharpener", "upscaler_sharpening"]),
            ("Smoothness and response", &["frame_generation", "frame_generator", "+mfg_unlocker", "reflex", "+frame_pacing"]),
            ("Detail", &["texture_detail", "texture_bias", "+aniso_16", "lod_scale", "imposter_quality", "reflection_quality", "crowd_density", "traffic_density"]),
            ("Shadows", &["+tiled_shadows", "+hair_tile_shadows", "shadow_smoothing"]),
            ("Effects", &["motion_blur", "+depth_of_field", "+vignette", "+aim_vignette", "+dark_edges", "+heat_haze"]),
            ("Frame Warp (Experimental)", &["frame_warp", "frame_warp_reach"]),
            ("Experimental", &["neural_rendering", "neural_rendering_scale", "neural_rendering_passes", "neural_rendering_style", "neural_rendering_strength", "neural_rendering_detail", "neural_rendering_local_tone", "neural_rendering_skin_detail", "neural_rendering_auto_mask", "neural_rendering_preset"]),
            ("Ray tracing", &["+rt_experimental", "+rt_ultra"]),
        ],
    ),
    (
        "Display",
        &[
            ("Screen", &["resolution", "display_mode", "+monitor", "frame_rate", "+vsync", "+no_tearing", "hud_placement", "hud_scale"]),
            ("Brightness and HDR", &["gamma", "exposure", "color_filter", "color_temperature", "+hdr", "hdr_peak_nits", "hdr_game_nits", "+hdr_paper_white", "hdr_tonemap"]),
            ("Camera", &["first_person"]),
            ("look.section.general", &["language", "+movies", "skip_start"]),
            ("Acquired content", &["+ultimate_edition", "+vice_city_pack"]),
        ],
    ),
    (
        "Controls",
        &[
            // Same mouse controls as VODKA's Controls tab: the native
            // AimSensitivity (radians per mouse count), weapon-wheel
            // sensitivity, Invert Y and wheel weapon switching. The old
            // multiplier-style "Mouse sensitivity" and inverse wheel toggle
            // are gone — they wrote the multiplier 1 straight into
            // AimSensitivity, which clamped to 0.05 rad/count (max speed).
            ("Mouse", &["*mnk_aim_sens", "*mnk_stick_sens", "*mnk_invert_y", "*mnk_wheel_switch"]),
            ("Keyboard", &["*mnk_sprint_mode", "*mnk_native_actions", "*mnk_auto_pad_layout", "*mnk_prompt_style"]),
            ("Driving", &["*keyboard_driving", "*mnk_vehicle_auto_center", "*mnk_gas_ramp"]),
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
        "Controller",
        &[
            ("Stick response", &["left_stick_sensitivity", "left_stick_curve", "right_stick_sensitivity", "right_stick_curve"]),
            ("DualSense Edge", &["controller_edge_left_paddle", "controller_edge_right_paddle", "controller_edge_left_fn", "controller_edge_right_fn"]),
            ("Buttons on foot", &["controller_remap_cross", "controller_remap_circle", "controller_remap_square", "controller_remap_triangle", "controller_remap_l1", "controller_remap_r1", "controller_remap_l2", "controller_remap_r2", "controller_remap_l3", "controller_remap_r3", "controller_remap_up", "controller_remap_down", "controller_remap_left", "controller_remap_right", "controller_remap_options", "controller_remap_touchpad_click"]),
            ("Buttons driving", &["controller_remap_drive_cross", "controller_remap_drive_circle", "controller_remap_drive_square", "controller_remap_drive_triangle", "controller_remap_drive_l1", "controller_remap_drive_r1", "controller_remap_drive_l2", "controller_remap_drive_r2", "controller_remap_drive_l3", "controller_remap_drive_r3", "controller_remap_drive_up", "controller_remap_drive_down", "controller_remap_drive_left", "controller_remap_drive_right", "controller_remap_drive_options", "controller_remap_drive_touchpad_click"]),
            ("Buttons boats", &["controller_remap_boat_cross", "controller_remap_boat_circle", "controller_remap_boat_square", "controller_remap_boat_triangle", "controller_remap_boat_l1", "controller_remap_boat_r1", "controller_remap_boat_l2", "controller_remap_boat_r2", "controller_remap_boat_l3", "controller_remap_boat_r3", "controller_remap_boat_up", "controller_remap_boat_down", "controller_remap_boat_left", "controller_remap_boat_right", "controller_remap_boat_options", "controller_remap_boat_touchpad_click"]),
            ("Buttons aircraft", &["controller_remap_fly_cross", "controller_remap_fly_circle", "controller_remap_fly_square", "controller_remap_fly_triangle", "controller_remap_fly_l1", "controller_remap_fly_r1", "controller_remap_fly_l2", "controller_remap_fly_r2", "controller_remap_fly_l3", "controller_remap_fly_r3", "controller_remap_fly_up", "controller_remap_fly_down", "controller_remap_fly_left", "controller_remap_fly_right", "controller_remap_fly_options", "controller_remap_fly_touchpad_click"]),
            ("Buttons drones", &["controller_remap_drone_cross", "controller_remap_drone_circle", "controller_remap_drone_square", "controller_remap_drone_triangle", "controller_remap_drone_l1", "controller_remap_drone_r1", "controller_remap_drone_l2", "controller_remap_drone_r2", "controller_remap_drone_l3", "controller_remap_drone_r3", "controller_remap_drone_up", "controller_remap_drone_down", "controller_remap_drone_left", "controller_remap_drone_right", "controller_remap_drone_options", "controller_remap_drone_touchpad_click"]),
        ],
    ),
    (
        "DualSense",
        &[
            ("Connection", &["controller_connection"]),
            ("Vibration and haptics", &["controller_vibration_strength", "controller_haptics_boost"]),
            ("Adaptive triggers", &["controller_trigger_strength", "controller_trigger_aim", "controller_trigger_shoot", "controller_trigger_brake", "controller_trigger_gas", "controller_trigger_stiffness"]),
            ("Light bar", &["controller_light_bar", "controller_light_bar_color", "controller_light_bar_jason", "controller_light_bar_lucia", "controller_wanted_stars"]),
            ("Touchpad", &["controller_touchpad", "controller_touchpad_sensitivity", "controller_touchpad_invert", "controller_swipe_up", "controller_swipe_down", "controller_swipe_left", "controller_swipe_right", "controller_swipe_up_hold", "controller_swipe_down_hold", "controller_swipe_left_hold", "controller_swipe_right_hold"]),
            ("Speaker", &["controller_speaker", "controller_speaker_volume", "controller_mute_button", "controller_speaker_phone", "controller_cop_scanner"]),
        ],
    ),
    (
        "Interface",
        &[
            ("look.section.menu", &["*export", "*import", "*restart"]),
            ("look.section.stats_f9", &["+panel_shown", "+perf_overlay", "+hide_pipeline_banner", "+panel_scale", "+panel_opacity", "+panel_offset_x", "+panel_offset_y"]),
            ("look.section.menu_f10", &["+menu_scale", "+menu_opacity"]),
        ],
    ),
    (
        "Advanced",
        &[
            ("Rendering", &["scaling_mode", "taa", "motion_blur_limit", "motion_blur_scale", "sync_interval"]),
            ("Shadows and ray tracing", &["directional_shadow_quality", "local_shadow_quality", "rt_directional_shadows", "rt_local_shadows", "rt_lod_light_shadows", "rt_dynamic_shadows", "bvh_quality", "directional_screen_space_shadow_quality", "world_height_shadow_quality", "shadow_alpha_shadow_quality", "shadow_alpha_tinted_shadows", "shadow_grass_shadows", "shadow_long_shadows", "shadow_particle_shadows", "shadow_soft_shadows"]),
            ("Lighting and fog", &["global_illumination_quality", "volumetrics_quality", "lighting_quality", "volumetrics_lighting_quality", "volumetrics_raymarch_resolution_unclamped", "alpha_transmission", "subsurface_scatter_quality", "lens_flares_screen_res_div_exponent", "timecycle_quality"]),
            ("Water and reflections", &["water_quality", "reflection_quality", "mirror_quality", "water_lighting_quality", "water_reflection_res_x", "water_reflection_res_y", "water_reflection_ssr", "water_simulation_quality", "water_surface_wave_sim_quality", "water_tessellation_quality", "ssro_sample_count"]),
            ("Textures and distance", &["grass_lod", "lod_scale", "tex_lod_scale_global", "tex_lod_scale_mat_high", "tex_lod_scale_mat_med", "tex_lod_scale_mat_low", "tex_lod_scale_buildings", "tex_lod_scale_objects", "tex_lod_scale_hd", "tex_lod_scale_orphan_hd", "tex_lod_scale_lod", "tex_lod_scale_slod1", "tex_lod_scale_slod2", "tex_lod_scale_slod3", "tex_lod_scale_slod4", "texture_streaming_quality", "max_tex_upgrades_per_frame", "manual_mip_bias", "decoration_resolution_shift", "small_cull_threshold", "imposter_quality", "sharpen_intensity"]),
            ("World, vehicles and people", &["particle_quality", "tree_quality", "vehicle_hd_count", "vehicle_lod_bias", "vehicle_max_texture_quality", "damage_models_enabled", "ped_max_texture_quality", "ped_prop_max_texture_quality", "weapon_max_texture_quality", "hair_gpu_memory_budget", "hair_simulation_quality", "fur_display_quality", "tree_tessellation_enabled", "tessellation", "pom_quality", "decal_quality", "deepsurface_quality", "map_msaa", "vrs_enabled", "async_compute_enabled", "transfer_queues_enabled", "desired_fps", "graphics_quality_preset"]),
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
fn opt_active_text(s: &State, key: &str) -> Option<String> {
    let o = s.opts.iter().find(|o| o.def.key == key)?;
    let idx = o.wanted.or(o.running)?;
    o.def.choices.get(idx).map(|c| c.text.trim().to_ascii_lowercase())
}

fn start_active_val(s: &State, key: &str) -> Option<&'static str> {
    let i = super::extra::start(key)?;
    let at = super::extra::current(s, i);
    super::extra::STARTS[i].values.get(at).map(|(v, _)| *v)
}

fn item_visible(s: &State, k: &str) -> bool {
    match k {
        "gamma" => start_active_val(s, "hdr") != Some("on"),
        // VODKA hides the title's own render scale while DLSS/FSR/XeSS
        // supersamples instead of the title's TAAU pass.
        "scaling_mode" => !upscaler_on(s),
        "+hdr_auto" | "+hdr_paper_white" | "hdr_game_nits" | "hdr_peak_nits" | "hdr_tonemap" | "+hdr_max_nits" => {
            start_active_val(s, "hdr") == Some("on")
        }
        "neural_rendering_scale"
        | "neural_rendering_passes"
        | "neural_rendering_style"
        | "neural_rendering_strength"
        | "neural_rendering_detail"
        | "neural_rendering_local_tone"
        | "neural_rendering_skin_detail"
        | "neural_rendering_auto_mask"
        | "neural_rendering_preset" => opt_active_text(s, "neural_rendering").as_deref() == Some("on"),
        "frame_warp_reach" => opt_active_text(s, "frame_warp").as_deref() == Some("on"),
        "rr_preset" => {
            matches!(opt_active_text(s, "upscaler").as_deref(), None | Some("default" | "dlss" | "dlss-rr"))
                && s.opts.iter().find(|o| o.def.key == "upscaler").is_some_and(rr_on)
        }
        "ray_reconstruction" | "+dlss_preset" => {
            matches!(opt_active_text(s, "upscaler").as_deref(), None | Some("default" | "dlss" | "dlss-rr"))
        }
        "+rt_ultra" => start_active_val(s, "rt_experimental") == Some("on"),
        "motion_blur_scale" | "motion_blur_limit" => opt_active_text(s, "motion_blur").as_deref() == Some("on"),
        "upscaler_mode" | "upscaler_sharpener" | "upscaler_sharpening" => {
            opt_active_text(s, "upscaler").as_deref() != Some("off")
        }
        "frame_generator" | "+mfg_unlocker" => opt_active_text(s, "frame_generation").as_deref() != Some("off"),
        _ => true,
    }
}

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
                            let visible = item_visible(s, k);
                            if k == "*heap" {
                                return visible.then_some(Item::Heap);
                            }
                            if k == "*restart" {
                                return visible.then_some(Item::Restart);
                            }
                            if k == "*export" {
                                return visible.then_some(Item::Export);
                            }
                            if k == "*import" {
                                return visible.then_some(Item::Import);
                            }
                            if k == "*keyboard_driving" {
                                return visible.then_some(Item::KeyboardDriving);
                            }
                            if k == "*mnk_aim_sens" {
                                return visible.then_some(Item::Mnk(MnkId::AimSensitivity));
                            }
                            if k == "*mnk_stick_sens" {
                                return visible.then_some(Item::Mnk(MnkId::StickSensitivity));
                            }
                            if k == "*mnk_invert_y" {
                                return visible.then_some(Item::Mnk(MnkId::InvertY));
                            }
                            if k == "*mnk_prompt_style" {
                                return visible.then_some(Item::Mnk(MnkId::PromptStyle));
                            }
                            if k == "*mnk_vehicle_auto_center" {
                                return visible.then_some(Item::Mnk(MnkId::VehicleAutoCenter));
                            }
                            if k == "*mnk_wheel_switch" {
                                return visible.then_some(Item::Mnk(MnkId::WheelWeaponSwitch));
                            }
                            if k == "*mnk_sprint_mode" {
                                return visible.then_some(Item::Mnk(MnkId::SprintMode));
                            }
                            if k == "*mnk_native_actions" {
                                return visible.then_some(Item::Mnk(MnkId::NativeActions));
                            }
                            if k == "*mnk_auto_pad_layout" {
                                return visible.then_some(Item::Mnk(MnkId::AutoPadLayout));
                            }
                            if k == "*mnk_aircraft_bumper_yaw" {
                                return visible.then_some(Item::Mnk(MnkId::AircraftBumperYaw));
                            }
                            if k == "*mnk_aircraft_tenkeyless" {
                                return visible.then_some(Item::Mnk(MnkId::AircraftTenkeyless));
                            }
                            if k == "*mnk_gas_ramp" {
                                return visible.then_some(Item::Mnk(MnkId::GasRamp));
                            }
                            if k == "*mnk_reset_defaults" {
                                return visible.then_some(Item::ResetBindings);
                            }
                            if let Some(bind_key) = k.strip_prefix('@') {
                                return visible
                                    .then(|| mnk::CONTROLS.iter().position(|c| c.key == bind_key).map(Item::Bind))
                                    .flatten();
                            }
                            if let Some(key) = k.strip_prefix('+') {
                                return visible
                                    .then(|| super::extra::start(key).map(Item::Start))
                                    .flatten();
                            }
                            if k == "ray_reconstruction" {
                                return visible
                                    .then(|| {
                                        find("upscaler")
                                            .filter(|&o| s.opts[o].def.page == Page::Picture)
                                            .map(Item::RayReconstruction)
                                    })
                                    .flatten();
                            }
                            let o = find(k).filter(|&o| {
                                s.opts[o].def.page != Page::Untested
                                    || *name == "Advanced"
                                    || matches!(k, "lod_scale" | "imposter_quality" | "reflection_quality")
                            })?;
                            placed[o] = true;
                            visible.then_some(Item::Opt(o))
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
            if let Some(adv) = tabs.iter_mut().find(|t| t.name == "Advanced" || t.name == "look.tab.advanced") {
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
    if ru {
        match key {
            "Image quality" => return "Апскейлинг",
            "Smoothness and response" => return "Генерация кадров и задержка",
            "Frame Warp (Experimental)" => return "Frame Warp (Reflex 2)",
            "Experimental" => return "Нейронный рендеринг (DLSS 5)",
            "Screen" => return "Экран и частота кадров",
            "Brightness and HDR" => return "HDR",
            "Memory" => return "Память и кэш",
            "Acquired content" => return t("look.section.acquired"),
            _ => {}
        }
    }
    match key {
        "Display" => t("look.tab.display"),
        "Graphics" if ru => "Графика",
        "Controls" => t("look.tab.controls"),
        "Key bindings" => t("look.tab.key_bindings"),
        "Interface" => t("look.tab.interface"),
        "Game" => t("look.tab.game"),
        "Advanced" if ru => "Дополнительно",
        "Memory" => t("look.tab.memory"),
        "Screen" if ru => "Экран",
        "Brightness and HDR" if ru => "Яркость и HDR",
        "Camera" => t("look.section.camera"),
        "Acquired content" => "Acquired content",
        "Image quality" => t("look.section.image"),
        "Smoothness and response" if ru => "Плавность и отклик",
        "Frame Warp (Experimental)" => t("look.section.frame_warp_exp"),
        "Detail" => t("look.section.detail"),
        "Shadows" if ru => "Тени",
        "Effects" if ru => "Эффекты",
        "Ray tracing" if ru => "Трассировка лучей",
        "Experimental" if ru => "Экспериментально",
        "Mouse" => t("look.section.mouse"),
        "Stick response" => t("look.section.stick_response"),
        "DualSense Edge" => t("look.section.dualsense_edge"),
        "Buttons on foot" => t("look.section.buttons_on_foot"),
        "Buttons driving" => t("look.section.buttons_driving"),
        "Buttons boats" => t("look.section.buttons_boats"),
        "Buttons aircraft" => t("look.section.buttons_aircraft"),
        "Buttons drones" => t("look.section.buttons_drones"),
        "Connection" => t("look.section.connection"),
        "Vibration and haptics" => t("look.section.vibration_haptics"),
        "Adaptive triggers" => t("look.section.adaptive_triggers"),
        "Light bar" => t("look.section.light_bar"),
        "Touchpad" => t("look.section.touchpad"),
        "Speaker" => t("look.section.speaker"),
        "Keyboard" if ru => "Клавиатура",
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
    let named = |text: &str| opt.def.choices.iter().position(|c| c.text == text);
    if let Some(idx) = match opt.def.key {
        // Layer options whose default is inherited rather than a matching
        // choice still need a real value to carry the "default" badge.
        "language" => opt
            .def
            .choices
            .iter()
            .position(|c| c.text.eq_ignore_ascii_case(larp_core::i18n::language())),
        "rr_mode" => named("performance"),
        "upscaler_mode" => {
            let default = f64::from(larp_gpu::dlss::default_scale(larp_gpu::console::current()));
            opt.def.choices.iter().position(|c| (c.value - default).abs() < 1e-4)
        }
        "texture_bias" => named("crisp"),
        "hdr_tonemap" => named("renodrt"),
        "hdr_peak_nits" => named("display"),
        "hdr_game_nits" => named("200"),
        _ => None,
    } {
        return Some(idx);
    }
    // Title-owned settings are mapped by their captured title value above.
    // Before that first capture, use the first real choice rather than
    // showing a separate "default" member in the list.
    (!opt.def.choices.is_empty()).then_some(0)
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

/// Numeric ranges that VODKA 0.9.2 draws as sliders, plus Tachyon's numeric
/// HDR tuning rows (which live in Tachyon's older settings catalogue).
/// Curation matters: frame rate, sync interval, motion blur limits, texture
/// upgrade counts and the like remain stepper lists, while gamma, exposure,
/// colour filter, densities, distances and controller strengths slide.
const SLIDER_OPTIONS: &[&str] = &[
    "upscaler_sharpening",
    "crowd_density",
    "traffic_density",
    "color_filter",
    "color_temperature",
    "shadow_smoothing",
    "neural_rendering_scale",
    "neural_rendering_strength",
    "neural_rendering_detail",
    "neural_rendering_local_tone",
    "gamma",
    "hud_scale",
    "frame_warp_reach",
    "left_stick_sensitivity",
    "right_stick_sensitivity",
    "scaling_mode",
    "hdr_peak_nits",
    "hdr_game_nits",
    "hdr_vignette",
    "hdr_black_floor",
    "hdr_exposure",
    "hdr_highlights",
    "hdr_shadows",
    "hdr_contrast",
    "hdr_saturation",
    "hdr_highlight_saturation",
    "hdr_blowout",
    "hdr_hue_correction",
    "hdr_grade_strength",
    "hdr_white_clip",
    "hdr_blowout_restoration",
    "hdr_saturation_correction",
    "hdr_grade_hue_correction",
    "hdr_dither",
    "grass_lod",
    "lod_scale",
    "tex_lod_scale_global",
    "tex_lod_scale_mat_high",
    "tex_lod_scale_mat_med",
    "tex_lod_scale_mat_low",
    "tex_lod_scale_buildings",
    "tex_lod_scale_objects",
    "tex_lod_scale_hd",
    "tex_lod_scale_orphan_hd",
    "tex_lod_scale_lod",
    "tex_lod_scale_slod1",
    "tex_lod_scale_slod2",
    "tex_lod_scale_slod3",
    "tex_lod_scale_slod4",
    "sharpen_intensity",
    "vehicle_hd_count",
];

/// At least five numeric choices, with at most one non-numeric ("off").
fn numeric_choices(opt: &super::Opt) -> bool {
    let choices = opt.def.choices;
    let numbers = choices
        .iter()
        .filter(|c| c.text.trim_end_matches('%').parse::<f64>().is_ok())
        .count();
    numbers >= 5 && numbers + 1 >= choices.len()
}

fn slider_option(opt: &super::Opt) -> bool {
    opt.def.key != "resolution"
        && (SLIDER_OPTIONS.contains(&opt.def.key)
            || (opt.def.page == Page::Controller && numeric_choices(opt)))
}

fn opt_display_idx(opt: &super::Opt, idx: Option<usize>) -> Option<usize> {
    if opt.def.key == "upscaler"
        && idx.is_some_and(|i| opt.def.choices.get(i).is_some_and(|c| c.text == "dlss-rr"))
    {
        return opt.def.choices.iter().position(|c| c.text == "dlss");
    }
    idx
}

/// One step through the same value list the picker shows. Options with a
/// concrete default live in the list at that index; options without one get
/// the leading synthetic "default" entry (None) that the picker shows.
fn cycle_pick(opt: &super::Opt, wanted: super::Pick, back: bool) -> super::Pick {
    if let Some(default_idx) = default_choice_idx(opt) {
        let count = opt_choice_count(opt);
        let now = opt_display_idx(opt, wanted).unwrap_or(default_idx);
        let next = if back {
            (now + count - 1) % count
        } else {
            (now + 1) % count
        };
        if next == default_idx { None } else { Some(next) }
    } else {
        let count = opt_choice_count(opt) + 1;
        let now = menu::index(opt_display_idx(opt, wanted));
        let next = if back { (now + count - 1) % count } else { (now + 1) % count };
        menu::pick(next)
    }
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
        Item::Heap => {
            let now = super::extra::asked().or(super::extra::heap().flatten());
            Some((super::extra::HEAPS.len(), super::extra::HEAPS.iter().position(|&mb| Some(mb) == now).unwrap_or(0)))
        }
        Item::Start(i) if !super::extra::fixed(i) => Some((super::extra::STARTS[i].values.len(), super::extra::current(s, i))),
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
    // Choosing from the row's list: up and down move, Enter takes, back/left/right leaves.
    if let Some(k) = s.menu.look.choosing {
        let Some((n, _)) = list.get(at).and_then(|i| values_of(s, i)) else {
            s.menu.look.choosing = None;
            return;
        };
        if act & (PREV_PAGE | NEXT_PAGE) != 0 {
            s.menu.look.choosing = None;
        } else if act & UP != 0 {
            s.menu.look.choosing = Some((k + n - 1) % n);
            return;
        } else if act & DOWN != 0 {
            s.menu.look.choosing = Some((k + 1) % n);
            return;
        } else if act & CONFIRM != 0 {
            s.menu.look.choosing = None;
            set_to(s, list[at], k);
            return;
        } else {
            if act & (BACK | LEFT | RIGHT) != 0 {
                s.menu.look.choosing = None;
            }
            return;
        }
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
        let new_tab = (tab + n - 1) % n;
        s.menu.look.tab = new_tab;
        s.menu.look.scroll.resize(n, 0.0);
        let sv = build_settings_view(&view(s));
        s.menu.look.scroll[new_tab] = sv.scroll_to(sv.selected);
    } else if act & NEXT_PAGE != 0 {
        let new_tab = (tab + 1) % n;
        s.menu.look.tab = new_tab;
        s.menu.look.scroll.resize(n, 0.0);
        let sv = build_settings_view(&view(s));
        s.menu.look.scroll[new_tab] = sv.scroll_to(sv.selected);
    } else if act & RESET_ALL != 0 {
        s.menu.look.ask_reset = true;
    } else if act & (LEFT | RIGHT | CONFIRM | RESET) != 0 {
        if act & CONFIRM != 0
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
                let is_slider = matches!(
                    super::extra::STARTS[i].key,
                    "panel_scale" | "menu_scale" | "menu_opacity" | "panel_opacity" | "panel_offset_x" | "panel_offset_y"
                );
                let to = if act & RESET != 0 {
                    super::extra::default_of(&super::extra::STARTS[i])
                } else if is_slider {
                    if act & LEFT != 0 {
                        now.saturating_sub(1)
                    } else if act & RIGHT != 0 {
                        (now + 1).min(n.saturating_sub(1))
                    } else {
                        now
                    }
                } else if back {
                    (now + n - 1) % n
                } else {
                    (now + 1) % n
                };
                if to != now {
                    super::extra::set(s, i, to);
                    sync_menu_scale_pct(s);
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
                        let next = cycle_pick(&s.opts[o], s.opts[o].wanted, back);
                        menu::change(s, o, next);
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
    Row {
        label: String,
        value: String,
        values: Vec<String>,
        control: Control,
        dim: bool,
        environment: bool,
        pending: bool,
        /// Controller remap rows show this button drawn as a picture.
        pad: Option<u8>,
    },
}

/// The button a remap row belongs to when its value is still the title's
/// default. The key suffix is the button's place among the 16 pad pictures.
fn controller_remap_source(key: &str) -> Option<usize> {
    const BUTTONS: [(&str, u8); 16] = [
        ("_cross", 0), ("_circle", 1), ("_square", 2), ("_triangle", 3),
        ("_l1", 4), ("_r1", 5), ("_l2", 6), ("_r2", 7), ("_l3", 8), ("_r3", 9),
        ("_up", 10), ("_down", 11), ("_left", 12), ("_right", 13),
        ("_options", 14), ("_touchpad_click", 15),
    ];
    BUTTONS.iter().find(|(suffix, _)| key.ends_with(suffix)).map(|&(_, button)| usize::from(button))
}

/// What the picture shows, read from the state under its lock, so that the
/// painting (at the present) needs nothing of it.
#[derive(Clone)]
struct View {
    tabs: Vec<String>,
    tab: usize,
    fps: Option<f32>,
    vram: Option<larp_overlay::Vram>,
    lines: Vec<Line>,
    picked: usize,
    help_title: String,
    help_text: String,
    options: Vec<(String, bool)>,
    /// The option the cursor is on while a value is chosen from the list.
    pub(super) choosing: Option<usize>,
    notes: Vec<String>,
    foot_note: Option<String>,
    ask_reset: bool,
    /// What the pointer is hovering over.
    hover: Option<larp_overlay::settings::Target>,
    /// Persistent pixel scroll offset for the active tab.
    scroll: f32,
    words: Words,
}

/// The look's own words in the language shown.
#[derive(Clone)]
struct Words {
    reset_text: String,
}

fn upper(text: &str, chinese: bool) -> String {
    if chinese { text.to_owned() } else { text.to_uppercase() }
}

fn heap_name(mb: Option<u32>) -> String {
    match mb {
        Some(mb) => format!("{mb} MiB"),
        None => format!("512 MiB ({})", t("look.heap.driver_default")),
    }
}

fn view(s: &State) -> View {
    let chinese = larp_core::i18n::language().starts_with("zh");
    let tabs = tabs(s);
    let tab = s.menu.look.tab.min(tabs.len() - 1);
    let list = rows(&tabs[tab]);
    let at = s.menu.look.row.get(tab).copied().unwrap_or(0).min(list.len().saturating_sub(1));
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
                Item::Export => Line::Row {
                    label: t("look.share.export.label").to_owned(),
                    value: t("look.share.export.value").to_owned(),
                    values: vec![t("look.share.export.value").to_owned()],
                    control: Control::Choice,
                    dim: false,
                    pending: false,
                environment: false,
                pad: None,
                },
                Item::Import => Line::Row {
                    label: t("look.share.import.label").to_owned(),
                    value: t("look.share.import.value").to_owned(),
                    values: vec![t("look.share.import.value").to_owned()],
                    control: Control::Choice,
                    dim: false,
                    pending: false,
                environment: false,
                pad: None,
                },
                Item::Restart => Line::Row {
                    label: t("look.restart.label").to_owned(),
                    value: t("look.restart.value").to_owned(),
                    values: vec![t("look.restart.value").to_owned()],
                    control: Control::Choice,
                    dim: false,
                    pending: false,
                environment: false,
                pad: None,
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
                        environment: false,
                        pad: None,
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
                        MnkId::SprintMode | MnkId::GasRamp | MnkId::PromptStyle | MnkId::VehicleAutoCenter => {
                            Control::Choice
                        }
                        MnkId::WheelWeaponSwitch
                        | MnkId::NativeActions
                        | MnkId::AutoPadLayout
                        | MnkId::AircraftBumperYaw
                        | MnkId::AircraftTenkeyless
                        | MnkId::InvertY => Control::Switch(at != 0),
                    };
                    Line::Row {
                        label: label.to_owned(),
                        value,
                        values: choices,
                        control,
                        dim: false,
                        pending: false,
                    environment: false,
                    pad: None,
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
                    environment: false,
                    pad: None,
                    }
                }
                Item::ResetBindings => Line::Row {
                    label: t("controls.reset_defaults.label").to_owned(),
                    value: t("controls.reset_defaults.value").to_owned(),
                    values: vec![t("controls.reset_defaults.value").to_owned()],
                    control: Control::Choice,
                    dim: false,
                    pending: false,
                environment: false,
                pad: None,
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
                        environment: opt.env.is_some(),
                        pad: None,
                    }
                }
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
                    environment: false,
                    pad: None,
                    }
                }
                Item::Start(i) => {
                    let o = &super::extra::STARTS[i];
                    let at = super::extra::current(s, i);
                    let fixed = super::extra::fixed(i);
                    let pending = !fixed && !super::extra::live(o) && start_changed(s, o);
                    pending_any |= pending;
                    let values: Vec<String> = o.values.iter().map(|v| super::extra::name(v.1).to_owned()).collect();
                    let off_on = o.values.len() == 2 && o.values.iter().all(|v| v.1.starts_with("menu.choice.o"));
                    let label_key = format!("look.start.{}.label", o.key);
                    let label = larp_core::i18n::lookup(&label_key)
                        .unwrap_or_else(|| match o.key {
                            "depth_of_field" => "Depth of field",
                            "dark_edges" => "Dark screen edges",
                            "heat_haze" => "Heat haze",
                            "mixed_input" => "Mixed input",
                            "movies" => "Skip intro movies",
                            "ultimate_edition" => "Ultimate Edition",
                            "vice_city_pack" => "Vice City Pack",
                            _ => t(&label_key),
                        })
                        .to_owned();
                    let is_slider = matches!(
                        o.key,
                        "panel_scale"
                            | "menu_scale"
                            | "menu_opacity"
                            | "panel_opacity"
                            | "panel_offset_x"
                            | "panel_offset_y"
                            | "hdr_paper_white"
                    );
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
                        environment: fixed,
                        pending,
                    pad: None,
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
                            environment: true,
                        pad: None,
                        },
                        None => {
                            let choice_len = opt_choice_count(opt);
                            let values: Vec<String> = std::iter::once(opt.display_text(None))
                                .chain((0..choice_len).map(|i| opt.display_text(Some(i))))
                                .collect();
                            let texts: Vec<&str> = opt.def.choices.iter().map(|c| c.text).collect();
                            let is_slider = slider_option(opt);
                            let control = if texts == ["off", "on"] {
                                let on = opt.wanted.or(opt.running) == Some(1);
                                Control::Switch(on)
                            } else if is_slider && !opt.def.choices.is_empty() {
                                Control::Slider(slider_fraction_for(opt))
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
                            let pad = if opt.def.key.starts_with("controller_remap_") {
                                shown
                                    .or_else(|| controller_remap_source(opt.def.key))
                                    .and_then(|i| u8::try_from(i).ok())
                            } else {
                                None
                            };
                            Line::Row { label, value, values, control, dim: unused(s, opt), pending, environment: false, pad }
                        }
                    }
                }
            });
        }
    }
    let (help_title, help_text, options, mut notes) = match list.get(at) {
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
            let mut notes = if matches!(o.key, "graphics_preset" | "depth_of_field" | "mixed_input")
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
                    "movies" => "Skip intro movies",
                    "ultimate_edition" => "Ultimate Edition",
                    "vice_city_pack" => "Vice City Pack",
                    _ => t(&label_key),
                })
                .to_owned();
            let about = larp_core::i18n::lookup(&about_key)
                .unwrap_or_else(|| match o.key {
                    "depth_of_field" => "Toggles depth of field blur passes live (LARP_DOF).",
                    "dark_edges" => "The screen-edge darkening gradient in post-processing (LARP_DARK_EDGES).",
                    "heat_haze" => "Shimmer above hot roads and engines (LARP_HEAT_HAZE).",
                    "mixed_input" => "Uses controller and keyboard/mouse together; off lets an active controller take over (LARP_MIXED_INPUT).",
                    "movies" => "Skips the startup movies. Takes effect at the next start.",
                    "ultimate_edition" => "Marks the Ultimate Edition as owned for the next start.",
                    "vice_city_pack" => "Marks the Vice City Pack as owned for the next start.",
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
                        if j == super::extra::default_of(o) {
                            name.push_str("\x00default");
                        }
                        (name, j == at)
                    })
                    .collect(),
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
        tabs: tabs.iter().map(|t_| tr_label(t_.name).to_owned()).collect(),
        tab,
        fps: s.menu.look.header_fps,
        vram: s.menu.look.header_vram.clone(),
        lines,
        picked,
        help_title: upper(&help_title, chinese),
        help_text,
        options,
        choosing: s.menu.look.choosing,
        notes,
        foot_note,
        ask_reset: s.menu.look.ask_reset,
        hover: s.menu.look.hover,
        scroll: s.menu.look.scroll.get(tab).copied().unwrap_or(0.0),
        words: Words {
            reset_text: t("look.reset.text").to_owned(),
        },
    }
}

fn opt_of<'a>(s: &'a State, key: &str) -> Option<&'a super::Opt> {
    s.opts.iter().find(|o| o.def.key == key)
}

fn slider_fraction_for(opt: &super::Opt) -> f32 {
    let idx = opt_display_idx(opt, opt.wanted.or(opt.running))
        .or_else(|| default_choice_idx(opt))
        .unwrap_or(0);
    if opt.def.choices.len() > 1 {
        (idx as f32 / (opt.def.choices.len() - 1) as f32).clamp(0.0, 1.0)
    } else {
        0.0
    }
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
    let _ = sync_menu_scale_for_show(s);
    let v = view(s);
    larp_gpu::overlay::show_painted(Arc::new(move |w, h| paint_overlay(&v, w, h)));
    true
}

/// A repaint requested by a mouse drag must keep the geometry the slider was
/// grabbed in. Applying menu_scale here would move the slider out from under
/// the pointer on every value change. Other sliders (menu opacity) stay live.
fn sync_menu_scale_for_show(s: &State) -> bool {
    if s.menu.look.drag_slider.is_some() {
        sync_menu_opacity_pct(s);
        false
    } else {
        sync_menu_scale_pct(s);
        true
    }
}

fn start_changed(s: &State, o: &super::extra::Start) -> bool {
    let Some(applied) = &s.menu.applied_values else {
        return false;
    };
    start_value_changed(applied.get(o.key).map(String::as_str), menu::value(s, o.key).as_deref())
}

fn start_value_changed(applied: Option<&str>, saved: Option<&str>) -> bool {
    applied != saved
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
                environment,
                pending,
                pad,
            } => {
                let ov_control = if let Some(button) = pad {
                    use crate::modules::gameinput;
                    let look = if gameinput::playstation_pad_present() || !gameinput::xinput_pad_present() {
                        larp_overlay::pad::PadLook::PlayStation
                    } else {
                        larp_overlay::pad::PadLook::Xbox
                    };
                    OvControl::Pad { buttons: vec![*button], look }
                } else {
                    match control {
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
                    }
                };
                let tag = if *pending {
                    Some(Tag {
                        text: t("look.tag.next_start").into(),
                        warn: false,
                    })
                } else if *environment {
                    Some(Tag {
                        text: t("look.tag.environment").into(),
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
        fps: v.fps,
        vram: v.vram.clone(),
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
static MENU_SCALE_PCT: std::sync::atomic::AtomicU32 = std::sync::atomic::AtomicU32::new(80);
static MENU_OPACITY_PCT: std::sync::atomic::AtomicU32 = std::sync::atomic::AtomicU32::new(100);

pub(super) fn push_menu_wheel(delta: i32) {
    MENU_WHEEL.fetch_add(delta, std::sync::atomic::Ordering::Relaxed);
}

#[cfg(test)]
pub(super) fn take_menu_wheel_for_test() -> i32 {
    MENU_WHEEL.swap(0, std::sync::atomic::Ordering::AcqRel)
}

fn sync_menu_scale_pct(s: &State) {
    let pct = super::extra::STARTS
        .iter()
        .position(|o| o.key == "menu_scale")
        .and_then(|i| super::extra::STARTS[i].values.get(super::extra::current(s, i)))
        .and_then(|(v, _)| v.parse::<u32>().ok())
        .unwrap_or(80)
        .clamp(80, 100);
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
    let pct = MENU_SCALE_PCT.load(std::sync::atomic::Ordering::Relaxed).clamp(80, 100) as f32 / 100.0;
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

/// F10 (or the pad chord) just opened the menu while the player may still be
/// holding the fire button. Never turn that held button into a click or drag
/// on whatever happens to be under the cursor when the menu appears. Keep the
/// latch down until the first mouse poll sees the button released.
pub(super) fn opened(s: &mut State) {
    // A wheel movement while closed (or just before the menu appeared) must
    // not scroll the first frame of the next opening.
    MENU_WHEEL.store(0, std::sync::atomic::Ordering::Release);
    s.menu.look.mouse_down = true;
    s.menu.look.hover = None;
    s.menu.look.drag_slider = None;
    s.menu.look.drag_scrollbar = false;
    s.menu.look.header_fps = None;
    s.menu.look.header_vram = None;
    s.menu.look.header_sampled = None;
}

/// Refresh the F10 header at most twice a second, from frame starts rather
/// than presents (VODKA 0.9.2's on-demand `settings_stats`). Returns true
/// when the shown numbers changed so the overlay repaints.
fn sample_header_stats(s: &mut State) -> bool {
    if s.menu.look
        .header_sampled
        .is_some_and(|at| at.elapsed() < std::time::Duration::from_millis(500))
    {
        return false;
    }
    let (fps, vram) = larp_gpu::overlay::perf::settings_stats();
    let changed = s.menu.look.header_fps != fps || s.menu.look.header_vram != vram;
    s.menu.look.header_fps = fps;
    s.menu.look.header_vram = vram;
    s.menu.look.header_sampled = Some(std::time::Instant::now());
    changed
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
        let stats_changed = sample_header_stats(s);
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
        let v = view(s);
        let sv = build_settings_view(&v);
        s.menu.look.scroll[tab] = sv.scroll;

        let clicked = lbtn && !s.menu.look.mouse_down;
        if s.menu.look.choosing.is_some() {
            // While a dropdown list is open, it owns all mouse hover, click, and wheel input
            // so background rows never highlight or scroll underneath it.
            let choice_hit = sv.choice_at(pt);
            let hover_was_some = s.menu.look.hover.take().is_some();
            if rbtn {
                s.menu.look.choosing = None;
                s.menu.look.mouse_down = lbtn;
                return true;
            }
            if clicked {
                if let Some(k) = choice_hit {
                    s.menu.look.choosing = Some(k);
                    act_on(s, CONFIRM);
                } else {
                    s.menu.look.choosing = None;
                }
                s.menu.look.mouse_down = lbtn;
                return true;
            }
            let mut choice_changed = false;
            if let Some(k) = choice_hit
                && s.menu.look.choosing != Some(k)
            {
                s.menu.look.choosing = Some(k);
                choice_changed = true;
            }
            if wheel_delta != 0 && !sv.choices.is_empty() {
                let n = sv.choices.len();
                let cur = s.menu.look.choosing.unwrap_or(0).min(n - 1);
                let next = if wheel_delta > 0 {
                    cur.saturating_sub(1)
                } else {
                    (cur + 1).min(n - 1)
                };
                if next != cur {
                    s.menu.look.choosing = Some(next);
                    choice_changed = true;
                }
            }
            s.menu.look.mouse_down = lbtn;
            return hover_was_some || choice_changed;
        }

        if wheel_delta != 0 {
            let max_scroll = sv.scroll_most();
            let notches = (wheel_delta as f32 / 120.0).clamp(-6.0, 6.0);
            let step_px = if notches.abs() > 0.01 { notches * 72.0 } else { wheel_delta.signum() as f32 * 72.0 };
            let cur_scroll = s.menu.look.scroll[tab];
            let next_scroll = (cur_scroll - step_px).clamp(0.0, max_scroll);
            if (next_scroll - cur_scroll).abs() > 0.1 {
                s.menu.look.scroll[tab] = next_scroll;
                wheel_changed = true;
            }
        }

        let target = if dx >= 0.0
            && dy >= 0.0
            && dx <= larp_overlay::settings::SIZE.width
            && dy <= larp_overlay::settings::SIZE.height
        {
            sv.target(pt)
        } else {
            None
        };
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
                            if matches!(v.lines.get(r), Some(Line::Row { control: Control::Choice, .. })) {
                                act_on(s, CONFIRM);
                            } else {
                                act_on(s, LEFT);
                            }
                            return true;
                        }
                    }
                    Target::Next(r) => {
                        if let Some(idx) = row_index_of(r) {
                            s.menu.look.row[tab] = idx;
                            if matches!(v.lines.get(r), Some(Line::Row { control: Control::Choice, .. })) {
                                act_on(s, CONFIRM);
                            } else {
                                act_on(s, RIGHT);
                            }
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
        wheel_changed || hover_changed || scale_changed || release_scale_changed || stats_changed
    }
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

        let choice = state.opts[resolution].def.choices.iter().position(|c| c.text == "5120x1440")
            .expect("5120x1440 choice in F10");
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
        for _ in 0..choice {
            act_on(&mut state, DOWN);
        }
        act_on(&mut state, CONFIRM);
        let saved = std::fs::read_to_string(&state.path).unwrap();

        let opt = &state.opts[resolution];
        assert_eq!(opt.display_text(opt.wanted), "5120x1440");
        assert_eq!(opt.running, None);
        assert!(matches!(opt.when(state.live), When::Start(_)));
        assert!(saved.lines().any(|line| line == "resolution = 5120x1440"));
    }

    #[test]
    fn controls_tab_includes_keyboard_driving_toggle() {
        let controls = LAYOUT
            .iter()
            .find(|(tab, _)| *tab == "Controls")
            .expect("controls tab");
        assert!(
            controls
                .1
                .iter()
                .any(|(_, items)| items.contains(&"*keyboard_driving"))
        );
    }

    #[test]
    fn every_layout_key_is_backed() {
        let state = super::super::MenuProbe::new().0;
        for (tab, sections) in LAYOUT {
            for (section, keys) in *sections {
                for &k in *keys {
                    if let Some(sk) = k.strip_prefix('+') {
                        assert!(
                            super::super::extra::STARTS.iter().any(|s| s.key == sk),
                            "missing STARTS entry for {k} in {tab}/{section}"
                        );
                    } else if let Some(bk) = k.strip_prefix('@') {
                        assert!(
                            mnk::CONTROLS.iter().any(|c| c.key == bk),
                            "missing mnk::CONTROLS entry for {k} in {tab}/{section}"
                        );
                    } else if k.starts_with('*') || k == "ray_reconstruction" {
                        continue;
                    } else {
                        assert!(
                            state.opts.iter().any(|o| o.def.key == k),
                            "missing SETTINGS entry for {k} in {tab}/{section}"
                        );
                    }
                }
            }
        }
    }

    #[test]
    fn changed_non_live_start_value_is_pending_only_while_it_differs() {
        assert!(super::start_value_changed(Some("on"), Some("off")));
        assert!(super::start_value_changed(None, Some("off")));
        assert!(!super::start_value_changed(None, None));
        assert!(!super::start_value_changed(Some("on"), Some("on")));
    }

    #[test]
    fn every_f10_setting_has_a_concrete_default_choice() {
        let mut missing = Vec::new();
        for def in larp_game::settings::SETTINGS {
            let opt = super::super::Opt {
                def,
                wanted: None,
                running: None,
                queued: None,
                title: None,
                env: None,
            };
            if super::default_choice_idx(&opt).is_none() {
                missing.push(def.key);
            }
        }
        assert!(missing.is_empty(), "settings still need a synthetic default entry: {missing:?}");
    }

    #[test]
    fn cycling_upscaler_mode_reaches_native_without_a_phantom_default() {
        let def = larp_game::settings::SETTINGS.iter().find(|s| s.key == "upscaler_mode").unwrap();
        let opt = super::super::Opt { def, wanted: Some(4), running: None, queued: None, title: None, env: None };
        // Native is choice 0, never the inherited Auto default: treating it as
        // the default made selecting it write None and leave the old scale.
        assert_eq!(def.choices[0].text, "native");
        assert_ne!(super::default_choice_idx(&opt), Some(0));
        // Ultra performance (last) wraps straight to native (first), and back.
        assert_eq!(super::cycle_pick(&opt, Some(5), false), Some(0));
        assert_eq!(super::cycle_pick(&opt, Some(0), true), Some(5));
        assert_eq!(super::cycle_pick(&opt, Some(0), false), Some(1));
    }

    #[test]
    fn opening_the_menu_swallows_a_mouse_button_held_from_play() {
        let mut state = super::super::MenuProbe::new().0;
        state.menu.look.mouse_down = false;
        state.menu.look.drag_slider = Some(0);
        state.menu.look.drag_scrollbar = true;

        assert!(super::menu::step(&mut state, super::menu::TOGGLE, false, &[0x79]));

        assert!(state.menu.open);
        assert!(state.menu.look.mouse_down, "the held fire button must not count as a click");
        assert!(state.menu.look.drag_slider.is_none());
        assert!(!state.menu.look.drag_scrollbar);
    }

    #[test]
    fn an_active_slider_drag_does_not_apply_a_new_menu_scale_mid_gesture() {
        let mut state = super::super::MenuProbe::new().0;
        state.menu.look.drag_slider = Some(0);
        assert!(!super::sync_menu_scale_for_show(&state), "menu scale must wait for mouse release");
        state.menu.look.drag_slider = None;
        assert!(super::sync_menu_scale_for_show(&state), "menu scale applies after release");
    }

    #[test]
    fn numeric_ranges_are_sliders_while_discrete_lists_stay_choices() {
        let state = super::super::MenuProbe::new().0;
        let option = |key: &str| {
            state
                .opts
                .iter()
                .find(|o| o.def.key == key)
                .unwrap_or_else(|| panic!("missing setting {key}"))
        };
        // VODKA 0.9.2 slides numeric ranges such as gamma, exposure, colour
        // filter, densities/distance and controller strengths.
        for key in ["gamma", "hdr_exposure", "color_filter", "color_temperature", "crowd_density", "controller_vibration_strength"] {
            assert!(slider_option(option(key)), "{key} should be a slider");
        }
        // Discrete choices and the few numeric lists VODKA keeps as steppers
        // remain lists.
        for key in ["frame_rate", "motion_blur_limit", "sync_interval", "controller_connection", "resolution"] {
            assert!(!slider_option(option(key)), "{key} should stay a list");
        }
    }

    #[test]
    fn controls_mouse_has_the_native_aim_settings_without_the_legacy_multiplier() {
        let mouse = LAYOUT
            .iter()
            .flat_map(|(_, sections)| sections.iter())
            .find(|(title, _)| *title == "Mouse")
            .map(|(_, keys)| *keys)
            .expect("Mouse section");
        assert!(mouse.contains(&"*mnk_aim_sens"));
        assert!(mouse.contains(&"*mnk_stick_sens"));
        assert!(mouse.contains(&"*mnk_invert_y"));
        assert!(mouse.contains(&"*mnk_wheel_switch"));
        // The legacy multiplier wrote 1 straight into AimSensitivity, which
        // clamped to 0.05 rad/count (maximum speed). VODKA has no such row.
        assert!(!mouse.contains(&"+sensitivity"));
        assert!(!mouse.contains(&"+wheel_invert"));
        let controls = LAYOUT.iter().find(|(name, _)| *name == "Controls").expect("Controls tab").1;
        let all: Vec<&str> = controls.iter().flat_map(|(_, keys)| keys.iter().copied()).collect();
        for native in ["*mnk_prompt_style", "*mnk_vehicle_auto_center", "*keyboard_driving", "*mnk_gas_ramp"] {
            assert!(all.contains(&native), "{native}");
        }
        for legacy in ["+prompts", "+vehicle_auto_center", "+controls", "+mixed_input", "+adaptive_keys"] {
            assert!(!all.contains(&legacy), "{legacy}");
        }
    }

    #[test]
    fn controller_remap_rows_index_the_sixteen_pad_pictures() {
        for (i, suffix) in [
            "cross", "circle", "square", "triangle", "l1", "r1", "l2", "r2",
            "l3", "r3", "up", "down", "left", "right", "options", "touchpad_click",
        ].iter().enumerate() {
            assert_eq!(super::controller_remap_source(&format!("controller_remap_{suffix}")), Some(i), "{suffix}");
            assert_eq!(super::controller_remap_source(&format!("controller_remap_drive_{suffix}")), Some(i), "{suffix}");
        }
        assert_eq!(super::controller_remap_source("controller_remap_drone_cross"), Some(0));
        assert_eq!(super::controller_remap_source("frame_warp"), None);
    }

    #[test]
    fn slider_fraction_uses_default_choice_when_unset() {
        let make_opt = |key: &str| {
            let def = larp_game::settings::SETTINGS
                .iter()
                .find(|s| s.key == key)
                .unwrap_or_else(|| panic!("missing setting {key}"));
            super::super::Opt {
                def,
                title: None,
                env: None,
                running: None,
                wanted: None,
                queued: None,
            }
        };
        let vib = make_opt("controller_vibration_strength");
        assert!((super::slider_fraction_for(&vib) - 1.0).abs() < 1e-6);

        let temp = make_opt("color_temperature");
        assert!((super::slider_fraction_for(&temp) - 0.5).abs() < 1e-6);

        let exposure = make_opt("exposure");
        assert!((super::slider_fraction_for(&exposure) - 0.5).abs() < 1e-6);

        let smooth = make_opt("shadow_smoothing");
        assert!((super::slider_fraction_for(&smooth) - 0.0).abs() < 1e-6);
    }

}
