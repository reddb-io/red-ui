use super::roving::RovingFocus;
use crate::{Appearance, Color, IconName, TextRole, TypeRole as _};
use gpui::{
    App, Axis, Div, ElementId, Hsla, InteractiveElement, IntoElement, ParentElement, Pixels,
    RenderOnce, SharedString, StatefulInteractiveElement, Styled, Window,
    base::{
        Checkbox as NativeCheckbox, Radio as NativeRadio, RadioGroup as NativeRadioGroup,
        Switch as NativeSwitch,
    },
    div,
    prelude::FluentBuilder as _,
    px,
};
use gpui_kit as gpui;
use std::rc::Rc;

pub use gpui::base::CheckboxState;

type Change<T> = Rc<dyn Fn(&T, &mut Window, &mut App)>;

struct ChoiceStyle {
    target: Pixels,
    glyph: Pixels,
    gap: Pixels,
    track: Pixels,
    thumb: Pixels,
    radius: Pixels,
    ink: Hsla,
    muted: Hsla,
    edge: Hsla,
    focus: Hsla,
    canvas: Hsla,
    off_track: Hsla,
    primary: Hsla,
    primary_active: Hsla,
    on_primary: Hsla,
}

impl ChoiceStyle {
    fn new(appearance: &Appearance) -> Self {
        let sizes = appearance
            .system
            .tokens
            .choice_spacing(appearance.density());
        let palette = appearance.palette();
        let roles = appearance.workspace_colors();
        let typography = appearance.system.tokens.typography();
        Self {
            target: px(sizes.target),
            glyph: px(sizes.glyph),
            gap: px(sizes.gap),
            track: px(sizes.switch_track),
            thumb: px(sizes.switch_thumb),
            radius: typography
                .choice_radius
                .map(px)
                .unwrap_or_else(|| appearance.radius()),
            ink: palette.ink.gpui(),
            muted: palette.muted.gpui(),
            edge: roles.edge.gpui(),
            focus: roles.focus.gpui(),
            canvas: palette.canvas.gpui(),
            off_track: appearance
                .config()
                .colors
                .muted
                .as_deref()
                .and_then(Color::from_hex)
                .unwrap_or(palette.sunken)
                .gpui(),
            primary: palette.primary.gpui(),
            primary_active: palette.primary_active.unwrap_or(palette.primary).gpui(),
            on_primary: palette.on_primary.gpui(),
        }
    }

    fn row<T: Styled + StatefulInteractiveElement>(
        &self,
        row: T,
        appearance: &Appearance,
        disabled: bool,
    ) -> T {
        let row = row
            .flex()
            .items_center()
            .gap(self.gap)
            .min_h(self.target)
            .min_w(self.target)
            .flex_shrink_0()
            .rounded(self.radius)
            .font_family(appearance.sans_family())
            .type_role(appearance, appearance.label_role())
            .text_color(if disabled { self.muted } else { self.ink });
        if disabled {
            row.cursor_not_allowed()
        } else {
            row.relative()
                .cursor_pointer()
                .focus_visible(|style| super::motion::focus_ring(style, self.focus))
        }
    }

    fn slot(&self) -> Div {
        div()
            .flex()
            .items_center()
            .justify_center()
            .size(self.target)
            .flex_shrink_0()
    }

    fn indicator(
        &self,
        selected: bool,
        disabled: bool,
        motion: super::motion::ControlFrame,
    ) -> Div {
        div()
            .flex()
            .items_center()
            .justify_center()
            .size(self.glyph * motion.scale)
            .flex_shrink_0()
            .border_1()
            .border_color(if motion.hovered {
                self.ink
            } else if selected {
                self.primary
            } else {
                self.edge
            })
            .bg(if selected && motion.hovered {
                self.primary_active
            } else if selected {
                self.primary
            } else {
                self.canvas
            })
            .when(disabled, |indicator| indicator.opacity(0.5))
    }
}

/// A controlled checkbox with a visible label and support for the mixed state.
#[derive(IntoElement)]
pub struct Checkbox {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    state: CheckboxState,
    disabled: bool,
    on_change: Option<Change<CheckboxState>>,
}

impl Checkbox {
    /// Creates a checkbox with a stable ID and the current value.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        state: CheckboxState,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: label.into(),
            state,
            disabled: false,
            on_change: None,
        }
    }

    /// Excludes the checkbox from activation and Tab navigation.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Requests a new value. Update the application's state and redraw in this callback.
    pub fn on_change(
        mut self,
        change: impl Fn(&CheckboxState, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_change = Some(Rc::new(change));
        self
    }
}

