use super::Field;
use crate::{Appearance, IconName};
use gpui_kit::{
    App, AppContext as _, Context, ElementId, Entity, Focusable as _, InteractiveElement as _,
    IntoElement, ParentElement as _, RenderOnce, SharedString, StatefulInteractiveElement as _,
    Styled as _, Subscription, TestSupportExt as _, TextAlign, Window,
    base::{Button, NumberInput},
    component::{
        Sizable as _, Size,
        input::{Input, InputEvent, InputState},
    },
    div, px,
};

/// Initial value and stepping constraints for a NumberField.
#[derive(Clone, Copy, Debug)]
pub struct NumberFieldOptions {
    /// Finite initial value. `None` leaves the input empty.
    pub value: Option<f64>,
    /// Inclusive lower bound used by the native editor on stepping and blur.
    pub min: Option<f64>,
    /// Inclusive upper bound used by the native editor on stepping and blur.
    pub max: Option<f64>,
    /// Positive finite increment.
    pub step: f64,
}

impl Default for NumberFieldOptions {
    fn default() -> Self {
        Self {
            value: None,
            min: None,
            max: None,
            step: 1.,
        }
    }
}

/// Persistent numeric editor state. Store one per field in the owning view.
#[derive(Clone)]
pub struct NumberFieldState(Entity<InputState>);

impl NumberFieldState {
    /// Creates an editor. Invalid or reversed bounds, non-finite values and non-positive steps fail.
    pub fn new(
        window: &mut Window,
        cx: &mut App,
        options: NumberFieldOptions,
    ) -> Result<Self, &'static str> {
        if [options.value, options.min, options.max]
            .into_iter()
            .flatten()
            .any(|value| !value.is_finite())
            || !options.step.is_finite()
            || options.step <= 0.
            || options
                .min
                .zip(options.max)
                .is_some_and(|(min, max)| min > max)
        {
            return Err(
                "NumberField requires finite values, ordered bounds and a positive finite step",
            );
        }
        Ok(Self(cx.new(|cx| {
            let mut state = InputState::new(window, cx)
                .step(options.step)
                .default_value(number_text(options.value));
            if let Some(min) = options.min {
                state = state.min(min);
            }
            if let Some(max) = options.max {
                state = state.max(max);
            }
            state
        })))
    }

    /// Returns the current finite number, or `None` for an empty or unfinished edit.
    pub fn value(&self, cx: &App) -> Option<f64> {
        self.0
            .read(cx)
            .unmask_value()
            .parse::<f64>()
            .ok()
            .filter(|value| value.is_finite())
    }

    /// Sets the editor without emitting a change event. Passing `None` clears it.
    pub fn set_value(&self, value: Option<f64>, window: &mut Window, cx: &mut App) {
        self.0.update(cx, |state, cx| {
            state.set_value(number_text(value), window, cx)
        });
    }

    /// Subscribes to native edits and steps. Keep the returned subscription in the view.
    pub fn on_change<T: 'static>(
        &self,
        window: &Window,
        cx: &mut Context<T>,
        mut handler: impl FnMut(&mut T, Option<f64>, &mut Window, &mut Context<T>) + 'static,
    ) -> Subscription {
        let state = self.clone();
        cx.subscribe_in(&self.0, window, move |view, _, event, window, cx| {
            if matches!(event, InputEvent::Change) {
                handler(view, state.value(cx), window, cx);
            }
        })
    }
}

fn number_text(value: Option<f64>) -> String {
    value
        .filter(|value| value.is_finite())
        .map_or_else(String::new, |value| value.to_string())
}

/// A labeled RedDB number editor with native keyboard and pointer stepping.
#[derive(IntoElement)]
pub struct NumberField {
    field: Field,
    state: NumberFieldState,
    decrement: SharedString,
    increment: SharedString,
    disabled: bool,
}

impl NumberField {
    /// Renders an existing editor. The observed step buttons use
    /// `(id, "decrement")` and `(id, "increment")`.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        state: &NumberFieldState,
    ) -> Self {
        Self::in_field(Field::new(appearance, id, label), state)
    }

    /// Renders an editor with the field's requirement and validation feedback.
    pub fn in_field(field: Field, state: &NumberFieldState) -> Self {
        Self {
            field,
            state: state.clone(),
            decrement: "Decrease value".into(),
            increment: "Increase value".into(),
            disabled: false,
        }
    }

    /// Supplies localized accessible names for the two step buttons.
    pub fn step_labels(
        mut self,
        decrement: impl Into<SharedString>,
        increment: impl Into<SharedString>,
    ) -> Self {
        self.decrement = decrement.into();
        self.increment = increment.into();
        self
    }

    /// Disables editing and both step buttons.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

impl RenderOnce for NumberField {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let appearance = &self.field.appearance;
        let palette = appearance.palette();
        let workspace = appearance.workspace_colors();
        let size = appearance.spatial().control_height_md();
        let focused = self.state.0.focus_handle(cx).is_focused(window);
        let edge = if focused && !self.disabled {
            workspace.focus
        } else {
            self.field.border_color()
        };
        let stepper = |part, label, icon| {
            step_button(
                (self.field.id.clone(), part).into(),
                label,
                icon,
                appearance,
            )
        };
        let decrement = stepper("decrement", self.decrement, IconName::ChevronDown);
        let increment = stepper("increment", self.increment, IconName::ChevronUp);
        let input = NumberInput::new(&self.state.0)
            .disabled(self.disabled)
            .accessibility_label(self.field.control_label())
            .size_full()
            .decrement_button(move |_| decrement)
            .increment_button(move |_| increment)
            .input(
                Input::new(&self.state.0)
                    .aria_label(self.field.control_label())
                    .appearance(false)
                    .with_size(Size::Size(size))
                    .disabled(self.disabled)
                    .h_full()
                    .text_align(TextAlign::Center),
            );
        let control = div()
            .h(size)
            .min_w_0()
            .rounded(appearance.radius())
            .border_1()
            .border_color(edge.gpui())
            .bg(palette.canvas.gpui())
            .child(input);
        div()
            .id(self.field.id.clone())
            .test_support()
            .child(self.field.control(
                (!self.disabled).then(|| self.state.0.focus_handle(cx)),
                control,
            ))
    }
}

fn step_button(
    id: ElementId,
    label: SharedString,
    icon: IconName,
    appearance: &Appearance,
) -> Button {
    let palette = appearance.palette();
    let hover = palette.hover.gpui();
    let pressed = palette.selected.gpui();
    let glyph = appearance
        .system
        .tokens
        .choice_spacing(appearance.density())
        .glyph;
    Button::new(id)
        .accessibility_label(label)
        .h_full()
        .w(appearance.spatial().control_height_md())
        .text_color(palette.ink.gpui())
        .hover(move |style| style.bg(hover))
        .active(move |style| style.bg(pressed))
        .child(icon.render(px(glyph)))
}
