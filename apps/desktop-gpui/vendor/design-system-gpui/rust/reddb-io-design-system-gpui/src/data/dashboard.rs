//! High-density wallboard & NOC dashboard primitives for GPUI (3-way parity):
//! `GaugeChart`, `DashboardGrid`, and `DashboardToolbar`.

use super::geometry::{drawn, share};
use crate::base::{Tone, feedback};
use crate::viz_core::{CompactUnit, format_compact_number};
use crate::{Appearance, Color, SeriesRole, TextRole};
use gpui_kit::{
    AnyElement, App, ElementId, FontWeight, InteractiveElement as _, IntoElement, ParentElement,
    RenderOnce, Role, SharedString, StatefulInteractiveElement as _, Styled as _,
    TestSupportExt as _, Window, div, px, relative,
};

/// Explicit chart color source mirroring Web `ColorToken` (Brand, Theme primary/secondary,
/// feedback tones, series roles, or custom color).
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum ChartColor {
    Series(SeriesRole),
    Primary,
    Brand,
    Secondary,
    Success,
    Warning,
    Danger,
    Info,
    Custom(Color),
}

impl ChartColor {
    pub fn resolve(self, a: &Appearance) -> Color {
        let p = a.palette();
        match self {
            ChartColor::Series(role) => a.series_color(role),
            ChartColor::Primary | ChartColor::Brand => p.primary,
            ChartColor::Secondary => a.series_color(SeriesRole::Two),
            ChartColor::Success => p.success,
            ChartColor::Warning => a.series_color(SeriesRole::Two),
            ChartColor::Danger => p.danger,
            ChartColor::Info => a.series_color(SeriesRole::One),
            ChartColor::Custom(c) => c,
        }
    }
}

/// Scoped dashboard chart palette preset mirroring Web `ChartColorPreset`.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum ChartColorPreset {
    #[default]
    Series,
    Brand,
    Theme,
    Monochrome,
}

/// High-density radial/bar saturation gauge for real-time NOC/TV wallboards.
#[derive(IntoElement)]
pub struct GaugeChart {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    subtitle: Option<SharedString>,
    value: f64,
    min: f64,
    max: f64,
    warning_at: f64,
    danger_at: f64,
    unit: CompactUnit,
    color: Option<ChartColor>,
    compact: bool,
}

impl GaugeChart {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        value: f64,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: label.into(),
            subtitle: None,
            value,
            min: 0.0,
            max: 100.0,
            warning_at: 70.0,
            danger_at: 88.0,
            unit: CompactUnit::Percent,
            color: None,
            compact: false,
        }
    }

    pub fn color(mut self, color: ChartColor) -> Self {
        self.color = Some(color);
        self
    }

    pub fn range(mut self, min: f64, max: f64) -> Self {
        self.min = min;
        self.max = max;
        self
    }

    pub fn thresholds(mut self, warning_at: f64, danger_at: f64) -> Self {
        self.warning_at = warning_at;
        self.danger_at = danger_at;
        self
    }

    pub fn unit(mut self, unit: CompactUnit) -> Self {
        self.unit = unit;
        self
    }

    pub fn subtitle(mut self, subtitle: impl Into<SharedString>) -> Self {
        self.subtitle = Some(subtitle.into());
        self
    }

    pub fn compact(mut self, compact: bool) -> Self {
        self.compact = compact;
        self
    }
}

impl RenderOnce for GaugeChart {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let p = a.palette();
        let s = a.spatial();
        // The arc stops at the range; the readout and the tone follow the value.
        let frac = drawn(share(self.value - self.min, self.max - self.min));
        let fill_color = if let Some(explicit) = self.color {
            explicit.resolve(a).gpui()
        } else if self.value >= self.danger_at {
            p.danger.gpui()
        } else if self.value >= self.warning_at {
            feedback::colors(a, Tone::Warning).foreground.gpui()
        } else {
            p.success.gpui()
        };
        let formatted = format_compact_number(self.value, self.unit);

        let mut root = div()
            .id(self.id)
            .test_support()
            .role(Role::Region)
            .aria_label(format!("{}: {}", self.label, formatted))
            .w_full()
            .min_w_0()
            .flex()
            .flex_col()
            .gap(s.gap_sm())
            .p(if self.compact { s.inset_sm() } else { s.inset_md() })
            .rounded(a.panel_radius())
            .border_1()
            .border_color(p.border.gpui())
            .bg(p.raised.gpui())
            .child(
                div()
                    .flex()
                    .items_baseline()
                    .justify_between()
                    .gap(s.gap_sm())
                    .child(
                        a.text(TextRole::Caption)
                            .truncate()
                            .text_color(p.muted.gpui())
                            .child(self.label),
                    )
                    .child(
                        a.text(if self.compact { TextRole::Heading } else { TextRole::Title })
                            .font_weight(FontWeight::BOLD)
                            .text_color(p.ink.gpui())
                            .child(formatted),
                    ),
            )
            .child(
                div()
                    .w_full()
                    .h(px(if self.compact { 6.0 } else { 8.0 }))
                    .rounded_full()
                    .bg(p.sunken.gpui())
                    .overflow_hidden()
                    .child(div().h_full().w(relative(frac)).rounded_full().bg(fill_color)),
            );