impl RenderOnce for Checkbox {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let appearance = self.appearance.for_app(cx);
        let style = ChoiceStyle::new(&appearance);
        let (control, motion) = super::motion::selection_motion(
            NativeCheckbox::new(self.id.clone()),
            self.id,
            &appearance,
            self.disabled,
            window,
            cx,
        );
        let indicator = style
            .indicator(
                self.state != CheckboxState::Unchecked,
                self.disabled,
                motion,
            )
            .rounded(style.radius)
            .when(self.state == CheckboxState::Checked, |indicator| {
                indicator.child(IconName::check(style.glyph * 0.85).text_color(style.on_primary))
            })
            .when(self.state == CheckboxState::Indeterminate, |indicator| {
                indicator.child(div().w(style.glyph / 2.).h(px(2.)).bg(style.on_primary))
            });
        style
            .row(
                control
                    .state(self.state)
                    .disabled(self.disabled)
                    .accessibility_label(self.label.clone())
                    .when_some(self.on_change, |control, change| {
                        control.on_change(move |state, _, window, cx| change(&state, window, cx))
                    }),
                &appearance,
                self.disabled,
            )
            .child(style.slot().child(indicator))
            .child(self.label)
    }
}

/// A controlled binary switch that keeps its on/off position visible without color.
#[derive(IntoElement)]
pub struct Switch {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    checked: bool,
    disabled: bool,
    on_change: Option<Change<bool>>,
}

impl Switch {
    /// Creates a switch with a stable ID and the current checked value.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        checked: bool,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: label.into(),
            checked,
            disabled: false,
            on_change: None,
        }
    }

    /// Excludes the switch from activation and Tab navigation.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Requests a new checked value. Update the application's state and redraw in this callback.
    pub fn on_change(mut self, change: impl Fn(&bool, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(change));
        self
    }
}

impl RenderOnce for Switch {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let appearance = self.appearance.for_app(cx);
        let style = ChoiceStyle::new(&appearance);
        let pad = ((style.track - style.thumb) / 2. - px(1.)).max(px(0.));
        let track_width = style.track * 1.75;
        let travel = (track_width - style.thumb - pad * 2. - px(2.)).max(px(0.));
        let press_ms = appearance.motion_spec().press_duration_ms;
        let checked = self.checked;
        let thumb_base = div().size(style.thumb).rounded_full().bg(if checked {
            style.on_primary
        } else {
            style.muted
        });
        let position = super::motion::transition_progress(
            self.id.clone(),
            checked,
            if self.disabled { 0 } else { press_ms },
            &appearance,
            window,
            cx,
        );
        let (control, motion) = super::motion::selection_motion(
            NativeSwitch::new(self.id.clone()),
            self.id,
            &appearance,
            self.disabled,
            window,
            cx,
        );
        let thumb = thumb_base.relative().left(travel * position);
        let track = div()
            .flex()
            .items_center()
            .flex_shrink_0()
            .h(style.track)
            .w(track_width)
            .px(pad)
            .rounded_full()
            .border_1()
            .border_color(if motion.hovered {
                style.ink
            } else if self.checked {
                style.primary
            } else {
                style.edge
            })
            .bg(if self.checked && motion.hovered {
                style.primary_active
            } else if self.checked {
                style.primary
            } else {
                style.off_track
            })
            .when(self.disabled, |track| track.opacity(0.5))
            .child(thumb);
        style
            .row(
                control
                    .checked(self.checked)
                    .disabled(self.disabled)
                    .accessibility_label(self.label.clone())
                    .when_some(self.on_change, |control, change| {
                        control
                            .on_change(move |checked, _, window, cx| change(&checked, window, cx))
                    }),
                &appearance,
                self.disabled,
            )
            .child(track)
            .child(self.label)
    }
}

/// One choice in a radio group. IDs must be unique and stable within the group.
pub struct RadioOption {
    id: usize,
    label: SharedString,
    description: Option<SharedString>,
    disabled: bool,
}

impl RadioOption {
    /// Creates a choice with an application-owned ID and a visible label.
    pub fn new(id: usize, label: impl Into<SharedString>) -> Self {
        Self {
            id,
            label: label.into(),
            description: None,
            disabled: false,
        }
    }

