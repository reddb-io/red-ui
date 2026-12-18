//! Canonical spec-driven Data Visualization envelope for GPUI.
//!
//! Consumes `crate::specs::viz_frame` directly for geometry, tokens, and motion,
//! and mirrors `kits/data/src/VizFrame.svelte` and `kits/data/react/src/VizFrame.tsx`.

use crate::specs::viz_frame::{self, Props as SpecProps};
pub use crate::specs::viz_frame::Surface as VizFrameSurface;
pub use crate::viz_core::{
    CompactUnit, MinMaxAvgBucket, RingStream, TooltipPlacement, VizAnnotationTone,
    VizDensityProfile, VizDensityTier, VizEventAnnotation, VizInteraction, VizLegendPlacement,
    VizMotionLevel, VizMotionPolicy, VizReferenceLine, VizScaleMode, VizState, VizThresholdBand,
    YAxisHysteresis, compute_tooltip_placement, downsample_minmax_avg, format_compact_number,
    solve_label_collisions,
};
use crate::{Appearance, Color, MotionLevel, TextRole};
use gpui_kit::{
    AnyElement, App, BoxShadow, ElementId, FontWeight, InteractiveElement as _, IntoElement,
    ParentElement, RenderOnce, Role, SharedString, StatefulInteractiveElement as _, Styled as _,
    TestSupportExt as _, Window, div, px,
};

/// Resolves the unified data-visualization motion policy from an `Appearance`'s global `MotionLevel`.
pub fn viz_motion_policy(appearance: &Appearance) -> VizMotionPolicy {
    let level = match appearance.motion() {
        MotionLevel::Calm => VizMotionLevel::Calm,
        MotionLevel::Tactile => VizMotionLevel::Tactile,
        MotionLevel::Expressive => VizMotionLevel::Expressive,
        MotionLevel::Playful => VizMotionLevel::Playful,
    };
    VizMotionPolicy::for_level(level)
}

/// Canonical Data Visualization container with uniform header, toolbar, stage, legend,
/// footer, and mandatory `ready | loading | empty | error | truncated` lifecycle states.
#[derive(IntoElement)]
pub struct VizFrame {
    appearance: Appearance,
    id: ElementId,
    title: SharedString,
    subtitle: Option<SharedString>,
    surface: VizFrameSurface,
    state: VizState,
    state_message: Option<SharedString>,
    live: bool,
    stream_paused: bool,
    pending_count: usize,
    scale_mode: Option<VizScaleMode>,
    compact: bool,
    expandable: bool,
    stats: Option<(f64, f64, f64, f64, CompactUnit)>,
    toolbar: Option<AnyElement>,
    legend: Option<AnyElement>,
    footer: Option<AnyElement>,
    children: crate::Children,
}

impl VizFrame {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        title: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            title: title.into(),
            subtitle: None,
            surface: VizFrameSurface::Card,
            state: VizState::Ready,
            state_message: None,
            live: false,
            stream_paused: false,
            pending_count: 0,
            scale_mode: None,
            compact: false,
            expandable: false,
            stats: None,
            toolbar: None,
            legend: None,
            footer: None,
            children: crate::Children::new(),
        }
    }

    pub fn live(mut self, paused: bool, pending_count: usize) -> Self {
        self.live = true;
        self.stream_paused = paused;
        self.pending_count = pending_count;
        self
    }

    pub fn scale_mode(mut self, mode: VizScaleMode) -> Self {
        self.scale_mode = Some(mode);
        self
    }

    pub fn compact(mut self, compact: bool) -> Self {
        self.compact = compact;
        self
    }

    pub fn expandable(mut self, expandable: bool) -> Self {
        self.expandable = expandable;
        self
    }

    pub fn stats(mut self, min: f64, avg: f64, p95: f64, max: f64, unit: CompactUnit) -> Self {
        self.stats = Some((min, avg, p95, max, unit));
        self
    }

    pub fn subtitle(mut self, subtitle: impl Into<SharedString>) -> Self {
        self.subtitle = Some(subtitle.into());
        self
    }

    pub fn surface(mut self, surface: VizFrameSurface) -> Self {
        self.surface = surface;
        self
    }

    pub fn state(mut self, state: VizState) -> Self {
        self.state = state;
        self
    }

    pub fn state_message(mut self, message: impl Into<SharedString>) -> Self {
        self.state_message = Some(message.into());
        self
    }

    pub fn toolbar(mut self, toolbar: impl IntoElement) -> Self {
        self.toolbar = Some(toolbar.into_any_element());
        self
    }

    pub fn legend(mut self, legend: impl IntoElement) -> Self {
        self.legend = Some(legend.into_any_element());
        self
    }

    pub fn footer(mut self, footer: impl IntoElement) -> Self {
        self.footer = Some(footer.into_any_element());
        self
    }
}

impl ParentElement for VizFrame {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for VizFrame {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let a = &self.appearance.for_app(cx);
        let slots = viz_frame::resolve(SpecProps {
            surface: self.surface,
        });

