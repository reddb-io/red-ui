use super::label_size;
use crate::Appearance;
use gpui::{
    Animation, AnimationExt as _, App, ElementId, Hsla, IntoElement, ParentElement as _,
    RenderOnce, SharedString, StatefulInteractiveElement as _, Styled as _, Window,
    base::{
        LogicalStyledExt as _, Progress as KitProgress, ProgressIndicator, ProgressTrack,
        Transition,
        plot::shape::{Arc, ArcData},
        transition,
    },
    canvas,
    component::ActiveTheme as _,
    div,
    prelude::FluentBuilder as _,
    px, relative,
};
use gpui_kit as gpui;
use std::{f32::consts::TAU, time::Duration};

/// Semantic meaning shared by Base feedback and measurement components.
#[derive(Clone, Copy, Default)]
pub enum Tone {
    #[default]
    Neutral,
    Info,
    Success,
    Warning,
    Danger,
}

struct Reading {
    value: Option<f32>,
    label: SharedString,
    tone: Tone,
}

impl Reading {
    fn new(value: Option<f32>, label: SharedString) -> Self {
        Self {
            value: value
                .filter(|value| value.is_finite())
                .map(|value| value.clamp(0., 100.)),
            label,
            tone: Tone::Neutral,
        }
    }

    fn root(&self, id: ElementId) -> KitProgress {
        KitProgress::new(id)
            .accessibility_label(self.label.clone())
            .indeterminate(self.value.is_none())
            .when_some(self.value, |root, value| {
                root.value(value).aria_value(format_percent(value))
            })
    }
}

pub(super) fn measure_colors(appearance: &Appearance, tone: Tone) -> (Hsla, Hsla) {
    let palette = appearance.palette();
    let colors = appearance.system.tokens.measure_colors(appearance.scheme());
    let fill = match tone {
        Tone::Neutral => palette.ink,
        Tone::Info => colors.info,
        Tone::Success => palette.success,
        Tone::Warning => colors.warning,
        Tone::Danger => palette.danger,
    };
    (colors.muted_surface.gpui(), fill.gpui())
}

fn format_percent(value: f32) -> String {
    format!("{}%", value.round() as u8)
}

pub(super) fn animated_percent(
    id: &ElementId,
    value: f32,
    window: &mut Window,
    cx: &mut App,
) -> f32 {
    let motion = cx.theme().motion_tokens();
    let transition_style =
        Transition::new(motion.duration_normal).easing(motion.easing_move.clone());
    transition(
        (id.clone(), "progress-value"),
        value,
        transition_style,
        window,
        cx,
    )
    .clamp(0., 100.)
}

/// Linear progress with a density-sized track and an accessible label.
#[derive(IntoElement)]
pub struct Progress {
    appearance: Appearance,
    id: ElementId,
    reading: Reading,
    summary: bool,
}

impl Progress {
    /// Creates a progress bar. Pass a percentage or use `None` for work without a known total.
    /// Finite values clamp to 0–100 and non-finite values render as indeterminate.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        value: Option<f32>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            reading: Reading::new(value, label.into()),
            summary: false,
        }
    }

    /// Sets the semantic tone. The default uses neutral ink.
    pub fn tone(mut self, tone: Tone) -> Self {
        self.reading.tone = tone;
        self
    }

    /// Shows the supplied label and, for known progress, the rounded percentage.
    pub fn summary(mut self, summary: bool) -> Self {
        self.summary = summary;
        self
    }
}

