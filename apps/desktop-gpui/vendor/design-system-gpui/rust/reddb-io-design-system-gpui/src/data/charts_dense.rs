//! High-density and observability charts for native GPUI.
//!
//! 1:1 3-way parity with Svelte 5 and React 19:
//! - `SmallMultiples`
//! - `PercentileFan`
//! - `StateTimeline`
//! - `HorizonChart`
//! - `BulletChart`
//! - `DumbbellChart`
//! - `FunnelChart`
//! - `FlameGraph`

use super::geometry::{
    FlameFrame, StateTone, ZeroScale, drawn, flame_frames, horizon_cell, peak, percent_text, share,
    span_on_track, state_tone,
};
use crate::viz_core::{CompactUnit, finite_domain, format_compact_number, project};
use crate::base::{Tone, feedback};
use crate::{Appearance, SeriesRole, TextRole};
use gpui_kit::{
    App, Div, ElementId, FontWeight, Hsla, InteractiveElement as _, IntoElement, ParentElement, RenderOnce,
    Role, SharedString, StatefulInteractiveElement as _, Styled as _, TestSupportExt as _, Window,
    div, px, relative,
};

/// One bar of a small column plot, from the zero line and at its real height.
pub(super) fn column_bar(scale: &ZeroScale, value: f64, color: Hsla, radius: f32) -> Div {
    let bar = scale.bar(value);
    let mut slot = div().relative().flex_1().h_full();
    if bar.length > 0.0 {
        slot = slot.child(
            div()
                .absolute()
                .left_0()
                .w_full()
                .top(relative(bar.start))
                .h(relative(bar.length))
                .min_h(px(1.0))
                .rounded(px(radius))
                .bg(color),
        );
    }
    slot
}

fn series_role(index: usize) -> SeriesRole {
    match index % 6 {
        0 => SeriesRole::One,
        1 => SeriesRole::Two,
        2 => SeriesRole::Three,
        3 => SeriesRole::Four,
        4 => SeriesRole::Five,
        _ => SeriesRole::Six,
    }
}

/* ── 1. SmallMultiples ─────────────────────────────────────────────────── */

#[derive(Clone, Debug)]
pub struct SmallMultipleSeries {
    pub id: SharedString,
    pub label: SharedString,
    pub values: Vec<f64>,
}

#[derive(IntoElement)]
pub struct SmallMultiples {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    series: Vec<SmallMultipleSeries>,
    unit: CompactUnit,
}

impl SmallMultiples {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>, series: Vec<SmallMultipleSeries>) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: SharedString::from("Small multiples"),
            series,
            unit: CompactUnit::Number,
        }
    }

    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = label.into();
        self
    }

    pub fn unit(mut self, unit: CompactUnit) -> Self {
        self.unit = unit;
        self
    }
}

impl RenderOnce for SmallMultiples {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let p = a.palette();
        let scale = ZeroScale::new(self.series.iter().flat_map(|item| item.values.iter().copied()));

        let mut grid = div()
            .id(self.id)
            .test_support()
            .role(Role::Region)
            .aria_label(self.label)
            .flex()
            .flex_row()
            .flex_wrap()
            .gap(s.gap_sm())
            .w_full();

        for (idx, item) in self.series.into_iter().enumerate() {
            let color = a.series_color(series_role(idx)).gpui();
            let latest = item.values.last().copied().unwrap_or(0.0);
            let mut bars = div().flex().flex_row().gap(px(2.0)).h(px(36.0)).w_full();
            for v in &item.values {
                bars = bars.child(column_bar(&scale, *v, color, 1.5));
            }
            grid = grid.child(
                div()
                    .flex()
                    .flex_col()
                    .gap(s.gap_sm())
                    .min_w(px(148.0))
                    .flex_1()
                    .p(s.inset_sm())
                    .rounded(px(6.0))
                    .bg(p.sunken.gpui())
                    .border_1()
                    .border_color(p.border.gpui())
                    .child(
                        div()
                            .flex()
                            .flex_row()
                            .items_baseline()
                            .justify_between()
                            .gap(s.gap_sm())
                            .child(
                                a.text(TextRole::Caption)
                                    .font_weight(FontWeight::MEDIUM)
                                    .text_color(p.ink.gpui())
                                    .child(item.label),
                            )
                            .child(
                                a.text(TextRole::Caption)
                                    .font_weight(FontWeight::BOLD)
                                    .text_color(p.ink.gpui())
                                    .child(format_compact_number(latest, self.unit)),
                            ),
                    )
                    .child(bars),
            );
        }
        grid
    }
}