        let s = a.spatial();
        let p = a.palette();
        let mut title_row = div()
            .flex()
            .flex_row()
            .items_center()
            .gap(s.gap_sm())
            .child(slots.title.apply(div(), a).child(self.title.clone()));
        if self.live {
            let pill_text = if self.stream_paused {
                if self.pending_count > 0 {
                    format!("Paused · +{}", self.pending_count)
                } else {
                    "Paused".to_string()
                }
            } else {
                "Live".to_string()
            };
            let pill_color = if self.stream_paused {
                p.danger.gpui()
            } else {
                p.success.gpui()
            };
            title_row = title_row.child(
                a.text(TextRole::Caption)
                    .px(px(8.0))
                    .py(px(1.5))
                    .rounded(px(999.0))
                    .border_1()
                    .border_color(pill_color)
                    .font_weight(FontWeight::MEDIUM)
                    .text_color(pill_color)
                    .child(pill_text),
            );
        }

        let mut heading = slots.heading.apply(div(), a).child(title_row);
        if let Some(subtitle) = self.subtitle {
            heading = heading.child(slots.subtitle.apply(div(), a).child(subtitle));
        }

        let mut header = slots.header.apply(div(), a).child(heading);
        if self.toolbar.is_some() || self.scale_mode.is_some() {
            let mut tb = slots.toolbar.apply(div(), a);
            if let Some(mode) = self.scale_mode {
                let label = match mode {
                    VizScaleMode::Linear => "Lin",
                    VizScaleMode::Log => "Log",
                    VizScaleMode::Normalized => "%",
                };
                tb = tb.child(
                    a.text(TextRole::Caption)
                        .px(px(6.0))
                        .py(px(2.0))
                        .rounded(px(4.0))
                        .bg(p.sunken.gpui())
                        .border_1()
                        .border_color(p.border.gpui())
                        .text_color(p.ink.gpui())
                        .child(label),
                );
            }
            if let Some(toolbar) = self.toolbar {
                tb = tb.child(toolbar);
            }
            header = header.child(tb);
        }

        let default_message = match self.state {
            VizState::Ready => None,
            VizState::Loading => Some("Loading visualization…"),
            VizState::Empty => Some("No data available for this query."),
            VizState::Error => Some("Unable to render visualization."),
            VizState::Truncated => Some("Showing downsampled view for large dataset."),
        };

        let mut stage = slots.stage.apply(div(), a);
        match self.state {
            VizState::Ready => {
                stage = stage.children(self.children);
            }
            VizState::Truncated => {
                let notice = self
                    .state_message
                    .unwrap_or_else(|| SharedString::from(default_message.unwrap_or("")));
                let notice_id = (self.id.clone(), "state-notice");
                stage = stage
                    .child(slots.state.apply_animated(
                        div().child(
                            div()
                                .id(notice_id.clone())
                                .role(Role::Status)
                                .aria_label(notice.clone())
                                .child(notice),
                        ),
                        (self.id.clone(), "state-notice-anim"),
                        a,
                    ))
                    .children(self.children);
            }
            VizState::Loading | VizState::Empty | VizState::Error => {
                let message = self
                    .state_message
                    .unwrap_or_else(|| SharedString::from(default_message.unwrap_or("")));
                let role = if matches!(self.state, VizState::Error) {
                    Role::Alert
                } else {
                    Role::Status
                };
                stage = stage.child(slots.state.apply_animated(
                    div().child(
                        div()
                            .id((self.id.clone(), "state-panel"))
                            .role(role)
                            .aria_label(message.clone())
                            .child(message),
                    ),
                    (self.id.clone(), "state-panel-anim"),
                    a,
                ));
            }
        }

        let mut root = slots
            .root
            .apply(div(), a)
            .id(self.id)
            .test_support()
            .role(Role::Region)
            .aria_label(self.title)
            .child(header)
            .child(stage);

        if let Some(legend) = self.legend {
            root = root.child(slots.legend.apply(div(), a).child(legend));
        }
        if self.footer.is_some() || self.stats.is_some() {
            let mut foot = slots.footer.apply(div(), a);
            if let Some((min, avg, p95, max, unit)) = self.stats {
                let stats_text = format!(
                    "min {}  avg {}  p95 {}  max {}",
                    format_compact_number(min, unit),
                    format_compact_number(avg, unit),
                    format_compact_number(p95, unit),
                    format_compact_number(max, unit),
                );
                foot = foot.child(
                    a.text(TextRole::Caption)
                        .text_color(p.muted.gpui())
                        .child(stats_text),
                );
            }
            if let Some(footer) = self.footer {
                foot = foot.child(footer);
            }
            root = root.child(foot);
        }
        root
    }
}

/// One structured series/value row inside a floating translucent `VizTooltip`.
#[derive(Clone, Debug)]
pub struct VizTooltipRow {
    pub label: SharedString,
    pub value: SharedString,
    pub detail: Option<SharedString>,
    pub swatch: Option<Color>,
}

