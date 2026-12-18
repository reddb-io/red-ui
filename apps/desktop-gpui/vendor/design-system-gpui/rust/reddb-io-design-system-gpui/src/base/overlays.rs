use super::{motion::surface_pop, navigation::nav_control};
use crate::{Appearance, ButtonStyle, TextRole, TypeRole as _};
use gpui_kit::{
    AnyElement, App, Bounds, ClickEvent, ElementId, Entity, FocusHandle, Focusable as _,
    FontWeight, HitboxBehavior, InteractiveElement as _, IntoElement, MouseMoveEvent, ParentElement as _,
    Pixels, RenderOnce, Role, SharedString, StatefulInteractiveElement as _, Styled as _,
    Subscription, TestSupportExt as _, WeakEntity, Window,
    base::{
        Align, Button, Disableable as _, ElementExt as _, FocusTrapElement as _, POPUP_PRIORITY,
        Placement, PopoverState, Positioner,
    },
    canvas,
    component::{ActiveTheme as _, ThemeStyled as _},
    deferred, div,
    prelude::FluentBuilder as _,
    px,
};
use std::{cell::Cell, rc::Rc};

type OpenChange = Rc<dyn Fn(&bool, &mut Window, &mut App)>;
type Surface = Box<dyn FnOnce(PopoverPanel, &mut Window, &mut App) -> AnyElement>;
type Click = Box<dyn Fn(&ClickEvent, &mut Window, &mut App)>;

/// A handle for a control inside a popover to dismiss that popover.
#[derive(Clone)]
pub struct PopoverPanel(WeakEntity<PopoverState>);

impl PopoverPanel {
    /// Dismisses the current panel and restores the previous focus when focus is inside.
    pub fn dismiss(&self, window: &mut Window, cx: &mut App) {
        let _ = self.0.update(cx, |state, cx| state.dismiss(window, cx));
    }
}

/// An anchored, labeled dialog with a RedDB Button trigger.
#[derive(IntoElement)]
pub struct Popover {
    appearance: Appearance,
    id: ElementId,
    trigger_label: SharedString,
    trigger_icon: Option<gpui_kit::component::Icon>,
    content_label: SharedString,
    content: Option<Surface>,
    field: Option<AnyElement>,
    width: Pixels,
    open: Option<bool>,
    disabled: bool,
    placement: Placement,
    align: Align,
    outside_closes: bool,
    on_open_change: Option<OpenChange>,
}

impl Popover {
    /// Creates a popover. The observed trigger and panel use the IDs
    /// `(id, "trigger")` and `(id, "panel")`, respectively.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        trigger_label: impl Into<SharedString>,
        content_label: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            trigger_label: trigger_label.into(),
            trigger_icon: None,
            content_label: content_label.into(),
            content: None,
            field: None,
            width: px(320.),
            open: None,
            disabled: false,
            placement: Placement::Bottom,
            align: Align::Start,
            outside_closes: true,
            on_open_change: None,
        }
    }

    /// Use a compact icon button while keeping the accessible trigger name.
    pub fn trigger_icon(mut self, icon: gpui_kit::component::Icon) -> Self {
        self.trigger_icon = Some(icon);
        self
    }

    /// Uses an existing field as the anchor. The field controls opening and focus.
    pub(crate) fn anchored_to(mut self, field: impl IntoElement, width: Pixels) -> Self {
        self.field = Some(field.into_any_element());
        self.width = width;
        self
    }

    /// Builds application-owned content on views of the open panel.
    pub fn content<E: IntoElement>(
        mut self,
        content: impl FnOnce(PopoverPanel, &mut Window, &mut App) -> E + 'static,
    ) -> Self {
        self.content = Some(Box::new(move |panel, window, cx| {
            content(panel, window, cx).into_any_element()
        }));
        self
    }

    /// Supplies the controlled open value. Omitting this uses local open state.
    pub fn open(mut self, open: bool) -> Self {
        self.open = Some(open);
        self
    }

    /// Disables the trigger. A controlled consumer may still open the panel.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Prefers a side of the trigger and an alignment along that side.
    pub fn placement(mut self, placement: Placement, align: Align) -> Self {
        self.placement = placement;
        self.align = align;
        self
    }

    /// Sets whether presses outside the trigger and panel dismiss it.
    pub fn outside_closes(mut self, closes: bool) -> Self {
        self.outside_closes = closes;
        self
    }

    /// Reports user-triggered opening and dismissal. Store the value when controlling open state.
    pub fn on_open_change(
        mut self,
        change: impl Fn(&bool, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_open_change = Some(Rc::new(change));
        self
    }
}