/* ── 2. PercentileFan ──────────────────────────────────────────────────── */

#[derive(Clone, Copy, Debug)]
pub struct PercentilePoint {
    pub x: f64,
    pub p50: f64,
    pub p90: f64,
    pub p95: f64,
    pub p99: f64,
}

#[derive(IntoElement)]
pub struct PercentileFan {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    data: Vec<PercentilePoint>,
    unit: CompactUnit,
}

impl PercentileFan {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>, data: Vec<PercentilePoint>) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: SharedString::from("Latency percentiles"),
            data,
            unit: CompactUnit::DurationMs,
        }
    }

    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = label.into();
        self
    }

    pub fn unit(mut self, unit: CompactUnit) -> Self {
        self.unit = unit;
        self
    }
}

impl RenderOnce for PercentileFan {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let p = a.palette();
        let max_val = peak(self.data.iter().map(|pt| pt.p99));
        let base_color = a.series_color(SeriesRole::One).gpui();
        let mut cols = div().flex().flex_row().items_end().gap(px(2.0)).h(px(140.0)).w_full();
        for pt in &self.data {
            let h99 = drawn(share(pt.p99, max_val));
            let h50 = drawn(share(pt.p50, pt.p99));
            cols = cols.child(
                div()
                    .flex_1()
                    .h_full()
                    .flex()
                    .flex_col()
                    .justify_end()
                    .child(
                        div()
                            .w_full()
                            .h(relative(h99))
                            .min_h(px(1.0))
                            .rounded_t(px(2.0))
                            .bg(base_color.opacity(0.24))
                            .flex()
                            .flex_col()
                            .justify_end()
                            .child(div().w_full().h(relative(h50)).min_h(px(1.0)).bg(base_color)),
                    ),
            );
        }
        let latest = self.data.last().copied();
        let summary = latest
            .map(|pt| {
                format!(
                    "p50 {} · p90 {} · p95 {} · p99 {}",
                    format_compact_number(pt.p50, self.unit),
                    format_compact_number(pt.p90, self.unit),
                    format_compact_number(pt.p95, self.unit),
                    format_compact_number(pt.p99, self.unit),
                )
            })
            .unwrap_or_default();

        div()
            .id(self.id)
            .test_support()
            .role(Role::Region)
            .aria_label(self.label)
            .flex()
            .flex_col()
            .gap(s.gap_sm())
            .w_full()
            .child(cols)
            .child(a.text(TextRole::Caption).text_color(p.muted.gpui()).child(summary))
    }
}

/* ── 3. StateTimeline ──────────────────────────────────────────────────── */

#[derive(Clone, Debug)]
pub struct StateTimelineSegment {
    pub start: f64,
    pub end: f64,
    pub state: SharedString,
}

#[derive(Clone, Debug)]
pub struct StateTimelineRow {
    pub id: SharedString,
    pub label: SharedString,
    pub segments: Vec<StateTimelineSegment>,
}

#[derive(IntoElement)]
pub struct StateTimeline {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    rows: Vec<StateTimelineRow>,
}

impl StateTimeline {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>, rows: Vec<StateTimelineRow>) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: SharedString::from("State timeline"),
            rows,
        }
    }

    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = label.into();
        self
    }
}

