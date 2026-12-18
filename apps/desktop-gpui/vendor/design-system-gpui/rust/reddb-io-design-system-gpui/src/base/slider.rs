use crate::{Appearance, TextRole, TypeRole as _};
use gpui_kit as gpui;
use gpui_kit::{
    App, Bounds, BoxShadow, Element, ElementId, Entity, GlobalElementId, Hitbox,
    InspectorElementId, InteractiveElement, Interactivity, IntoElement, LayoutId, MouseButton,
    ParentElement as _, Pixels, Role, SharedString, StatefulInteractiveElement as _, Styled as _,
    TestSupportExt as _, Window,
    accesskit::{Action, ActionData},
    base::{LayoutDirection, LogicalStyledExt as _, SliderIndicator, SliderThumb, SliderTrack},
    div,
    prelude::FluentBuilder as _,
    px, relative,
};

pub use gpui::base::slider::{SliderEvent, SliderState, SliderValue};

/// A labeled, density-aware slider backed by GPUI Kit's numeric state.
#[derive(IntoElement)]
pub struct Slider {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    state: Entity<SliderState>,
    start_label: Option<SharedString>,
    disabled: bool,
}

impl Slider {
    /// Connects the slider to state owned by the view. The supplied ID names the end
    /// thumb or the single thumb. Subscribe to [SliderEvent] to observe changes.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        state: &Entity<SliderState>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: label.into(),
            state: state.clone(),
            start_label: None,
            disabled: false,
        }
    }

    /// Overrides the accessible name of the start thumb for range state.
    /// Its ID combines the slider ID and `start`. Supply a localized name for range sliders.
    pub fn start_label(mut self, label: impl Into<SharedString>) -> Self {
        self.start_label = Some(label.into());
        self
    }

    /// Prevents changes from the pointer, keyboard and assistive technology.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    fn thumb(
        &self,
        start: bool,
        position: f32,
        window: &mut Window,
        cx: &mut App,
    ) -> impl IntoElement + use<> {
        let appearance = &self.appearance.for_app(cx);
        let state = self.state.read(cx);
        let id = if start {
            (self.id.clone(), "start").into()
        } else {
            self.id.clone()
        };
        let value = state.value();
        let min = if !start && value.is_range() {
            value.start()
        } else {
            state.min_value()
        };
        let max = if start {
            value.end()
        } else {
            state.max_value()
        };
        let current = if start { value.start() } else { value.end() };
        let label = if start {
            self.start_label
                .clone()
                .unwrap_or_else(|| format!("{} (start)", self.label).into())
        } else {
            self.label.clone()
        };
        let step = state.accessibility_step();
        let focus = window
            .use_keyed_state((id.clone(), "slider-focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone()
            .tab_index(0)
            .tab_stop(!self.disabled);
        let rtl = LayoutDirection::global(cx).is_rtl();
        let diameter = px(appearance
            .system
            .tokens
            .choice_spacing(appearance.density())
            .glyph);
        let color = appearance.palette().primary.gpui();
        let ring = appearance.workspace_colors().focus.gpui();
        let state = &self.state;
        let pointer_focus = focus.clone();
        let move_thumb = move |delta: f32| {
            let state = state.clone();
            move |_: Option<&ActionData>, window: &mut Window, cx: &mut App| {
                state.update(cx, |state, cx| state.step_thumb(start, delta, window, cx));
            }
        };
        let thumb = div()
            .id(id)
            .role(Role::Slider)
            .aria_label(label)
            .aria_value(current.to_string())
            .aria_numeric_value(current.into())
            .aria_min_numeric_value(min.into())
            .aria_max_numeric_value(max.into())
            .aria_numeric_value_step(step.into())
            .aria_orientation(gpui::accesskit::Orientation::Horizontal)
            .absolute()
            .inset_s(relative(position), cx)
            .ms(-diameter / 2., cx)
            .top((appearance.spatial().gap_md() - diameter) / 2.)
            .size(diameter)
            .rounded_full()
            .bg(color)
            .when(!self.disabled, |thumb| {
                let motion = appearance.motion_spec();
                let tactile = motion.press_scale < 0.999;
                let glow = color.opacity((motion.glow_opacity * 1.4).max(0.22).min(0.6));
                thumb
                    .when(tactile, |thumb| {
                        thumb
                            .hover(move |style| {
                                style.shadow(vec![
                                    BoxShadow::new(px(0.), px(0.), glow).spread_radius(px(2.)),
                                ])
                            })
                            .active(move |style| {
                                style.shadow(vec![
                                    BoxShadow::new(px(0.), px(0.), glow).spread_radius(px(3.)),
                                ])
                            })
                    })
                    .focus_visible(move |style| {
                        style.shadow(vec![
                            BoxShadow::new(px(0.), px(0.), ring).spread_radius(px(2.)),
                        ])
                    })
                    .on_a11y_action(Action::Increment, move_thumb(step))
                    .on_a11y_action(Action::Decrement, move_thumb(-step))
                    .on_a11y_action(Action::SetValue, {
                        let state = state.clone();
                        move |data: Option<&ActionData>, window, cx| {
                            if let Some(ActionData::NumericValue(value)) = data
                                && value.is_finite()
                            {
                                state.update(cx, |state, cx| {
                                    let position = if start {
                                        state.value().start()
                                    } else {
                                        state.value().end()
                                    };
                                    state.step_thumb(
                                        start,
                                        (*value as f32).clamp(min, max) - position,
                                        window,
                                        cx,
                                    );
                                });
                            }
                        }
                    })
                    .on_key_down({
                        let state = state.clone();
                        move |event, window, cx| {
                            if event.keystroke.modifiers.modified() {
                                return;
                            }
                            let forward = if rtl { -step } else { step };
                            let delta = match event.keystroke.key.as_str() {
                                "right" => forward,
                                "left" => -forward,
                                "up" => step,
                                "down" => -step,
                                "pageup" => 10. * step,
                                "pagedown" => -10. * step,
                                "home" => min - current,
                                "end" => max - current,
                                _ => return,
                            };
                            state
                                .update(cx, |state, cx| state.step_thumb(start, delta, window, cx));
                            cx.stop_propagation();
                        }
                    })
            })
            .child(
                SliderThumb::new(state)
                    .start(start)
                    .disabled(self.disabled)
                    .size_full()
                    .when(!self.disabled, |native| {
                        native.block_mouse_except_scroll().capture_any_mouse_down(
                            move |event, window, cx| {
                                if event.button == MouseButton::Left {
                                    pointer_focus.focus(window, cx);
                                }
                            },
                        )
                    }),
            );
        SliderSemantics {
            inner: thumb,
            disabled: self.disabled,
            #[cfg(feature = "test-support")]
            focus: focus.downgrade(),
        }
        .test_support()
        .when(!self.disabled || focus.is_focused(window), |thumb| {
            thumb.track_focus(&focus)
        })
    }
}

// GPUI exposes numeric and action builders on Div; its disabled flag lives on the node.
struct SliderSemantics<E> {
    inner: E,
    disabled: bool,
    #[cfg(feature = "test-support")]
    focus: gpui::WeakFocusHandle,
}

impl<E: InteractiveElement> InteractiveElement for SliderSemantics<E> {
    fn interactivity(&mut self) -> &mut Interactivity {
        self.inner.interactivity()
    }
}

impl<E: Element<PrepaintState = Option<Hitbox>>> Element for SliderSemantics<E> {
    type RequestLayoutState = E::RequestLayoutState;
    type PrepaintState = E::PrepaintState;

    fn id(&self) -> Option<ElementId> {
        self.inner.id()
    }
    fn source_location(&self) -> Option<&'static std::panic::Location<'static>> {
        self.inner.source_location()
    }
    fn request_layout(
        &mut self,
        id: Option<&GlobalElementId>,
        inspector: Option<&InspectorElementId>,
        window: &mut Window,
        cx: &mut App,
    ) -> (LayoutId, Self::RequestLayoutState) {
        self.inner.request_layout(id, inspector, window, cx)
    }
    fn prepaint(
        &mut self,
        id: Option<&GlobalElementId>,
        inspector: Option<&InspectorElementId>,
        bounds: Bounds<Pixels>,
        layout: &mut Self::RequestLayoutState,
        window: &mut Window,
        cx: &mut App,
    ) -> Self::PrepaintState {
        #[cfg(feature = "test-support")]
        if !self.disabled
            && let Some(id) = id
        {
            crate::automation::bind_slider(window, cx, id, &self.focus);
        }
        self.inner
            .prepaint(id, inspector, bounds, layout, window, cx)
    }
    fn paint(
        &mut self,
        id: Option<&GlobalElementId>,
        inspector: Option<&InspectorElementId>,
        bounds: Bounds<Pixels>,
        layout: &mut Self::RequestLayoutState,
        prepaint: &mut Self::PrepaintState,
        window: &mut Window,
        cx: &mut App,
    ) {
        self.inner
            .paint(id, inspector, bounds, layout, prepaint, window, cx);
    }
    fn a11y_role(&self) -> Option<Role> {
        self.inner.a11y_role()
    }
    fn write_a11y_info(&self, node: &mut gpui::accesskit::Node) {
        self.inner.write_a11y_info(node);
        if self.disabled {
            node.set_disabled();
        }
    }
}

impl gpui::RenderOnce for Slider {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let appearance = &self.appearance;
        let palette = appearance.palette();
        let radius = appearance.spatial().gap_md() / 2.;
        let inset = px(appearance
            .system
            .tokens
            .choice_spacing(appearance.density())
            .glyph)
            / 2.;
        let state = self.state.read(cx);
        let value = state.value();
        let position = state.percentage();
        let range = value.is_range();
        let start = range.then(|| self.thumb(true, position.start, window, cx));
        let end = self.thumb(false, position.end, window, cx);
        let value_text = match value {
            SliderValue::Single(value) => value.to_string(),
            SliderValue::Range(start, end) => format!("{start} – {end}"),
        };
        let release = window.listener_for(&self.state, |state, _, _, cx| state.handle_release(cx));
        let release_out =
            window.listener_for(&self.state, |state, _, _, cx| state.handle_release(cx));
        div()
            .flex()
            .flex_col()
            .gap(appearance.spatial().gap_md())
            .font_family(appearance.sans_family())
            .type_role(appearance, appearance.label_role())
            .text_color(palette.ink.gpui())
            .child(self.label.clone())
            .child(
                div()
                    .id((self.id.clone(), "track"))
                    .when(self.disabled, |row| row.opacity(0.5).cursor_not_allowed())
                    .when(!self.disabled, |row| {
                        row.cursor_pointer()
                            .on_mouse_up(MouseButton::Left, release)
                            .on_mouse_up_out(MouseButton::Left, release_out)
                    })
                    .px(inset)
                    .child(
                        SliderTrack::new(&self.state)
                            .disabled(self.disabled)
                            .flex()
                            .items_center()
                            .h(appearance.spatial().control_height_md())
                            .w_full()
                            .child(
                                SliderIndicator::new(&self.state)
                                    .relative()
                                    .w_full()
                                    .h(radius * 2.)
                                    .rounded(radius)
                                    .bg(appearance.workspace_colors().edge.gpui())
                                    .child(
                                        div()
                                            .absolute()
                                            .h_full()
                                            .rounded(radius)
                                            .inset_s(relative(position.start), cx)
                                            .inset_e(relative(1. - position.end), cx)
                                            .bg(palette.primary.gpui()),
                                    )
                                    .children(start)
                                    .child(end),
                            ),
                    ),
            )
            .child(
                appearance
                    .text(TextRole::Caption)
                    .text_color(palette.muted.gpui())
                    .child(value_text),
            )
    }
}
