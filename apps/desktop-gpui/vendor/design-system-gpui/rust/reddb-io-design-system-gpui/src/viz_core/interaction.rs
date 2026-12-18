use super::viewport::Viewport;
use serde::{Deserialize, Serialize};

/// Renderer-agnostic motion level mirror.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum VizMotionLevel {
    Calm,
    #[default]
    Tactile,
    Expressive,
    Playful,
}

/// Data-visualization motion policy derived from global `MotionLevel`.
#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct VizMotionPolicy {
    /// Whether high-frequency streaming points interpolate or snap immediately.
    #[serde(alias = "streaming_interpolation")]
    pub streaming_interpolation: bool,
    /// Duration (ms) for morphing graph/chart layouts on filter or layout change (`0` on Calm).
    #[serde(alias = "layout_morph_ms")]
    pub layout_morph_ms: u32,
    /// Opacity applied to non-focused nodes/series during 1-hop focus dimming.
    #[serde(alias = "focus_dim_opacity")]
    pub focus_dim_opacity: f32,
    /// Whether pan/zoom camera applies gentle deceleration inertia.
    #[serde(alias = "pan_inertia")]
    pub pan_inertia: bool,
}

impl VizMotionPolicy {
    pub const fn for_level(level: VizMotionLevel) -> Self {
        match level {
            VizMotionLevel::Calm => Self {
                streaming_interpolation: false,
                layout_morph_ms: 0,
                focus_dim_opacity: 0.35,
                pan_inertia: false,
            },
            VizMotionLevel::Tactile => Self {
                streaming_interpolation: false,
                layout_morph_ms: 180,
                focus_dim_opacity: 0.25,
                pan_inertia: true,
            },
            VizMotionLevel::Expressive => Self {
                streaming_interpolation: true,
                layout_morph_ms: 260,
                focus_dim_opacity: 0.20,
                pan_inertia: true,
            },
            VizMotionLevel::Playful => Self {
                streaming_interpolation: true,
                layout_morph_ms: 320,
                focus_dim_opacity: 0.18,
                pan_inertia: true,
            },
        }
    }
}

/// Canonical lifecycle state rendered by `VizFrame` across Svelte, React, and GPUI.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum VizState {
    #[default]
    Ready,
    Loading,
    Empty,
    Error,
    Truncated,
}

/// Unified interaction protocol shared by charts, timelines, heatmaps, and graphs.
#[derive(Clone, Debug, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct VizInteraction {
    #[serde(alias = "hovered_id")]
    pub hovered_id: Option<String>,
    #[serde(alias = "selected_ids")]
    pub selected_ids: Vec<String>,
    #[serde(alias = "brush_range")]
    pub brush_range: Option<(f64, f64)>,
    pub viewport: Viewport,
}

/// Analytical Y-axis scale mode toggled in `VizFrame` and charts.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum VizScaleMode {
    #[default]
    Linear,
    Log,
    Normalized,
}

