use super::{Sparkline, plot::number};
use crate::{Appearance, Color, TextRole, base::{Tone, feedback}};
use gpui_kit::{
    AnyElement, App, ElementId, FontWeight, InteractiveElement as _, IntoElement,
    ParentElement as _, RenderOnce, Role, SharedString, StatefulInteractiveElement as _,
    Styled as _, TestSupportExt as _, Window, div, relative,
};

/// Determines whether an increase or decrease is favorable for this metric.
#[derive(Clone, Copy, Default, PartialEq, Eq)]
pub enum KpiPolarity {
    #[default]
    HigherIsBetter,
    LowerIsBetter,
    Neutral,
}

/// A labeled KPI reading with optional trend and comparison.
#[derive(IntoElement)]
pub struct KpiCard {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    value: SharedString,
    delta: Option<(f64, SharedString)>,
    delta_suffix: SharedString,
    polarity: KpiPolarity,
    description: Option<SharedString>,
    sparkline: Option<Sparkline>,
    action: Option<AnyElement>,
    tone: Tone,
    compact: bool,
    progress: Option<f32>,
}

impl KpiCard {
    /// Creates a card from a label and a caller-formatted measurement.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        value: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: label.into(),
            value: value.into(),
            delta: None,
            delta_suffix: "%".into(),
            polarity: KpiPolarity::HigherIsBetter,
            description: None,
            sparkline: None,
            action: None,
            tone: Tone::Neutral,
            compact: false,
            progress: None,
        }
    }

    /// Applies the same semantic surface, border and text roles as the web KPI card.
    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }

    /// Switches to a compact wallboard/NOC layout with inline delta and tighter insets.
    pub fn compact(mut self, compact: bool) -> Self {
        self.compact = compact;
        self
    }

    /// Adds a hairline bottom SLA/target progress meter (`0.0..=100.0`).
    pub fn progress(mut self, pct: f32) -> Self {
        self.progress = pct.is_finite().then(|| pct.clamp(0.0, 100.0));
        self
    }

    /// Adds a signed change and its comparison period. Non-finite changes are omitted.
    pub fn delta(mut self, value: f64, comparison: impl Into<SharedString>) -> Self {
        self.delta = value.is_finite().then(|| (value, comparison.into()));
        self
    }

    /// Replaces the default percent suffix, for example with " ms" or " pp".
    pub fn delta_suffix(mut self, suffix: impl Into<SharedString>) -> Self {
        self.delta_suffix = suffix.into();
        self
    }

    /// Sets how to interpret the signed change for this metric.
    pub fn polarity(mut self, polarity: KpiPolarity) -> Self {
        self.polarity = polarity;
        self
    }

    /// Adds supporting text below the main reading.
    pub fn description(mut self, description: impl Into<SharedString>) -> Self {
        self.description = Some(description.into());
        self
    }

    /// Adds an application-owned control at the foot of the card.
    pub fn action(mut self, action: impl IntoElement) -> Self {
        self.action = Some(action.into_any_element());
        self
    }

    /// Places an axis-free trend beside the reading.
    pub fn sparkline(mut self, sparkline: Sparkline) -> Self {
        self.sparkline = Some(sparkline);
        self
    }
}

impl RenderOnce for KpiCard {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let a = &self.appearance.for_app(cx);
        let palette = a.palette();
        let (surface, border, label, value) = if self.tone == Tone::Neutral {
            (palette.raised, palette.border, palette.muted, palette.ink)
        } else {
            let colors = feedback::colors(a, self.tone);
            (colors.surface, colors.border, colors.foreground, colors.foreground)
        };
        let spacing = a.spatial();
        let gap = a.small_gap();
        let name = format!("{}, {}", self.label, self.value);
        let reading = div()
            .flex_1()
            .min_w_0()
            .flex()
            .flex_col()
            .gap(gap)
            .child(
                a.text(TextRole::Caption)
                    .truncate()
                    .text_color(label.gpui())
                    .child(self.label),
            )
            .child(
                a.text(if self.compact { TextRole::Heading } else { TextRole::Title })
                    .id("kpi-value")
                    .test_support()
                    .text_color(value.gpui())
                    .child(self.value),
            );
        let progress_bar = self.progress.map(|pct| {
            div()
                .w_full()
                .h(gpui_kit::px(2.0))
                .rounded_full()
                .bg(palette.sunken.gpui())
                .overflow_hidden()
                .child(
                    div()
                        .h_full()
                        .w(relative(pct / 100.0))
                        .bg(a.series_color(crate::SeriesRole::One).gpui()),
                )
        });
        let context = self.delta.map(|(delta, comparison)| {
            let (change, meaning, color) =
                delta_presentation(a, delta, &self.delta_suffix, self.polarity);
            div()
                .flex()
                .flex_wrap()
                .items_baseline()
                .gap(spacing.gap_md())
                .child(
                    a.text(TextRole::Caption)
                        .id("delta")
                        .test_support()
                        .role(Role::Label)
                        .aria_label(format!("{change}, {meaning}"))
                        .font_weight(FontWeight::MEDIUM)
                        .text_color(color.gpui())
                        .child(change),
                )
                .child(
                    a.text(TextRole::Caption)
                        .text_color(palette.muted.gpui())
                        .child(comparison),
                )
        });
        crate::base::motion::with_hover_lift(
            div()
                .id(self.id)
                .test_support()
                .role(Role::Group)
                .aria_label(name)
                .w_full()
                .h_full()
                .min_w_0()
                .px(a.control_inset())
                .py(spacing.gap_md())
                .gap(gap)
                .border_1()
                .border_color(border.gpui())
                .bg(surface.gpui())
                .rounded(a.panel_radius())
                .flex()
                .flex_col()
                .child(
                    div()
                        .flex()
                        .flex_1()
                        .items_start()
                        .gap(spacing.gap_md())
                        .child(reading)
                        .children(
                            self.sparkline
                                .map(|chart| div().w(relative(0.32)).min_w_0().child(chart)),
                        ),
                )
                .child(
                    div()
                        .min_h(a.text_line_height(TextRole::Caption))
                        .flex()
                        .flex_col()
                        .gap(gap)
                        .children(context)
                        .children(self.description.map(|description| {
                            a.text(TextRole::Caption)
                                .text_color(palette.muted.gpui())
                                .child(description)
                        })),
                )
                .children(self.action)
                .children(progress_bar),
            a,
            false,
        )
    }
}

fn delta_presentation(
    a: &Appearance,
    delta: f64,
    suffix: &str,
    polarity: KpiPolarity,
) -> (String, &'static str, Color) {
    let change = if delta > 0. {
        format!("↑ +{}{suffix}", number(delta))
    } else if delta < 0. {
        format!("↓ {}{suffix}", number(delta))
    } else {
        format!("→ 0{suffix}")
    };
    let palette = a.palette();
    let (meaning, color) = if delta == 0. || polarity == KpiPolarity::Neutral {
        (
            if delta == 0. { "Unchanged" } else { "Change" },
            palette.muted,
        )
    } else if (delta > 0.) == (polarity == KpiPolarity::HigherIsBetter) {
        ("Improvement", palette.success)
    } else {
        ("Regression", palette.danger)
    };
    (change, meaning, color)
}
