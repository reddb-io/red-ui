use super::{Appearance, ButtonStyle, Scheme, TextRole, Tone, feedback::colors as feedback_colors};
use gpui::{
    Animation, AnimationExt as _, AnyElement, App, Div, ElementId, InteractiveElement as _,
    IntoElement, ParentElement as _, RenderOnce, Role, SharedString, Stateful,
    StatefulInteractiveElement as _, Styled as _, TestSupportExt as _, Window,
    base::Disableable as _,
    component::{
        Sizable as _, Size,
        button::{Button, ButtonCustomVariant, ButtonVariants as _},
    },
    div,
    prelude::FluentBuilder as _,
};
use gpui_kit as gpui;
use std::{sync::Arc, time::Duration};

fn snackbar_frame<E: gpui::Styled>(
    pill: E,
    remaining: f32,
    distance: gpui::Pixels,
    dx: f32,
    dy: f32,
) -> E {
    let offset = distance * remaining;
    pill.relative()
        .left(offset * dx)
        .top(offset * dy)
        .opacity(1. - remaining)
}

/// How much of the capsule carries its semantic tone.
#[derive(Clone, Copy, Default, PartialEq, Eq)]
pub enum SnackbarPresentation {
    #[default]
    Discreet,
    Tonal,
}

/// Anchor in the nearest positioned container. Inline participates in normal layout.
#[derive(Clone, Copy, Default, PartialEq, Eq, Debug)]
pub enum SnackbarPosition {
    #[default]
    Inline,
    TopStart,
    TopCenter,
    TopEnd,
    BottomStart,
    BottomCenter,
    BottomEnd,
}

impl SnackbarPosition {
    fn top(self) -> bool {
        matches!(self, Self::TopStart | Self::TopCenter | Self::TopEnd)
    }
}

/// Entry and exit travel. Auto follows the vertical anchor and fades inline.
#[derive(Clone, Copy, Default, PartialEq, Eq, Debug)]
pub enum SnackbarMotion {
    #[default]
    Auto,
    FromTop,
    FromBottom,
    FromLeft,
    FromRight,
    Fade,
}

impl SnackbarMotion {
    fn direction(self, position: SnackbarPosition) -> (f32, f32) {
        match self {
            Self::Auto if position == SnackbarPosition::Inline => (0., 0.),
            Self::Auto if position.top() => (0., -1.),
            Self::Auto | Self::FromBottom => (0., 1.),
            Self::FromTop => (0., -1.),
            Self::FromLeft => (-1., 0.),
            Self::FromRight => (1., 0.),
            Self::Fade => (0., 0.),
        }
    }
}

/// A compact feedback message with an optional, independently styled action.
#[derive(IntoElement)]
pub struct Snackbar {
    appearance: Appearance,
    id: ElementId,
    message: SharedString,
    tone: Tone,
    presentation: SnackbarPresentation,
    position: SnackbarPosition,
    motion: SnackbarMotion,
    leaving: bool,
    leading: Option<AnyElement>,
    action: Option<Button>,
}