/// Density-adaptive visualization chrome profile driven by global `Density`.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum VizDensityTier {
    Tiny,
    Compact,
    #[default]
    Comfortable,
    Spacious,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum VizLegendPlacement {
    Hidden,
    #[serde(rename = "inline-header", alias = "inlineheader")]
    InlineHeader,
    Bottom,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct VizDensityProfile {
    #[serde(alias = "show_axes")]
    pub show_axes: bool,
    #[serde(alias = "show_grid")]
    pub show_grid: bool,
    #[serde(alias = "show_stats_footer")]
    pub show_stats_footer: bool,
    pub legend: VizLegendPlacement,
    #[serde(alias = "max_ticks")]
    pub max_ticks: usize,
}

impl VizDensityProfile {
    pub const fn for_tier(tier: VizDensityTier) -> Self {
        match tier {
            VizDensityTier::Tiny => Self {
                show_axes: false,
                show_grid: false,
                show_stats_footer: false,
                legend: VizLegendPlacement::Hidden,
                max_ticks: 2,
            },
            VizDensityTier::Compact => Self {
                show_axes: true,
                show_grid: true,
                show_stats_footer: false,
                legend: VizLegendPlacement::InlineHeader,
                max_ticks: 4,
            },
            VizDensityTier::Comfortable => Self {
                show_axes: true,
                show_grid: true,
                show_stats_footer: true,
                legend: VizLegendPlacement::Bottom,
                max_ticks: 5,
            },
            VizDensityTier::Spacious => Self {
                show_axes: true,
                show_grid: true,
                show_stats_footer: true,
                legend: VizLegendPlacement::Bottom,
                max_ticks: 7,
            },
        }
    }
}

/// Semantic tone for reference lines, threshold bands, and event annotations.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum VizAnnotationTone {
    #[default]
    Neutral,
    Info,
    Success,
    Warning,
    Danger,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct VizReferenceLine {
    pub id: String,
    pub value: f64,
    pub label: String,
    pub tone: VizAnnotationTone,
    pub dashed: bool,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct VizThresholdBand {
    pub id: String,
    pub from: f64,
    pub to: f64,
    pub label: String,
    pub tone: VizAnnotationTone,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct VizEventAnnotation {
    pub id: String,
    pub x: f64,
    pub label: String,
    pub tone: VizAnnotationTone,
}

/// Pinned anchor point for Pin A -> Compare B inspection.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct VizPinnedPoint {
    pub x: f64,
    pub y: f64,
    pub label: String,
    #[serde(alias = "series_id", skip_serializing_if = "Option::is_none")]
    pub series_id: Option<String>,
}

/// Delta between a pinned anchor `A` and hovered point `B`.
#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct VizComparisonDelta {
    #[serde(alias = "delta_y")]
    pub delta_y: f64,
    #[serde(alias = "percent_change")]
    pub percent_change: Option<f64>,
    #[serde(alias = "delta_x")]
    pub delta_x: f64,
}

pub fn compute_comparison_delta(a: &VizPinnedPoint, b_x: f64, b_y: f64) -> VizComparisonDelta {
    comparison_delta(b_x - a.x, a.y, b_y)
}

fn comparison_delta(delta_x: f64, anchor_y: f64, b_y: f64) -> VizComparisonDelta {
    let delta_y = b_y - anchor_y;
    let percent_change = if anchor_y.abs() > 1e-9 {
        Some((delta_y / anchor_y.abs()) * 100.0)
    } else {
        None
    };
    VizComparisonDelta {
        delta_y,
        percent_change,
        delta_x,
    }
}

impl VizPinnedPoint {
    /// Share the instant only. Missing samples never fall back to the source chart's units.
    pub fn compare_in_series(
        &self,
        current_x: f64,
        sample: impl Fn(f64) -> Option<f64>,
    ) -> Option<VizComparisonDelta> {
        let y = sample(self.x).filter(|v| v.is_finite())?;
        let current_y = sample(current_x).filter(|v| v.is_finite())?;
        Some(comparison_delta(current_x - self.x, y, current_y))
    }
}

impl VizScaleMode {
    /// Project the value using the same signed log and percent-change conventions as the web.
    pub fn transform(self, value: f64, baseline: Option<f64>) -> f64 {
        if !value.is_finite() {
            return value;
        }
        match self {
            Self::Linear => value,
            Self::Log => value.signum() * (1.0 + value.abs()).log10(),
            Self::Normalized => {
                let base = baseline.filter(|v| v.abs() > 1e-9).unwrap_or(1.0);
                (value - base) / base.abs() * 100.0
            }
        }
    }
}

/// Shared multi-chart coordination state inside a `VizSyncGroup`.
#[derive(Clone, Debug, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct VizSyncState {
    #[serde(alias = "hover_x")]
    pub hover_x: Option<f64>,
    #[serde(alias = "brush_range")]
    pub brush_range: Option<(f64, f64)>,
    #[serde(alias = "focused_series")]
    pub focused_series: Option<String>,
    #[serde(alias = "selected_category")]
    pub selected_category: Option<String>,
    #[serde(alias = "pinned_point")]
    pub pinned_point: Option<VizPinnedPoint>,
    #[serde(alias = "scale_mode")]
    pub scale_mode: VizScaleMode,
}

/// JSON snapshot exchanged with the portable JS store. The web source identifier
/// is transient metadata, distinct from the GPUI store's local ElementId.
#[derive(Clone, Debug, Default, PartialEq, Serialize, Deserialize)]
pub struct VizSyncSnapshot {
    #[serde(flatten)]
    pub state: VizSyncState,
    #[serde(rename = "hoverSource", alias = "hover_source")]
    pub hover_source: Option<String>,
}

impl VizSyncState {
    /// Set an absolute category from a filter or graph node. Returns whether it changed.
    pub fn set_category(&mut self, category: Option<&str>) -> bool {
        if self.selected_category.as_deref() == category {
            return false;
        }
        self.selected_category = category.map(str::to_owned);
        true
    }

    /// A second activation of the same slice, mark or legend clears it.
    pub fn toggle_category(&mut self, category: &str) {
        let next = (self.selected_category.as_deref() != Some(category)).then_some(category);
        self.set_category(next);
    }