        if let Some(sub) = self.subtitle {
            if !self.compact {
                root = root.child(
                    a.text(TextRole::Caption)
                        .truncate()
                        .text_color(p.muted.gpui())
                        .child(sub),
                );
            }
        }
        root
    }
}

/// High-density responsive Bento grid for NOC / TV wallboards.
#[derive(IntoElement)]
pub struct DashboardGrid {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    dense: bool,
    palette: ChartColorPreset,
    children: crate::Children,
}

impl DashboardGrid {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: "Dashboard".into(),
            dense: false,
            palette: ChartColorPreset::Series,
            children: crate::Children::new(),
        }
    }

    pub fn palette(mut self, palette: ChartColorPreset) -> Self {
        self.palette = palette;
        self
    }

    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = label.into();
        self
    }

    pub fn dense(mut self, dense: bool) -> Self {
        self.dense = dense;
        self
    }

    pub fn child(mut self, element: impl IntoElement) -> Self {
        self.children.push(element.into_any_element());
        self
    }

    pub fn children(mut self, elements: impl IntoIterator<Item = AnyElement>) -> Self {
        self.children.extend(elements);
        self
    }
}

impl RenderOnce for DashboardGrid {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let s = self.appearance.spatial();
        let mut root = div()
            .id(self.id)
            .test_support()
            .role(Role::Region)
            .aria_label(self.label)
            .w_full()
            .min_w_0()
            .flex()
            .flex_col()
            .gap(if self.dense { s.gap_sm() } else { s.gap_md() });
        for child in self.children {
            root = root.child(child);
        }
        root
    }
}

/// Compact single-row command toolbar for real-time NOC/wallboard dashboards.
#[derive(IntoElement)]
pub struct DashboardToolbar {
    appearance: Appearance,
    id: ElementId,
    title: SharedString,
    subtitle: Option<SharedString>,
    live: bool,
    paused: bool,
    chips: Vec<SharedString>,
}

impl DashboardToolbar {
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
            live: false,
            paused: false,
            chips: Vec::new(),
        }
    }

    pub fn subtitle(mut self, subtitle: impl Into<SharedString>) -> Self {
        self.subtitle = Some(subtitle.into());
        self
    }

    pub fn live(mut self, paused: bool) -> Self {
        self.live = true;
        self.paused = paused;
        self
    }

    pub fn filter_chips(mut self, chips: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        self.chips = chips.into_iter().map(Into::into).collect();
        self
    }
}

impl RenderOnce for DashboardToolbar {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let p = a.palette();
        let s = a.spatial();

        let mut leading = div()
            .min_w_0()
            .flex()
            .flex_wrap()
            .items_center()
            .gap(s.gap_md())
            .child(
                a.text(TextRole::Body)
                    .font_weight(FontWeight::BOLD)
                    .text_color(p.ink.gpui())
                    .child(self.title),
            );
        if let Some(sub) = self.subtitle {
            leading = leading.child(
                a.text(TextRole::Caption)
                    .text_color(p.muted.gpui())
                    .child(sub),
            );
        }
        if self.live {
            let color = if self.paused {
                a.series_color(crate::SeriesRole::Two).gpui()
            } else {
                p.success.gpui()
            };
            leading = leading.child(
                a.text(TextRole::Caption)
                    .px(s.inset_sm())
                    .py(s.gap_sm())
                    .rounded(px(999.0))
                    .border_1()
                    .border_color(color)
                    .font_weight(FontWeight::MEDIUM)
                    .text_color(color)
                    .child(if self.paused { "Paused" } else { "Live" }),
            );
        }

        let mut trailing = div().min_w_0().flex().flex_wrap().items_center().gap(s.gap_sm());
        for chip in self.chips {
            trailing = trailing.child(
                a.text(TextRole::Caption)
                    .px(s.inset_sm())
                    .py(s.gap_sm())
                    .rounded(a.radius())
                    .bg(p.sunken.gpui())
                    .border_1()
                    .border_color(p.border.gpui())
                    .text_color(p.ink.gpui())
                    .child(chip),
            );
        }

        div()
            .id(self.id)
            .test_support()
            .role(Role::Region)
            .w_full()
            .min_w_0()
            .flex()
            .flex_wrap()
            .items_center()
            .justify_between()
            .gap(s.gap_sm())
            .px(s.inset_sm())
            .py(s.gap_sm())
            .rounded(a.panel_radius())
            .border_1()
            .border_color(p.border.gpui())
            .bg(p.raised.gpui())
            .child(leading)
            .child(trailing)
    }
}