impl RenderOnce for Popover {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let appearance = &self.appearance.for_app(cx);
        let state = window.use_keyed_state((self.id.clone(), "popover-state"), cx, |_, cx| {
            PopoverState::new(false, cx)
        });
        state.update(cx, |state, cx| {
            state.set_on_open_change(self.on_open_change);
            if let Some(open) = self.open {
                state.sync_open(open, window, cx);
            }
        });
        let open = state.read(cx).is_open();
        let anchor =
            window.use_keyed_state(
                (self.id.clone(), "anchor"),
                cx,
                |_, _| None::<Bounds<Pixels>>,
            );
        let bounds = *anchor.read(cx);
        let trigger_focus = window
            .use_keyed_state((self.id.clone(), "trigger-focus"), cx, |_, cx| {
                cx.focus_handle()
            })
            .read(cx)
            .clone();
        let external = self.field.is_some();
        let trigger = self.field.unwrap_or_else(|| {
            let toggle = {
                let state = state.clone();
                let focus = trigger_focus.clone();
                move |_: &ClickEvent, window: &mut Window, cx: &mut App| {
                    state.update(cx, |state, cx| {
                        if !state.is_open() {
                            focus.focus(window, cx);
                        }
                        state.toggle_open(window, cx);
                    });
                }
            };
            if let Some(icon) = self.trigger_icon {
                return super::IconButton::new(
                    appearance, (self.id.clone(), "trigger"), self.trigger_label, icon,
                )
                .disabled(self.disabled)
                .selected(open)
                .expanded(open)
                .managed_focus(&trigger_focus, true)
                .on_click(toggle)
                .into_any_element();
            }
            appearance
                .button(
                    (self.id.clone(), "trigger"),
                    self.trigger_label,
                    ButtonStyle::Outline,
                    None,
                )
                .disabled(self.disabled)
                .aria_expanded(open)
                .track_focus(&trigger_focus)
                .on_click(toggle)
                .into_any_element()
        });
        let anchored = div()
            .relative()
            .when(external, |el| el.w_full())
            .child(trigger)
            .on_prepaint(move |bounds, _, cx| {
                if *anchor.read(cx) != Some(bounds) {
                    anchor.update(cx, |current, cx| {
                        *current = Some(bounds);
                        cx.notify();
                    });
                }
            });
        let surface = open.then_some(bounds).flatten().map(|bounds| {
            let focus = state.read(cx).focus_handle(cx);
            let panel = PopoverPanel(state.downgrade());
            let content = self.content.map(|content| content(panel, window, cx));
            let margin = appearance.spatial().gap_md();
            let available = window.viewport_size();
            let dialog = overlay(appearance, cx)
                .id((self.id.clone(), "panel"))
                .test_support()
                .role(Role::Dialog)
                .aria_label(self.content_label)
                .when(external, |panel| {
                    panel
                        .bg(appearance.palette().sunken.gpui())
                        .border_color(appearance.palette().border.gpui())
                        .text_color(appearance.palette().ink.gpui())
                })
                .tab_group()
                .track_focus(&focus)
                .key_context("PopoverContent")
                .on_action(window.listener_for(&state, PopoverState::on_action_cancel))
                .when(self.outside_closes, |dialog| {
                    let state = state.clone();
                    dialog.on_mouse_down_out(move |event, window, cx| {
                        if !bounds.contains(&event.position) {
                            state.update(cx, |state, cx| state.dismiss(window, cx));
                        }
                    })
                })
                .w(self.width.min((available.width - 2. * margin).max(px(1.))))
                .max_h((available.height - 2. * margin).max(px(1.)))
                .p(if external {
                    appearance.spatial().gap_md() + appearance.small_gap()
                } else {
                    appearance.spatial().inset_md()
                })
                .rounded(appearance.panel_radius())
                .overflow_y_scroll()
                .children(content);
            let dialog = if external {
                dialog.into_any_element()
            } else {
                dialog
                    .focus_trap((self.id.clone(), "panel"), &focus)
                    .into_any_element()
            };
            let dialog = surface_pop(div().child(dialog), (self.id.clone(), "pop"), appearance);
            deferred(
                Positioner::side(bounds)
                    .placement(self.placement)
                    .align(self.align)
                    .offset(appearance.spatial().gap_md())
                    .margin(margin)
                    .occlude()
                    .child(dialog),
            )
            .with_priority(POPUP_PRIORITY)
        });