impl RenderOnce for StateTimeline {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let p = a.palette();
        let mut root = div()
            .id(self.id)
            .test_support()
            .role(Role::Region)
            .aria_label(self.label)
            .flex()
            .flex_col()
            .gap(s.gap_sm())
            .w_full();

        // Every row shares one time axis, so a gap and a later start stay visible.
        let edges: Vec<f64> = self
            .rows
            .iter()
            .flat_map(|row| row.segments.iter().flat_map(|seg| [seg.start, seg.end]))
            .collect();
        let domain = finite_domain(&edges, None);

        for row in self.rows {
            let mut plot = div().relative().size_full();
            for seg in row.segments {
                let start = project(seg.start, domain, 0.0, 1.0);
                let end = project(seg.end, domain, 0.0, 1.0);
                let span = span_on_track(start, end - start);
                let color = match state_tone(&seg.state) {
                    StateTone::Success => p.success,
                    StateTone::Warning => feedback::colors(a, Tone::Warning).foreground,
                    StateTone::Danger => p.danger,
                    StateTone::Info => feedback::colors(a, Tone::Info).foreground,
                    StateTone::Unknown => a.series_color(SeriesRole::One),
                }
                .gpui();
                plot = plot.child(
                    div()
                        .absolute()
                        .top_0()
                        .h_full()
                        .left(relative(span.start))
                        .w(relative(span.length))
                        .min_w(px(1.0))
                        .rounded(px(3.0))
                        .bg(color),
                );
            }
            let track = div()
                .flex_1()
                .h(px(22.0))
                .p(px(2.0))
                .rounded(px(4.0))
                .bg(p.sunken.gpui())
                .child(plot);
            root = root.child(
                div()
                    .flex()
                    .flex_row()
                    .items_center()
                    .gap(s.gap_sm())
                    .w_full()
                    .child(
                        a.text(TextRole::Caption)
                            .w(px(110.0))
                            .text_color(p.muted.gpui())
                            .child(row.label),
                    )
                    .child(track),
            );
        }
        root
    }
}

/* ── 4. HorizonChart ───────────────────────────────────────────────────── */

#[derive(Clone, Debug)]
pub struct HorizonSeries {
    pub id: SharedString,
    pub label: SharedString,
    pub values: Vec<f64>,
}

#[derive(IntoElement)]
pub struct HorizonChart {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    series: Vec<HorizonSeries>,
    bands: usize,
    unit: CompactUnit,
}

impl HorizonChart {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>, series: Vec<HorizonSeries>) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: SharedString::from("Horizon telemetry"),
            series,
            bands: 3,
            unit: CompactUnit::Number,
        }
    }

    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = label.into();
        self
    }

    pub fn bands(mut self, bands: usize) -> Self {
        self.bands = bands.max(1);
        self
    }

    pub fn unit(mut self, unit: CompactUnit) -> Self {
        self.unit = unit;
        self
    }
}

impl RenderOnce for HorizonChart {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let p = a.palette();
        let max_val = peak(self.series.iter().flat_map(|item| item.values.iter().copied()));

        let mut root = div()
            .id(self.id)
            .test_support()
            .role(Role::Region)
            .aria_label(self.label)
            .flex()
            .flex_col()
            .gap(px(4.0))
            .w_full();

