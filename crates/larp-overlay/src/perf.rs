//! The F9 performance panel: compact, or with everything.

use crate::canvas::Picture;
use crate::geometry::Size;
use crate::theme::Theme;
use crate::{Limiter, Vram};

mod styled;

/// The face of the F9 performance panel: small (`LumenMini`), medium (`Lumen`),
/// or full (`LumenFull`), chosen with `LARP_PERF_STYLE`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum PerfStyle {
    LumenMini,
    #[default]
    Lumen,
    LumenFull,
}

impl PerfStyle {
    pub fn from_setting(value: &str) -> Self {
        match value.trim().to_ascii_lowercase().as_str() {
            "lumen-mini" | "mini" | "lumen-min" | "small" => Self::LumenMini,
            "lumen-full" | "full" => Self::LumenFull,
            _ => Self::Lumen,
        }
    }

    pub fn name(self) -> &'static str {
        match self {
            Self::LumenMini => "lumen-mini",
            Self::Lumen => "lumen",
            Self::LumenFull => "lumen-full",
        }
    }
}

#[derive(Debug, Clone, PartialEq, Default)]
pub struct PerfView {
    /// The version of the running executable.
    pub version: String,
    /// The title's own frames a second, over the last second.
    pub fps: Option<f32>,
    pub frame_ms: Option<f32>,
    /// The last frames' times in milliseconds, oldest first.
    pub frames_ms: Vec<f32>,
    /// What reaches the screen while frame generation runs.
    pub frame_generation: Option<FrameGeneration>,
    /// The size rendered at and the size put out.
    pub render: Option<([u32; 2], [u32; 2])>,
    pub lows: Option<Lows>,
    /// In the compact panel only memory problems are handed over.
    pub limiter: Option<Limiter>,
    /// Everything else; `None` draws the compact panel.
    pub full: Option<Box<Full>>,
}

/// The last minute's slowest frames, as frame times.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Lows {
    pub one_percent_ms: f32,
    pub tenth_percent_ms: f32,
    pub longest_ms: f32,
}

/// Estimated from the presents.
#[derive(Debug, Clone, PartialEq)]
pub struct FrameGeneration {
    pub backend: String,
    pub ratio: f32,
    pub fps: f32,
}

#[derive(Debug, Clone, PartialEq, Default)]
pub struct Full {
    pub gpu_percent: Option<f32>,
    pub gpu_temp_c: Option<u32>,
    pub copied_mb: Option<f32>,
    pub cpu: Option<Cpu>,
    pub cpu_temp_c: Option<u32>,
    pub ram: u64,
    /// Physical memory of the PC, for the RAM bar; 0 if not known.
    pub ram_total: u64,
    pub vram: Option<Vram>,
    /// The PC's memory shared with the card: used and budget.
    pub shared: Option<(u64, u64)>,
    pub frame_warp: Option<FrameWarp>,
    pub pipelines: Pipelines,
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Cpu {
    /// Of all processors, in percent: this process and the whole PC.
    pub own: f32,
    pub pc: f32,
    /// Of one processor.
    pub busiest_thread: Option<f32>,
}

#[derive(Debug, Clone, PartialEq)]
pub enum FrameWarp {
    Active { input_age_ms: f32, gpu_ms: f32, degrees: f32 },
    /// "Ready", or why it does not run.
    Note { text: String, problem: bool },
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub struct Pipelines {
    pub ready: u64,
    pub making: u64,
    pub queued: u64,
}

impl PerfView {
    pub fn draw_styled(&self, style: PerfStyle, _theme: &Theme, scale: f32, opacity: u32) -> Picture {
        styled::draw(self, style, scale, opacity)
    }

    /// The size the panel will take when drawn as `style`.
    pub fn styled_size(&self, style: PerfStyle) -> Size {
        let _ = self;
        styled::size(style)
    }
}