    /// Adds supporting text drawn below the label and announced by assistive technology.
    pub fn description(mut self, description: impl Into<SharedString>) -> Self {
        self.description = Some(description.into());
        self
    }

    /// Excludes this option from selection and keyboard navigation.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

/// A named, controlled group with a single Tab stop and arrow-key selection.
#[derive(IntoElement)]
pub struct RadioGroup {
    appearance: Appearance,
    id: ElementId,
    legend: SharedString,
    options: Vec<RadioOption>,
    selected: Option<usize>,
    disabled: bool,
    on_change: Option<Change<usize>>,
}

impl RadioGroup {
    /// Creates a vertical list of radio options under a visible legend.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        legend: impl Into<SharedString>,
        options: impl IntoIterator<Item = RadioOption>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            legend: legend.into(),
            options: options.into_iter().collect(),
            selected: None,
            disabled: false,
            on_change: None,
        }
    }

    /// Supplies the current selected option ID, if any.
    pub fn selected(mut self, selected: Option<usize>) -> Self {
        self.selected = selected;
        self
    }

    /// Excludes every option from activation and keyboard navigation.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Requests selection by option ID. The application stores the value and redraws.
    pub fn on_change(mut self, change: impl Fn(&usize, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(change));
        self
    }
}

impl RenderOnce for RadioGroup {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let appearance = self.appearance.for_app(cx);
        let style = ChoiceStyle::new(&appearance);
        let selected = self.selected;
        let enabled = self
            .options
            .iter()
            .filter(|option| !self.disabled && !option.disabled)
            .map(|option| option.id)
            .collect();
        let focus = window
            .use_keyed_state((self.id.clone(), "radio-focus"), cx, |_, _| {
                RovingFocus::default()
            })
            .read(cx)
            .prepare(enabled, selected, cx);
        let total = self.options.len();
        let rows = self
            .options
            .into_iter()
            .enumerate()
            .map(|(position, option)| {
                let disabled = self.disabled || option.disabled;
                let checked = selected == Some(option.id);
                let id = option.id;
                let target = ElementId::from((self.id.clone(), id.to_string()));
                let (radio, motion) = super::motion::selection_motion(
                    NativeRadio::new(target.clone()),
                    target,
                    &appearance,
                    disabled,
                    window,
                    cx,
                );
                let radio = radio
                    .set_position(position + 1, total)
                    .checked(checked)
                    .disabled(disabled)
                    .accessibility_label(option.label.clone())
                    .when_some(option.description.clone(), |row, description| {
                        row.aria_description(description)
                    })
                    .when_some(focus.target(id), |row, (handle, tab_stop)| {
                        row.track_focus(handle).tab_stop(tab_stop)
                    })
                    .when_some(self.on_change.clone(), |row, change| {
                        row.on_change(move |_, _, window, cx| change(&id, window, cx))
                    });
                style
                    .row(radio, &appearance, disabled)
                    .child(
                        style.slot().child(
                            style
                                .indicator(checked, disabled, motion)
                                .rounded_full()
                                .when(checked, |indicator| {
                                    indicator.child(
                                        div()
                                            .size(style.glyph * 0.4)
                                            .rounded_full()
                                            .bg(style.on_primary),
                                    )
                                }),
                        ),
                    )
                    .child(
                        div()
                            .flex()
                            .flex_col()
                            .min_w_0()
                            .gap(style.gap)
                            .child(option.label)
                            .when_some(option.description, |label, description| {
                                label.child(
                                    self.appearance
                                        .text(TextRole::Caption)
                                        .text_color(style.muted)
                                        .child(description),
                                )
                            }),
                    )
            })
            .collect::<Vec<_>>();
        NativeRadioGroup::new(self.id)
            .aria_label(self.legend.clone())
            .flex()
            .flex_col()
            .gap(style.gap)
            .on_key_down(move |event, window, cx| {
                let axis = match event.keystroke.key.as_str() {
                    "left" | "right" => Axis::Horizontal,
                    _ => Axis::Vertical,
                };
                if let Some(id) = focus.move_focus(axis, event, window, cx)
                    && Some(id) != selected
                    && let Some(change) = &self.on_change
                {
                    change(&id, window, cx);
                }
            })
            .child(
                self.appearance
                    .text(TextRole::Body)
                    .text_color(style.ink)
                    .child(self.legend),
            )
            .children(rows)
    }
}