impl VizTooltipRow {
    pub fn new(label: impl Into<SharedString>, value: impl Into<SharedString>) -> Self {
        Self {
            label: label.into(),
            value: value.into(),
            detail: None,
            swatch: None,
        }
    }

    pub fn detail(mut self, detail: impl Into<SharedString>) -> Self {
        self.detail = Some(detail.into());
        self
    }

    pub fn swatch(mut self, color: Color) -> Self {
        self.swatch = Some(color);
        self
    }
}

/// Floating translucent hover tooltip for GPUI Data Kit charts (`BarChart`, `Sparkline`,
/// `TimeSeries`, `DonutChart`, `PieChart`, `Radar`, `Graph`), mirroring Web `ChartHoverTooltip`.
#[derive(IntoElement)]
pub struct VizTooltip {
    appearance: Appearance,
    id: ElementId,
    title: Option<SharedString>,
    subtitle: Option<SharedString>,
    rows: Vec<VizTooltipRow>,
    left: f32,
    top: f32,
}

impl VizTooltip {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            title: None,
            subtitle: None,
            rows: Vec::new(),
            left: 12.0,
            top: 12.0,
        }
    }

    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }

    pub fn subtitle(mut self, subtitle: impl Into<SharedString>) -> Self {
        self.subtitle = Some(subtitle.into());
        self
    }

    pub fn rows(mut self, rows: impl IntoIterator<Item = VizTooltipRow>) -> Self {
        self.rows = rows.into_iter().collect();
        self
    }

    /// Positions the tooltip cleanly inside `(container_w, container_h)` using shared edge clamping.
    pub fn anchor(
        mut self,
        x: f64,
        y: f64,
        container_w: f64,
        container_h: f64,
    ) -> Self {
        let p = compute_tooltip_placement(x, y, container_w, container_h, 12.0);
        self.left = if p.flip_x {
            (p.left - 180.0).max(4.0) as f32
        } else {
            p.left as f32
        };
        self.top = if p.flip_y {
            (p.top - 72.0).max(4.0) as f32
        } else {
            p.top as f32
        };
        self
    }
}

impl RenderOnce for VizTooltip {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let a = &self.appearance.for_app(cx);
        let s = a.spatial();
        let p = a.palette();
        let bg = p.raised.gpui().opacity(0.88);
        let border = p.border.gpui().opacity(0.85);
        let shadow = p.ink.gpui().opacity(0.18);

        let mut card = div()
            .id(self.id.clone())
            .test_support()
            .role(Role::Tooltip)
            .absolute()
            .left(px(self.left))
            .top(px(self.top))
            .min_w(px(140.))
            .max_w(px(260.))
            .px(s.inset_sm())
            .py(s.gap_sm())
            .rounded(a.radius())
            .border_1()
            .border_color(border)
            .bg(bg)
            .shadow(vec![BoxShadow::new(px(0.), px(6.), shadow).blur_radius(px(16.))])
            .flex()
            .flex_col()
            .gap(s.gap_sm());

        if self.title.is_some() || self.subtitle.is_some() {
            let mut header = div()
                .flex()
                .flex_row()
                .items_center()
                .justify_between()
                .gap(s.gap_md())
                .pb(s.gap_sm())
                .border_b_1()
                .border_color(p.border.gpui().opacity(0.5));
            if let Some(title) = self.title {
                header = header.child(
                    a.text(TextRole::Caption)
                        .font_weight(FontWeight::MEDIUM)
                        .text_color(p.ink.gpui())
                        .child(title),
                );
            }
            if let Some(subtitle) = self.subtitle {
                header = header.child(
                    a.text(TextRole::Caption)
                        .font_family(a.mono_family())
                        .text_color(p.muted.gpui())
                        .child(subtitle),
                );
            }
            card = card.child(header);
        }

        for row in self.rows {
            let mut label_group = div().flex().flex_row().items_center().gap(s.gap_sm()).min_w_0();
            if let Some(swatch) = row.swatch {
                label_group = label_group.child(
                    div()
                        .size(s.gap_md())
                        .rounded_full()
                        .flex_shrink_0()
                        .bg(swatch.gpui()),
                );
            }
            label_group = label_group.child(
                a.text(TextRole::Caption)
                    .text_color(p.muted.gpui())
                    .truncate()
                    .child(row.label),
            );

            let mut value_group = div().flex().flex_row().items_center().gap(s.gap_sm());
            value_group = value_group.child(
                a.text(TextRole::Caption)
                    .font_family(a.mono_family())
                    .font_weight(FontWeight::MEDIUM)
                    .text_color(p.ink.gpui())
                    .child(row.value),
            );
            if let Some(detail) = row.detail {
                value_group = value_group.child(
                    a.text(TextRole::Caption)
                        .font_family(a.mono_family())
                        .text_color(p.muted.gpui())
                        .child(detail),
                );
            }

            card = card.child(
                div()
                    .flex()
                    .flex_row()
                    .items_center()
                    .justify_between()
                    .gap(s.gap_md())
                    .child(label_group)
                    .child(value_group),
            );
        }

        crate::base::motion::surface_pop(card, (self.id, "pop"), a)
    }
}