        for (idx, row) in self.series.into_iter().enumerate() {
            let paint = a.series_color(series_role(idx)).gpui();
            let latest = row.values.last().copied().unwrap_or(0.0);
            let mut strip = div()
                .flex()
                .flex_row()
                .flex_1()
                .h(px(28.0))
                .gap(px(1.0))
                .rounded(px(3.0))
                .bg(p.sunken.gpui());
            for v in &row.values {
                let cell = horizon_cell(*v, max_val, self.bands);
                let band = |depth: usize| paint.opacity(0.25 + depth as f32 / self.bands as f32 * 0.7);
                let mut column = div().relative().flex_1().h_full();
                if cell.full > 0 {
                    column = column.child(div().absolute().inset_0().bg(band(cell.full)));
                }
                if cell.rest > 0.0 {
                    column = column.child(
                        div()
                            .absolute()
                            .left_0()
                            .bottom_0()
                            .w_full()
                            .h(relative(cell.rest))
                            .bg(band(cell.full + 1)),
                    );
                }
                strip = strip.child(column);
            }
            root = root.child(
                div()
                    .flex()
                    .flex_row()
                    .items_center()
                    .gap(s.gap_sm())
                    .w_full()
                    .child(
                        a.text(TextRole::Caption)
                            .w(px(116.0))
                            .font_weight(FontWeight::MEDIUM)
                            .text_color(p.ink.gpui())
                            .child(row.label),
                    )
                    .child(strip)
                    .child(
                        a.text(TextRole::Caption)
                            .w(px(56.0))
                            .text_color(p.ink.gpui())
                            .child(format_compact_number(latest, self.unit)),
                    ),
            );
        }
        root
    }
}

/* ── 5. BulletChart ────────────────────────────────────────────────────── */

#[derive(Clone, Debug)]
pub struct BulletItem {
    pub id: SharedString,
    pub label: SharedString,
    pub value: f64,
    pub target: f64,
    pub max: f64,
    pub unit: CompactUnit,
}

#[derive(IntoElement)]
pub struct BulletChart {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    items: Vec<BulletItem>,
}

impl BulletChart {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>, items: Vec<BulletItem>) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: SharedString::from("Bullet metrics"),
            items,
        }
    }

    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = label.into();
        self
    }
}

impl RenderOnce for BulletChart {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let p = a.palette();
        let mut root = div()
            .id(self.id)
            .test_support()
            .role(Role::Region)
            .aria_label(self.label)
            .flex()
            .flex_col()
            .gap(s.gap_sm())
            .w_full();

        for (idx, item) in self.items.into_iter().enumerate() {
            let max_v = peak([item.max, item.value, item.target]);
            let frac = drawn(share(item.value, max_v));
            let paint = a.series_color(series_role(idx)).gpui();
            root = root.child(
                div()
                    .flex()
                    .flex_row()
                    .items_center()
                    .gap(s.gap_sm())
                    .w_full()
                    .child(
                        a.text(TextRole::Caption)
                            .w(px(120.0))
                            .font_weight(FontWeight::MEDIUM)
                            .text_color(p.ink.gpui())
                            .child(item.label),
                    )
                    .child(
                        div()
                            .flex_1()
                            .h(px(20.0))
                            .p(px(4.0))
                            .rounded(px(4.0))
                            .bg(p.sunken.gpui())
                            .child(div().h_full().w(relative(frac)).rounded(px(2.0)).bg(paint)),
                    )
                    .child(
                        a.text(TextRole::Caption)
                            .w(px(64.0))
                            .font_weight(FontWeight::BOLD)
                            .text_color(p.ink.gpui())
                            .child(format_compact_number(item.value, item.unit)),
                    ),
            );
        }
        root
    }
}

/* ── 6. DumbbellChart ──────────────────────────────────────────────────── */

#[derive(Clone, Debug)]
pub struct DumbbellItem {
    pub id: SharedString,
    pub label: SharedString,
    pub before: f64,
    pub after: f64,
}

#[derive(IntoElement)]
pub struct DumbbellChart {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    items: Vec<DumbbellItem>,
    lower_is_better: bool,
    unit: CompactUnit,
}

impl DumbbellChart {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>, items: Vec<DumbbellItem>) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: SharedString::from("Before vs after comparison"),
            items,
            lower_is_better: false,
            unit: CompactUnit::Number,
        }
    }

    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = label.into();
        self
    }

    pub fn lower_is_better(mut self, lower: bool) -> Self {
        self.lower_is_better = lower;
        self
    }

    pub fn unit(mut self, unit: CompactUnit) -> Self {
        self.unit = unit;
        self
    }
}