        div()
            .id(self.id)
            .relative()
            .flex_none()
            .when(external, |el| el.w_full())
            .child(anchored)
            .children(surface)
    }
}

/// Supplemental text shown on hover or keyboard focus of a labeled RedDB trigger.
#[derive(IntoElement)]
pub struct Tooltip {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    description: SharedString,
    pressed: Option<bool>,
    placement: Placement,
    disabled: bool,
    on_click: Option<Click>,
}

impl Tooltip {
    /// Creates a tooltip. Its trigger has a complete name and the supplemental
    /// description is available to assistive technology even while the hint is closed.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        description: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: label.into(),
            description: description.into(),
            pressed: None,
            placement: Placement::Top,
            disabled: false,
            on_click: None,
        }
    }

    /// Shows and announces the pressed state when the trigger is a toggle.
    pub fn pressed(mut self, pressed: bool) -> Self {
        self.pressed = Some(pressed);
        self
    }

    /// Prefers a side of the trigger, flipping when that side has insufficient room.
    pub fn placement(mut self, placement: Placement) -> Self {
        self.placement = placement;
        self
    }

    /// Disables the trigger and its visual hint.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Handles activation of the trigger if it also performs an application action.
    pub fn on_click(
        mut self,
        click: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_click = Some(Box::new(click));
        self
    }
}

struct HintState {
    focus: FocusHandle,
    trigger: Option<Bounds<Pixels>>,
    popup: Rc<Cell<Option<Bounds<Pixels>>>>,
    hovered: bool,
    keyboard_focused: bool,
    dismissed: bool,
    _subscriptions: [Subscription; 3],
}

impl HintState {
    fn active(&self, window: &Window) -> bool {
        !self.dismissed
            && (self.hovered
                || (self.focus.is_focused(window)
                    && (self.keyboard_focused || window.last_input_was_keyboard())))
    }

    fn reset_dismissal(&mut self, window: &Window) {
        if !self.hovered && !self.focus.is_focused(window) {
            self.dismissed = false;
        }
    }
}

fn hint_state(id: &ElementId, window: &mut Window, cx: &mut App) -> Entity<HintState> {
    window.use_keyed_state((id.clone(), "tooltip-state"), cx, |window, cx| {
        let focus = cx.focus_handle();
        let state = cx.entity().downgrade();
        let focus_in = window.on_focus_in(&focus, cx, {
            let state = state.clone();
            move |window, cx| {
                let _ = state.update(cx, |state: &mut HintState, cx| {
                    state.keyboard_focused = window.last_input_was_keyboard();
                    cx.notify();
                });
            }
        });
        let focus_out = window.on_focus_out(&focus, cx, {
            move |_, window, cx| {
                let _ = state.update(cx, |state: &mut HintState, cx| {
                    state.keyboard_focused = false;
                    state.reset_dismissal(window);
                    cx.notify();
                });
            }
        });
        let window_id = window.window_handle();
        let escape = cx.observe_keystrokes(move |state: &mut HintState, event, window, cx| {
            if window.window_handle() == window_id
                && event.keystroke.key == "escape"
                && state.active(window)
            {
                state.dismissed = true;
                cx.notify();
            }
        });
        HintState {
            focus,
            trigger: None,
            popup: Rc::new(Cell::new(None)),
            hovered: false,
            keyboard_focused: false,
            dismissed: false,
            _subscriptions: [focus_in, focus_out, escape],
        }
    })
}