impl RenderOnce for Progress {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let appearance = &self.appearance;
        let thickness = appearance.spacing().gap();
        let radius = thickness / 2.;
        let (track_color, fill_color) = measure_colors(appearance, self.reading.tone);
        let indicator = ProgressIndicator::new()
            .h_full()
            .rounded(radius)
            .bg(fill_color);
        let indicator = if let Some(value) = self.reading.value {
            let width = animated_percent(&self.id, value, window, cx) / 100.;
            indicator
                .absolute()
                .inset_s(px(0.), cx)
                .top_0()
                .w(relative(width))
                .into_any_element()
        } else {
            let indicator = indicator.w(relative(1. / 3.));
            if cx.reduce_motion() {
                indicator.into_any_element()
            } else {
                indicator
                    .with_animation(
                        "progress-pulse",
                        Animation::new(Duration::from_secs(2)).repeat(),
                        |indicator, phase| {
                            indicator.opacity(1. - 0.35 * (1. - (phase * TAU).cos()) / 2.)
                        },
                    )
                    .into_any_element()
            }
        };
        self.reading
            .root(self.id)
            .w_full()
            .flex()
            .flex_col()
            .gap(px(appearance
                .system
                .tokens
                .choice_spacing(appearance.density())
                .gap))
            .when(self.summary, |root| {
                root.child(
                    div()
                        .flex()
                        .items_center()
                        .justify_between()
                        .gap(thickness)
                        .font_family(appearance.sans_family())
                        .text_size(label_size(appearance))
                        .text_color(appearance.palette().ink.gpui())
                        .child(div().min_w_0().truncate().child(self.reading.label.clone()))
                        .when_some(self.reading.value, |summary, value| {
                            summary.child(div().flex_shrink_0().child(format_percent(value)))
                        }),
                )
            })
            .child(
                ProgressTrack::new()
                    .relative()
                    .flex()
                    .justify_center()
                    .w_full()
                    .h(thickness)
                    .overflow_hidden()
                    .rounded(radius)
                    .bg(track_color)
                    .child(indicator),
            )
    }
}

/// Circular progress with a percentage centered in a density-sized ring.
#[derive(IntoElement)]
pub struct RadialProgress {
    appearance: Appearance,
    id: ElementId,
    reading: Reading,
}

impl RadialProgress {
    /// Creates a ring using the medium control height for its size.
    /// Finite percentages clamp to 0–100. Missing or non-finite values are indeterminate.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        value: Option<f32>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            reading: Reading::new(value, label.into()),
        }
    }

    /// Sets the semantic tone. The default uses neutral ink.
    pub fn tone(mut self, tone: Tone) -> Self {
        self.reading.tone = tone;
        self
    }
}

impl RenderOnce for RadialProgress {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let appearance = &self.appearance;
        let (track_color, fill_color) = measure_colors(appearance, self.reading.tone);
        let root = self
            .reading
            .root(self.id.clone())
            .relative()
            .flex()
            .flex_shrink_0()
            .items_center()
            .justify_center()
            .size(appearance.spacing().row() * 2.)
            .font_family(appearance.sans_family())
            .text_size(label_size(appearance))
            .text_color(appearance.palette().ink.gpui());
        if let Some(value) = self.reading.value {
            let sweep = animated_percent(&self.id, value, window, cx) / 100. * TAU;
            root.child(ring(track_color, fill_color, 0., sweep))
                .child(div().relative().child(format_percent(value)))
                .into_any_element()
        } else if cx.reduce_motion() {
            root.child(ring(track_color, fill_color, 0., TAU / 4.))
                .into_any_element()
        } else {
            root.with_animation(
                "radial-progress-rotation",
                Animation::new(Duration::from_secs(1)).repeat(),
                move |root, phase| {
                    let start = phase * TAU;
                    root.child(ring(track_color, fill_color, start, TAU / 4.))
                },
            )
            .into_any_element()
        }
    }
}

fn ring(track: Hsla, fill: Hsla, start: f32, sweep: f32) -> impl IntoElement {
    canvas(
        |_, _, _| (),
        move |bounds, (), window, _| {
            let radius = bounds.size.width.min(bounds.size.height).as_f32() * 17. / 36.;
            let arc = Arc::new()
                .outer_radius(radius)
                .inner_radius(radius * 14. / 17.);
            arc.paint(&ArcData::new(&(), 0, 100., 0., TAU), track, &bounds, window);
            if sweep > 0. {
                arc.paint(
                    &ArcData::new(&(), 1, sweep, start, start + sweep),
                    fill,
                    &bounds,
                    window,
                );
            }
        },
    )
    .absolute()
    .top_0()
    .left_0()
    .size_full()
}