fn dumbbell_dot(at: f64, color: Hsla) -> Div {
    div()
        .absolute()
        .left(relative(drawn(at)))
        .ml(px(-5.0))
        .size(px(10.0))
        .rounded_full()
        .bg(color)
}

impl RenderOnce for DumbbellChart {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let p = a.palette();
        let mut root = div()
            .id(self.id)
            .test_support()
            .role(Role::Region)
            .aria_label(self.label)
            .flex()
            .flex_col()
            .gap(s.gap_sm())
            .w_full();

        // Every row shares one axis, so the connector's length is the change itself.
        let ends: Vec<f64> = self.items.iter().flat_map(|item| [item.before, item.after]).collect();
        let domain = finite_domain(&ends, None);

        for item in self.items {
            let before = project(item.before, domain, 0.0, 1.0);
            let after = project(item.after, domain, 0.0, 1.0);
            let connector = span_on_track(before.min(after), (after - before).abs());
            let improved = if self.lower_is_better {
                item.after <= item.before
            } else {
                item.after >= item.before
            };
            let color = if improved { p.success.gpui() } else { p.danger.gpui() };
            let delta = item.after - item.before;
            let sign = if delta >= 0.0 { "+" } else { "" };
            root = root.child(
                div()
                    .flex()
                    .flex_row()
                    .items_center()
                    .justify_between()
                    .gap(s.gap_sm())
                    .py(px(3.0))
                    .child(
                        a.text(TextRole::Caption)
                            .w(px(120.0))
                            .font_weight(FontWeight::MEDIUM)
                            .text_color(p.ink.gpui())
                            .child(item.label),
                    )
                    .child(
                        // The inset keeps the dots of the extreme values on the plot.
                        div().flex_1().h(px(10.0)).px(px(5.0)).child(
                            div()
                                .relative()
                                .size_full()
                                .child(
                                    div()
                                        .absolute()
                                        .top(px(3.0))
                                        .h(px(4.0))
                                        .left(relative(connector.start))
                                        .w(relative(connector.length))
                                        .bg(color.opacity(0.6)),
                                )
                                .child(dumbbell_dot(before, p.muted.gpui()))
                                .child(dumbbell_dot(after, color)),
                        ),
                    )
                    .child(
                        a.text(TextRole::Caption)
                            .flex_none()
                            .w(px(64.0))
                            .text_right()
                            .font_weight(FontWeight::BOLD)
                            .text_color(color)
                            .child(format!("{sign}{}", format_compact_number(delta, self.unit))),
                    ),
            );
        }
        root
    }
}

/* ── 7. FunnelChart ────────────────────────────────────────────────────── */

#[derive(Clone, Debug)]
pub struct FunnelStage {
    pub id: SharedString,
    pub label: SharedString,
    pub value: f64,
}

#[derive(IntoElement)]
pub struct FunnelChart {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    stages: Vec<FunnelStage>,
    unit: CompactUnit,
}

impl FunnelChart {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>, stages: Vec<FunnelStage>) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: SharedString::from("Conversion funnel"),
            stages,
            unit: CompactUnit::Number,
        }
    }

    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = label.into();
        self
    }

    pub fn unit(mut self, unit: CompactUnit) -> Self {
        self.unit = unit;
        self
    }
}

impl RenderOnce for FunnelChart {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let p = a.palette();
        let top = self.stages.first().map_or(0.0, |st| st.value);
        let mut root = div()
            .id(self.id)
            .test_support()
            .role(Role::Region)
            .aria_label(self.label)
            .flex()
            .flex_col()
            .gap(px(1.5))
            .w_full();

