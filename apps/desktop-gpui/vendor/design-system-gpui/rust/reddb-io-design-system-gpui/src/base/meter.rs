use super::progress::{animated_percent, measure_colors};
use crate::{Appearance, TypeRole as _, base::Tone};
use gpui_kit::{
    App, ElementId, InteractiveElement as _, IntoElement, ParentElement as _, RenderOnce, Role,
    SharedString, StatefulInteractiveElement as _, Styled as _, TestSupportExt as _, Window,
    base::{LogicalStyledExt as _, ProgressIndicator, ProgressTrack},
    div, px, relative,
};

/// Placement of the meter's track relative to its visible reading.
#[derive(Clone, Copy, Default)]
pub enum MeterLayout {
    #[default]
    Stacked,
    Inline,
}

/// A read-only measurement over a finite range.
#[derive(IntoElement)]
pub struct Meter {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    value: f64,
    min: f64,
    max: f64,
    tone: Tone,
    layout: MeterLayout,
    label_hidden: bool,
    value_hidden: bool,
    format: Option<Box<dyn Fn(f64) -> SharedString>>,
}

impl Meter {
    /// Creates a meter over 0 through 100 with a visible label and percent.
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
            value,
            min: 0.,
            max: 100.,
            tone: Tone::Neutral,
            layout: MeterLayout::Stacked,
            label_hidden: false,
            value_hidden: false,
            format: None,
        }
    }

    /// Sets the measurement range. Non-finite or reversed bounds are normalized.
    pub fn range(mut self, min: f64, max: f64) -> Self {
        self.min = min;
        self.max = max;
        self
    }

    /// Sets the feedback tone of the filled track.
    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }

    /// Shows the track alongside or beneath the reading.
    pub fn layout(mut self, layout: MeterLayout) -> Self {
        self.layout = layout;
        self
    }

    /// Hides the visible label while keeping the accessible name.
    pub fn label_hidden(mut self, hidden: bool) -> Self {
        self.label_hidden = hidden;
        self
    }

    /// Hides the visible formatted reading while keeping `aria-valuetext` intact.
    /// Pair with `label_hidden(true)` when a composite such as `UsageMeter` renders
    /// its own header row above the track.
    pub fn value_hidden(mut self, hidden: bool) -> Self {
        self.value_hidden = hidden;
        self
    }

    /// Formats the clamped reading for display and assistive technology.
    pub fn format_value(mut self, format: impl Fn(f64) -> SharedString + 'static) -> Self {
        self.format = Some(Box::new(format));
        self
    }
}

impl RenderOnce for Meter {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let appearance = &self.appearance.for_app(cx);
        let spacing = appearance.spatial();
        let palette = appearance.palette();
        let (min, max, value, percent) = normalize(self.min, self.max, self.value);
        let text = self.format.map_or_else(
            || format!("{:.0}%", percent.round()).into(),
            |format| format(value),
        );
        let (track, fill) = measure_colors(appearance, self.tone);
        let thickness = spacing.gap_md();
        let width = animated_percent(appearance, &self.id, percent as f32, window, cx) / 100.;
        let track = ProgressTrack::new()
            .relative()
            .h(thickness)
            .overflow_hidden()
            .rounded(thickness / 2.)
            .bg(track)
            .child(
                ProgressIndicator::new()
                    .absolute()
                    .inset_s(px(0.), cx)
                    .top_0()
                    .h_full()
                    .w(relative(width))
                    .rounded(thickness / 2.)
                    .bg(fill),
            );
        let show_summary = !self.label_hidden || !self.value_hidden;
        let summary = show_summary.then(|| {
            div()
                .flex()
                .items_baseline()
                .justify_between()
                .gap(spacing.gap_md())
                .font_family(appearance.sans_family())
                .type_role(appearance, appearance.label_role())
                .children(
                    (!self.label_hidden).then_some(
                        div()
                            .min_w_0()
                            .truncate()
                            .text_color(palette.ink.gpui())
                            .child(self.label.clone()),
                    ),
                )
                .children(
                    (!self.value_hidden).then_some(
                        div()
                            .flex_shrink_0()
                            .text_color(palette.muted.gpui())
                            .child(text.clone()),
                    ),
                )
        });
        let root = div()
            .id(self.id)
            .test_support()
            .role(Role::Meter)
            .aria_label(self.label)
            .aria_min_numeric_value(min)
            .aria_max_numeric_value(max)
            .aria_numeric_value(value)
            .aria_value(text)
            .w_full()
            .min_w_0()
            .flex();
        match self.layout {
            MeterLayout::Stacked => root
                .flex_col()
                .gap(px(appearance
                    .system
                    .tokens
                    .choice_spacing(appearance.density())
                    .gap))
                .children(summary)
                .child(track.w_full()),
            MeterLayout::Inline => root
                .items_center()
                .gap(spacing.gap_md())
                .child(track.min_w_0().flex_1())
                .children(summary.map(|row| row.flex_shrink_0())),
        }
    }
}

fn normalize(min: f64, max: f64, value: f64) -> (f64, f64, f64, f64) {
    let min = if min.is_finite() { min } else { 0. };
    let max = if max.is_finite() { max } else { min + 100. };
    let (min, max) = if max.is_finite() && max > min {
        (min, max)
    } else if min == f64::MAX {
        (min.next_down(), min)
    } else {
        (min, (min + 1.).max(min.next_up()))
    };
    let value = if value.is_finite() {
        value.clamp(min, max)
    } else {
        min
    };
    let span = max - min;
    let fraction = if span.is_finite() {
        (value - min) / span
    } else {
        (value / 2. - min / 2.) / (max / 2. - min / 2.)
    };
    (min, max, value, fraction * 100.)
}

#[cfg(test)]
mod tests {
    use super::normalize;

    #[test]
    fn keeps_the_reading_finite_across_the_range() {
        assert_eq!(normalize(10., 5., 12.), (10., 11., 11., 100.));
        assert_eq!(normalize(f64::NAN, 40., f64::NAN), (0., 40., 0., 0.));
        assert_eq!(normalize(-f64::MAX, f64::MAX, 0.).3, 50.);
        assert_eq!(normalize(f64::MAX, 0., f64::MAX).3, 100.);
    }
}