impl Snackbar {
    pub fn new(a: &Appearance, id: impl Into<ElementId>, message: impl Into<SharedString>) -> Self {
        Self {
            appearance: a.clone(),
            id: id.into(),
            message: message.into(),
            tone: Tone::Neutral,
            presentation: SnackbarPresentation::Discreet,
            position: SnackbarPosition::Inline,
            motion: SnackbarMotion::Auto,
            leaving: false,
            leading: None,
            action: None,
        }
    }
    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }
    pub fn presentation(mut self, presentation: SnackbarPresentation) -> Self {
        self.presentation = presentation;
        self
    }
    /// Exit duration. Hosts may unmount after this duration.
    pub const TRANSITION: Duration = Duration::from_millis(150);

    /// Duration of one entrance on the normal motion setting.
    pub const ENTRANCE: Duration = Duration::from_millis(250);

    pub fn position(mut self, position: SnackbarPosition) -> Self {
        self.position = position;
        self
    }

    pub fn motion(mut self, motion: SnackbarMotion) -> Self {
        self.motion = motion;
        self
    }

    /// Begin the exit and disable the action immediately.
    pub fn leaving(mut self, leaving: bool) -> Self {
        self.leaving = leaving;
        self
    }

    /// Replaces the tone mark with decorative content, such as a small workspace avatar.
    pub fn leading(mut self, visual: impl IntoElement) -> Self {
        self.leading = Some(visual.into_any_element());
        self
    }

    pub fn action(mut self, action: Button) -> Self {
        self.action = Some(action);
        self
    }

    /// A named, circular view action. Preserve the Button's native focus and event handling.
    pub fn view_action(
        a: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        variant: ButtonStyle,
        cx: &App,
    ) -> Button {
        Self::graphical_button(a, id, label, variant, cx).icon(crate::IconName::eye())
    }

    /// A circular, named action that can show any decorative element or short initials.
    pub fn visual_action(
        a: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        variant: ButtonStyle,
        visual: impl IntoElement,
        cx: &App,
    ) -> Button {
        Self::graphical_button(a, id, label, variant, cx)
            .size(a.spatial().control_height_md())
            .p_0()
            .child(Self::visual_frame(a).child(visual))
    }

    fn visual_frame(a: &Appearance) -> Div {
        let (extent, _) = a.system.tokens.content_control_heights(a.density());
        div()
            .size(extent)
            .flex_none()
            .flex()
            .items_center()
            .justify_center()
            .overflow_hidden()
            .rounded_full()
    }

    fn graphical_button(
        a: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        variant: ButtonStyle,
        cx: &App,
    ) -> Button {
        let label = label.into();
        let palette = a.palette();
        let button = Button::new(id)
            .accessibility_label(label.clone())
            .tooltip(label)
            .with_size(Size::Size(a.spatial().control_height_md()))
            .rounded(a.spatial().control_height_md() / 2.);
        if !matches!(variant, ButtonStyle::Primary) {
            return button.outline();
        }
        let surface = palette.primary.gpui();
        let (bg, ink, hover) = if let Some(colors) = palette.icon_action {
            (
                colors.background.gpui(),
                colors.foreground.gpui(),
                colors.active.gpui(),
            )
        } else {
            match a.scheme() {
                Scheme::Light => (
                    surface,
                    a.system.tokens.palette(Scheme::Light).canvas.gpui(),
                    surface.blend(palette.on_primary.gpui().opacity(0.08)),
                ),
                Scheme::Dark => {
                    let charcoal = |tone| {
                        palette
                            .on_primary
                            .gpui()
                            .blend(palette.muted.gpui().opacity(tone))
                    };
                    (charcoal(0.24), surface, charcoal(0.27))
                }
            }
        };
        button
            .custom(
                ButtonCustomVariant::new(cx)
                    .foreground(ink)
                    .hover(hover)
                    .active(hover),
            )
            .bg(bg)
    }

    /// The raw inline capsule for hosts supplying their own layout and animation.
    /// Use `present_with` to customize interaction and keep built-in positioning and motion.
    pub fn element(self) -> Stateful<Div> {
        let a = &self.appearance;
        let feedback = feedback_colors(a, self.tone);
        let tonal = self.presentation == SnackbarPresentation::Tonal;
        let surface = if tonal {
            feedback.surface
        } else {
            a.palette().raised
        }
        .gpui();
        let border = if tonal {
            surface.blend(feedback.border.gpui().opacity(0.5))
        } else {
            a.palette().border.gpui()
        };
        let glyph = match self.tone {
            Tone::Neutral => "•",
            Tone::Info => "ⓘ",
            Tone::Success => "✧",
            Tone::Warning => "⚠︎",
            Tone::Danger => "⊗",
        };
        let message_id =
            ElementId::NamedChild(std::sync::Arc::new(self.id.clone()), "message".into());
        div()
            .id(self.id)
            .flex()
            .items_center()
            .gap(a.spatial().gap_md())
            .rounded_full()
            .border_1()
            .border_color(border)
            .bg(surface)
            .pl(a.spatial().inset_md())
            .pr(a.control_inset())
            .py(a.spatial().gap_md())
            .child(
                a.text(TextRole::Caption)
                    .text_color(feedback.foreground.gpui())
                    .child(match self.leading {
                        Some(visual) => Self::visual_frame(a).child(visual).into_any_element(),
                        None => glyph.into_any_element(),
                    }),
            )
            .child(
                a.text(TextRole::Caption)
                    .id(message_id)
                    .when(!self.leaving, |message| {
                        message
                            .role(if matches!(self.tone, Tone::Danger) {
                                Role::Alert
                            } else {
                                Role::Status
                            })
                            .aria_label(self.message.clone())
                    })
                    .text_color(a.palette().ink.gpui())
                    .child(self.message),
            )
            .children(self.action.map(|button| {
                let button = if self.leaving {
                    button.tab_stop(false).disabled(true)
                } else {
                    button
                };
                div().ml(a.spatial().inset_md()).child(button)
            }))
    }

    /// Apply native placement and a single transition, keeping hover handlers on the capsule only.
    pub fn present_with(
        self,
        cx: &App,
        configure: impl FnOnce(Stateful<Div>) -> Stateful<Div>,
    ) -> AnyElement {
        self.present(cx.reduce_motion().then_some(1.), configure)
    }

    /// Render one static sample of a deliberately requested entrance, from 0 to 1.
    /// This method schedules no animation and is suitable for a gallery's playback control.
    pub fn entrance_frame(
        self,
        progress: f32,
        configure: impl FnOnce(Stateful<Div>) -> Stateful<Div>,
    ) -> AnyElement {
        self.present(Some(progress.clamp(0., 1.)), configure)
    }

    fn present(
        self,
        progress: Option<f32>,
        configure: impl FnOnce(Stateful<Div>) -> Stateful<Div>,
    ) -> AnyElement {
        let position = self.position;
        let (dx, dy) = self.motion.direction(position);
        let leaving = self.leaving;
        let transition = ElementId::NamedChild(
            Arc::new(self.id.clone()),
            if leaving { "exit" } else { "enter" }.into(),
        );
        let distance =
            self.appearance.spatial().control_height_md() + self.appearance.spatial().inset_md();
        let inset = self.appearance.spatial().inset_md();
        let slide_ms = self.appearance.motion_spec().slide_duration_ms;
        let pill = configure(self.element()).test_support();
        let frame = move |pill, progress: f32| {
            let remaining = if leaving {
                progress.powi(3)
            } else {
                (1. - progress).powi(3)
            };
            snackbar_frame(pill, remaining, distance, dx, dy)
        };
        let content = match progress {
            Some(t) => frame(pill, t).into_any_element(),
            None if slide_ms == 0 => frame(pill, 1.).into_any_element(),
            None => pill
                .with_animation(
                    transition,
                    Animation::new(Duration::from_millis(u64::from(if leaving {
                        (slide_ms * 3 / 4).max(1)
                    } else {
                        slide_ms
                    }))),
                    frame,
                )
                .into_any_element(),
        };
        if position == SnackbarPosition::Inline {
            return content;
        }
        let row = div().absolute().left(inset).right(inset).flex();
        let row = if position.top() {
            row.top(inset)
        } else {
            row.bottom(inset)
        };
        match position {
            SnackbarPosition::TopStart | SnackbarPosition::BottomStart => row.justify_start(),
            SnackbarPosition::TopEnd | SnackbarPosition::BottomEnd => row.justify_end(),
            _ => row.justify_center(),
        }
        .child(content)
        .into_any_element()
    }
}
impl RenderOnce for Snackbar {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        self.present_with(cx, |pill| pill)
    }
}

#[cfg(test)]
mod tests {
    use super::{SnackbarMotion as Motion, SnackbarPosition as Position};

    #[test]
    fn snackbar_direction_is_independent_of_placement() {
        for position in [
            Position::TopStart,
            Position::TopCenter,
            Position::TopEnd,
            Position::BottomStart,
            Position::BottomCenter,
            Position::BottomEnd,
        ] {
            for (motion, offset) in [
                (Motion::FromTop, (0., -1.)),
                (Motion::FromBottom, (0., 1.)),
                (Motion::FromLeft, (-1., 0.)),
                (Motion::FromRight, (1., 0.)),
                (Motion::Fade, (0., 0.)),
            ] {
                assert_eq!(motion.direction(position), offset);
            }
            assert_eq!(
                Motion::Auto.direction(position),
                (0., if position.top() { -1. } else { 1. })
            );
        }
        assert_eq!(Motion::Auto.direction(Position::Inline), (0., 0.));
    }
}