        for (idx, stage) in self.stages.into_iter().enumerate() {
            let of_top = share(stage.value, top);
            let ratio = drawn(of_top);
            let paint = a.series_color(series_role(idx)).gpui();
            let value_text = format_compact_number(stage.value, self.unit);
            let fits_inside = ratio >= 0.30;
            let bar = if fits_inside {
                div()
                    .h_full()
                    .w(relative(ratio))
                    .rounded(px(2.0))
                    .bg(paint)
                    .flex()
                    .items_center()
                    .justify_center()
                    .child(
                        a.text(TextRole::Caption)
                            .font_weight(FontWeight::MEDIUM)
                            .text_color(p.canvas.gpui())
                            .child(value_text),
                    )
            } else {
                div()
                    .flex()
                    .flex_row()
                    .items_center()
                    .justify_center()
                    .gap(px(6.0))
                    .w_full()
                    .h_full()
                    .child(div().h_full().w(relative(ratio)).min_w(px(2.0)).rounded(px(2.0)).bg(paint))
                    .child(
                        a.text(TextRole::Caption)
                            .font_weight(FontWeight::MEDIUM)
                            .text_color(p.ink.gpui())
                            .child(value_text),
                    )
            };
            root = root.child(
                div()
                    .flex()
                    .flex_row()
                    .items_center()
                    .gap(s.gap_sm())
                    .w_full()
                    .child(
                        a.text(TextRole::Caption)
                            .w(px(116.0))
                            .font_weight(FontWeight::MEDIUM)
                            .text_color(p.ink.gpui())
                            .child(stage.label),
                    )
                    .child(
                        div()
                            .flex_1()
                            .h(px(28.0))
                            .rounded(px(2.0))
                            .bg(p.sunken.gpui())
                            .flex()
                            .items_center()
                            .justify_center()
                            .child(bar),
                    )
                    .child(
                        a.text(TextRole::Caption)
                            .w(px(52.0))
                            .text_color(p.muted.gpui())
                            .child(percent_text(of_top)),
                    ),
            );
        }
        root
    }
}

/* ── 8. FlameGraph ─────────────────────────────────────────────────────── */

#[derive(Clone, Debug)]
pub struct FlameNode {
    pub id: SharedString,
    pub name: SharedString,
    pub value: f64,
    pub children: Vec<FlameNode>,
}

#[derive(IntoElement)]
pub struct FlameGraph {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    root: FlameNode,
    unit: CompactUnit,
}

impl FlameGraph {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>, root: FlameNode) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: SharedString::from("Execution flame graph"),
            root,
            unit: CompactUnit::DurationMs,
        }
    }

    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = label.into();
        self
    }

    pub fn unit(mut self, unit: CompactUnit) -> Self {
        self.unit = unit;
        self
    }
}

impl RenderOnce for FlameGraph {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let p = a.palette();
        let levels: Vec<Vec<FlameFrame<'_>>> = flame_frames(&self.root);

        let mut container = div()
            .id(self.id)
            .test_support()
            .role(Role::Region)
            .aria_label(self.label)
            .flex()
            .flex_col()
            .gap(px(1.0))
            .p(px(4.0))
            .rounded(px(6.0))
            .bg(p.sunken.gpui())
            .w_full();

        for (depth, row) in levels.into_iter().enumerate() {
            let mut row_el = div().relative().h(px(16.0)).w_full();
            for (idx, frame) in row.into_iter().enumerate() {
                let paint = a.series_color(series_role(depth + idx)).gpui();
                let mut cell = div()
                    .absolute()
                    .top_0()
                    .left(relative(frame.span.start))
                    .w(relative(frame.span.length))
                    .min_w(px(1.0))
                    .h_full()
                    .bg(paint)
                    .flex()
                    .items_center()
                    .overflow_hidden();
                if frame.span.length >= 0.08 {
                    cell = cell.px(px(4.0)).child(
                        a.text(TextRole::Caption)
                            .text_color(p.canvas.gpui())
                            .child(frame.node.name.clone()),
                    );
                }
                row_el = row_el.child(cell);
            }
            container = container.child(row_el);
        }
        container
    }
}