    /// Keep measured timestamps inside the inclusive window shared by a dashboard.
    pub fn includes_time(&self, timestamp: f64) -> bool {
        timestamp.is_finite()
            && self
                .brush_range
                .is_none_or(|(start, end)| (start..=end).contains(&timestamp))
    }

    /// Normalize a zoom window and skip invalid or repeated notifications.
    pub fn set_brush_range(&mut self, range: Option<(f64, f64)>) -> bool {
        let range = match range {
            Some((a, b)) if (b - a).is_finite() && a != b => Some((a.min(b), a.max(b))),
            Some(_) => return false,
            None => None,
        };
        if range == self.brush_range {
            return false;
        }
        self.brush_range = range;
        true
    }

    /// The owner supplies the configured scale when clearing transient interaction state.
    pub fn reset_all(&mut self, initial_scale: VizScaleMode) {
        *self = Self {
            scale_mode: initial_scale,
            ..Self::default()
        };
    }
}

/// Resolves vertical overlaps for direct end-of-line series labels within `[min_y, max_y]`.
pub fn solve_label_collisions(targets: &[f64], min_gap: f64, min_y: f64, max_y: f64) -> Vec<f64> {
    if targets.is_empty() {
        return Vec::new();
    }
    let gap = min_gap.max(1.0);
    let mut order: Vec<(usize, f64)> = targets.iter().copied().enumerate().collect();
    order.sort_by(|a, b| a.1.total_cmp(&b.1));

    let mut ys: Vec<f64> = order.iter().map(|(_, y)| y.clamp(min_y, max_y)).collect();
    for i in 1..ys.len() {
        if ys[i] - ys[i - 1] < gap {
            ys[i] = ys[i - 1] + gap;
        }
    }
    if let Some(last) = ys.last().copied() {
        if last > max_y {
            let overflow = last - max_y;
            for y in &mut ys {
                *y -= overflow;
            }
            for i in (1..ys.len()).rev() {
                if ys[i] - ys[i - 1] < gap {
                    ys[i - 1] = ys[i] - gap;
                }
            }
        }
    }
    let mut result = vec![0.0; targets.len()];
    for ((orig_idx, _), y) in order.into_iter().zip(ys.into_iter()) {
        result[orig_idx] = y.clamp(min_y, max_y);
    }
    result
}

/// Compact SI/IEC/duration/percent unit formatting for tabular numeric readouts.
#[derive(Clone, Copy, Debug, Eq, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum CompactUnit {
    Number,
    Bytes,
    #[serde(rename = "duration-ms", alias = "durationms")]
    DurationMs,
    Percent,
}

// The portable JS formatter uses Math.round for whole units (ties toward +∞).
// Adding zero also avoids displaying "-0" for small negative values.
fn whole(value: f64) -> f64 {
    if value.fract() == -0.5 {
        value.ceil() + 0.0
    } else {
        value.round() + 0.0
    }
}

// JS toFixed rounds exact decimal ties away from zero. Rust's formatter
// rounds to even. Test the binary fraction before multiplying by 10 or 100:
// a float is exactly halfway at n decimal places iff x * 2^n is a half
// integer (the remaining factor 5^n is odd). This avoids turning a nearby
// value such as 2.675 into a false tie through floating-point multiplication.
fn fixed(value: f64, places: usize) -> String {
    let fraction = value.fract().abs();
    if (fraction * (1 << places) as f64).fract() == 0.5 {
        let digits = (fraction * 10_f64.powi(places as i32)).round() as u32;
        return format!("{:.0}.{digits:0places$}", value.trunc());
    }
    format!("{:.places$}", value + 0.0)
}