impl RenderOnce for Tooltip {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let appearance = &self.appearance.for_app(cx);
        let state = hint_state(&self.id, window, cx);
        let hint = state.read(cx);
        let active = !self.disabled && !window.last_input_was_touch() && hint.active(window);
        let surface = active.then_some(hint.trigger).flatten().map(|bounds| {
            let popup_bounds = hint.popup.clone();
            let max_width =
                (window.viewport_size().width - 2. * appearance.spatial().gap_md()).max(px(1.));
            deferred(
                Positioner::side(bounds)
                    .placement(self.placement)
                    .offset(appearance.spatial().gap_md())
                    .margin(appearance.spatial().gap_md())
                    .on_position(move |position| popup_bounds.set(Some(position.bounds)))
                    .child(surface_pop(
                        overlay(appearance, cx)
                            .id((self.id.clone(), "hint"))
                            .test_support()
                            .role(Role::Tooltip)
                            .aria_label(self.description.clone())
                            .max_w(max_width)
                            .min_h(appearance.spatial().control_height_md())
                            .flex()
                            .items_center()
                            .px(appearance.control_inset())
                            .type_role(appearance, TextRole::Caption)
                            .child(self.description.clone()),
                        (self.id.clone(), "hint-pop"),
                        appearance,
                    )),
            )
            .with_priority(POPUP_PRIORITY * 2)
        });
        let trigger = Button::new((self.id.clone(), "trigger"))
            .accessibility_label(self.label.clone())
            .disabled(self.disabled)
            .track_focus(&hint.focus)
            .aria_description(self.description);
        let trigger = trigger.when_some(self.pressed, |button, pressed| {
            use gpui_kit::accesskit::Toggled;
            button.aria_toggled(if pressed {
                Toggled::True
            } else {
                Toggled::False
            })
        });
        let trigger = nav_control(
            trigger,
            appearance,
            self.label,
            self.pressed.unwrap_or(false),
            self.disabled,
        )
        .when_some(self.on_click, |trigger, click| trigger.on_click(click))
        .when(!self.disabled, |trigger| {
            trigger.on_key_down({
                let state = state.clone();
                move |event, window, cx| {
                    if event.keystroke.key == "escape" && state.read(cx).active(window) {
                        state.update(cx, |state, cx| {
                            state.dismissed = true;
                            cx.notify();
                        });
                        cx.stop_propagation();
                    }
                }
            })
        });
        let disabled = self.disabled;

        let trigger = trigger.child(
            canvas(
                {
                    let state = state.clone();
                    move |bounds, window, cx| {
                        if state.read(cx).trigger != Some(bounds) {
                            state.update(cx, |state, cx| {
                                state.trigger = Some(bounds);
                                cx.notify();
                            });
                        }
                        window.insert_hitbox(bounds, HitboxBehavior::Normal)
                    }
                },
                move |_, hitbox, window, _| {
                    let state = state.clone();
                    window.on_mouse_event(move |event: &MouseMoveEvent, phase, window, cx| {
                        if !phase.bubble() {
                            return;
                        }
                        let hint = state.read(cx);
                        // The space between trigger and popup remains hoverable
                        // so crossing the gap does not dismiss the hint.
                        let reaches_popup = hint.active(window)
                            && hint.trigger.zip(hint.popup.get()).is_some_and(
                                |(trigger, popup)| trigger.union(&popup).contains(&event.position),
                            );
                        let hovered = !disabled
                            && !window.last_input_was_touch()
                            && (hitbox.is_hovered(window) || reaches_popup);
                        if hint.hovered != hovered {
                            state.update(cx, |hint, cx| {
                                if !hint.focus.is_focused(window) {
                                    hint.dismissed = false;
                                }
                                hint.hovered = hovered;
                                cx.notify();
                            });
                        }
                    });
                },
            )
            .absolute()
            .top_0()
            .left_0()
            .size_full(),
        );
        div()
            .id(self.id)
            .flex_none()
            .child(trigger)
            .children(surface)
    }
}

pub(super) fn overlay(appearance: &Appearance, cx: &App) -> gpui_kit::Div {
    div()
        .popover_style(cx)
        .border_1()
        .border_color(cx.theme().list_active_border)
        .rounded(appearance.radius())
        .font_family(appearance.sans_family())
        .type_role_tight(appearance, appearance.label_role())
        .font_weight(FontWeight::NORMAL)
}