pub fn format_compact_number(value: f64, unit: CompactUnit) -> String {
    if !value.is_finite() {
        return "—".to_string();
    }
    match unit {
        CompactUnit::Percent => format!("{}%", fixed(value, 1)),
        CompactUnit::DurationMs => {
            let abs = value.abs();
            if abs < 1.0 {
                format!("{:.0}µs", whole(value * 1000.0))
            } else if abs < 1000.0 {
                format!("{}ms", fixed(value, 1))
            } else if abs < 60_000.0 {
                format!("{}s", fixed(value / 1000.0, 2))
            } else {
                format!("{}m", fixed(value / 60_000.0, 1))
            }
        }
        CompactUnit::Bytes => {
            let units = ["B", "KiB", "MiB", "GiB", "TiB"];
            let mut v = value;
            let mut idx = 0;
            while v.abs() >= 1024.0 && idx + 1 < units.len() {
                v /= 1024.0;
                idx += 1;
            }
            if idx == 0 {
                format!("{:.0} B", whole(v))
            } else {
                format!("{} {}", fixed(v, 1), units[idx])
            }
        }
        CompactUnit::Number => {
            let abs = value.abs();
            if abs >= 1_000_000_000.0 {
                format!("{}B", fixed(value / 1_000_000_000.0, 2))
            } else if abs >= 1_000_000.0 {
                format!("{}M", fixed(value / 1_000_000.0, 2))
            } else if abs >= 1_000.0 {
                format!("{}k", fixed(value / 1_000.0, 1))
            } else if (value - value.round()).abs() < 1e-6 {
                format!("{:.0}", whole(value))
            } else {
                fixed(value, 2)
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn label_collision_solver_separates_overlapping_labels() {
        let solved = solve_label_collisions(&[50.0, 52.0, 54.0], 14.0, 10.0, 200.0);
        assert!(solved[1] - solved[0] >= 13.99);
        assert!(solved[2] - solved[1] >= 13.99);
    }

    #[test]
    fn comparison_delta_computes_exact_percent() {
        let pin = VizPinnedPoint {
            x: 10.0,
            y: 40.0,
            label: "10:00".into(),
            series_id: Some("p95".into()),
        };
        let d = compute_comparison_delta(&pin, 20.0, 50.0);
        assert!((d.delta_y - 10.0).abs() < 1e-6);
        assert!((d.percent_change.unwrap() - 25.0).abs() < 1e-6);
    }

    #[test]
    fn category_zoom_and_reset_are_scoped_to_one_group() {
        let mut engines = VizSyncState::default();
        let shards = VizSyncState::default();
        assert!(engines.set_category(Some("sql")));
        assert!(!engines.set_category(Some("sql")));
        engines.toggle_category("sql");
        assert!(engines.selected_category.is_none());
        engines.toggle_category("vector");
        assert!(engines.set_brush_range(Some((9.0, 2.0))));
        assert!(!engines.set_brush_range(Some((2.0, 9.0))));
        assert!(!engines.set_brush_range(Some((f64::NAN, 4.0))));
        assert!(!engines.set_brush_range(Some((-f64::MAX, f64::MAX))));
        assert_eq!(engines.brush_range, Some((2.0, 9.0)));
        assert_eq!(shards, VizSyncState::default());
        engines.reset_all(VizScaleMode::Log);
        assert_eq!(engines.scale_mode, VizScaleMode::Log);
        assert!(engines.selected_category.is_none() && engines.brush_range.is_none());
    }

    #[test]
    fn shared_pin_compares_values_in_the_receiving_series() {
        let pin = VizPinnedPoint {
            x: 1.0,
            y: 1000.0,
            label: "A".into(),
            series_id: Some("qps".into()),
        };
        let latency = |x| match x {
            1.0 => Some(10.0),
            2.0 => Some(15.0),
            _ => None,
        };
        let d = pin.compare_in_series(2.0, latency).unwrap();
        assert_eq!(d.delta_y, 5.0);
        assert_eq!(d.percent_change, Some(50.0));
        assert!(pin.compare_in_series(3.0, latency).is_none());
        assert!(
            pin.compare_in_series(2.0, |x| (x == 2.0).then_some(15.0))
                .is_none()
        );
        assert_eq!(VizScaleMode::Log.transform(99.0, None), 2.0);
        assert_eq!(VizScaleMode::Normalized.transform(21.0, Some(42.0)), -50.0);
    }

    #[test]
    fn compact_number_matches_web_rounding_at_ties() {
        use CompactUnit::*;
        for (value, unit, expected) in [
            (1250.0, Number, "1.3k"),
            (-1250.0, Number, "-1.3k"),
            (0.125, Number, "0.13"),
            (-0.125, Number, "-0.13"),
            (2.675, Number, "2.67"),
            (0.0005, DurationMs, "1µs"),
            (-0.0005, DurationMs, "0µs"),
            (1.25, DurationMs, "1.3ms"),
            (12.25, Percent, "12.3%"),
            (2.5, Bytes, "3 B"),
            (-2.5, Bytes, "-2 B"),
        ] {
            assert_eq!(format_compact_number(value, unit), expected);
        }
    }

    #[test]
    fn compact_number_formats_si_bytes_and_duration() {
        assert_eq!(format_compact_number(1500.0, CompactUnit::Number), "1.5k");
        assert_eq!(format_compact_number(2048.0, CompactUnit::Bytes), "2.0 KiB");
        assert_eq!(
            format_compact_number(42.5, CompactUnit::DurationMs),
            "42.5ms"
        );
        assert_eq!(format_compact_number(99.9, CompactUnit::Percent), "99.9%");
    }
}
