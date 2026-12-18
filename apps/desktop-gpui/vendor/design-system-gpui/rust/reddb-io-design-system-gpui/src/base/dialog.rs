use super::{navigation::nav_control, overlays::overlay};
use crate::{Appearance, ButtonStyle, TextRole};
use gpui_kit::{
    Animation, AnimationExt as _, AnyElement, App, ElementId, FocusHandle,
    InteractiveElement as _, IntoElement, ParentElement as _, Pixels, RenderOnce, SharedString,
    StatefulInteractiveElement as _, Styled as _, TestSupportExt as _, WeakEntity,
    WeakFocusHandle, Window,
    base::{Button, Dialog as KitDialog, DialogBackdrop, DialogPopup},
    div,
    prelude::FluentBuilder as _,
    px,
};
use std::{rc::Rc, time::Duration};

type OpenChange = Rc<dyn Fn(&bool, &mut Window, &mut App)>;
type Actions = Box<dyn FnOnce(DialogPanel, &mut Window, &mut App) -> AnyElement>;

/// Maximum width of a centered dialog.
#[derive(Clone, Copy, Default)]
pub enum DialogSize {
    Small,
    #[default]
    Medium,
    Large,
    Wide,
}

impl DialogSize {
    fn width(self) -> f32 {
        match self {
            Self::Small => 384.,
            Self::Medium => 512.,
            Self::Large => 672.,
            Self::Wide => 1052.,
        }
    }
}

/// Physical window edge where a drawer opens.
#[derive(Clone, Copy, Default)]
pub enum DrawerSide {
    Top,
    #[default]
    Right,
    Bottom,
    Left,
}

impl DrawerSide {
    fn vertical(self) -> bool {
        matches!(self, Self::Left | Self::Right)
    }
}

/// Requests dismissal from a dialog or drawer action.
#[derive(Clone)]
pub struct DialogPanel {
    state: WeakEntity<ModalState>,
    generation: u64,
    controlled: bool,
    change: Option<OpenChange>,
}

impl DialogPanel {
    /// Closes an uncontrolled modal or requests a new value from a controlled consumer.
    pub fn dismiss(&self, window: &mut Window, cx: &mut App) {
        self.request(false, window, cx);
    }

    fn request(&self, open: bool, window: &mut Window, cx: &mut App) {
        let changed = self.state.update(cx, |state, cx| {
            if state.generation != self.generation || state.open == open {
                return false;
            }
            if !self.controlled {
                state.sync(open, window, cx);
                cx.notify();
            }
            true
        });
        if matches!(changed, Ok(true)) {
            if let Some(change) = &self.change {
                change(&open, window, cx);
            }
        }
    }
}

struct ModalState {
    open: bool,
    generation: u64,
    trap: FocusHandle,
    surface: FocusHandle,
    trigger: FocusHandle,
    previous: Option<WeakFocusHandle>,
}

impl ModalState {
    fn sync(&mut self, open: bool, window: &mut Window, cx: &mut App) {
        if self.open == open {
            return;
        }
        self.open = open;
        self.generation = self.generation.wrapping_add(1);
        if open {
            self.previous = window.focused(cx).map(|focus| focus.downgrade());
            self.surface.focus(window, cx);
        } else if self.trap.contains_focused(window, cx) || self.surface.is_focused(window) {
            if let Some(previous) = self
                .previous
                .take()
                .and_then(|focus| focus.upgrade())
                .filter(|focus| focus.is_rendered(window))
            {
                previous.focus(window, cx);
            } else {
                window.blur(cx);
            }
        } else {
            self.previous = None;
        }
    }
}

/// A named modal using the native GPUI Kit window root and focus trap.
#[derive(IntoElement)]
pub struct Dialog {
    appearance: Appearance,
    id: ElementId,
    title: SharedString,
    trigger: Option<SharedString>,
    description: Option<SharedString>,
    content: Option<AnyElement>,
    actions: Option<Actions>,
    close_label: Option<SharedString>,
    width: Pixels,
    dismissible: bool,
    open: Option<bool>,
    on_open_change: Option<OpenChange>,
}

impl Dialog {
    /// Creates a closed dialog. Use `gpui::open_window` for native Tab traversal.
    /// The standard controls have IDs `(id, "trigger")` and `(id, "close")`.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        title: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            title: title.into(),
            trigger: None,
            description: None,
            content: None,
            actions: None,
            close_label: Some("Close".into()),
            width: px(DialogSize::Medium.width()),
            dismissible: true,
            open: None,
            on_open_change: None,
        }
    }

    /// Renders a standard RedDB control to open the modal.
    pub fn trigger(mut self, label: impl Into<SharedString>) -> Self {
        self.trigger = Some(label.into());
        self
    }

    /// Shows supporting text below the title.
    pub fn description(mut self, description: impl Into<SharedString>) -> Self {
        self.description = Some(description.into());
        self
    }

    /// Supplies the application content.
    pub fn content(mut self, content: impl IntoElement) -> Self {
        self.content = Some(content.into_any_element());
        self
    }

    /// Builds the footer when the modal opens. Use its handle to dismiss after an action.
    pub fn actions<E: IntoElement>(
        mut self,
        actions: impl FnOnce(DialogPanel, &mut Window, &mut App) -> E + 'static,
    ) -> Self {
        self.actions = Some(Box::new(move |panel, window, cx| {
            actions(panel, window, cx).into_any_element()
        }));
        self
    }

    /// Sets the translated close label or removes the standard close control with `None`.
    pub fn close_label(mut self, label: Option<SharedString>) -> Self {
        self.close_label = label;
        self
    }

    /// Limits the width of a centered dialog.
    pub fn size(mut self, size: DialogSize) -> Self {
        self.width = px(size.width());
        self
    }

    /// Sets whether pressing outside the modal dismisses it. Escape still closes it.
    pub fn dismissible(mut self, dismissible: bool) -> Self {
        self.dismissible = dismissible;
        self
    }

    /// Supplies the controlled open value. Omitting this uses internal state.
    pub fn open(mut self, open: bool) -> Self {
        self.open = Some(open);
        self
    }

    /// Reports requests from the trigger, close control, Escape, backdrop or footer.
    pub fn on_open_change(
        mut self,
        on_change: impl Fn(&bool, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_open_change = Some(Rc::new(on_change));
        self
    }

    fn render_modal(
        self,
        side: Option<DrawerSide>,
        window: &mut Window,
        cx: &mut App,
    ) -> impl IntoElement {
        let state =
            window.use_keyed_state((self.id.clone(), "modal-state"), cx, |_, cx| ModalState {
                open: false,
                generation: 0,
                trap: cx.focus_handle(),
                surface: cx.focus_handle(),
                trigger: cx.focus_handle(),
                previous: None,
            });
        if let Some(open) = self.open {
            state.update(cx, |state, cx| state.sync(open, window, cx));
        }
        let modal = state.read(cx);
        let open = modal.open;
        let trigger_focus = modal.trigger.clone();
        let trap_focus = modal.trap.clone();
        let surface_focus = modal.surface.clone();
        let handle = DialogPanel {
            state: state.downgrade(),
            generation: modal.generation,
            controlled: self.open.is_some(),
            change: self.on_open_change,
        };
        let appearance = &self.appearance.for_app(cx);
        let trigger = self.trigger.map(|label| {
            appearance
                .button(
                    (self.id.clone(), "trigger"),
                    label,
                    ButtonStyle::Outline,
                    None,
                )
                .track_focus(&trigger_focus)
                .aria_expanded(open)
                .on_click({
                    let handle = handle.clone();
                    move |_, window, cx| {
                        trigger_focus.focus(window, cx);
                        handle.request(true, window, cx);
                    }
                })
        });
        let mut root = div().id(self.id.clone()).children(trigger);
        if !open {
            return root;
        }

        let viewport = window.viewport_size();
        let spacing = appearance.spatial();
        let margin = if side.is_some() {
            px(0.)
        } else {
            spacing.layout_gap_sm()
        };
        let available_width = (viewport.width - margin * 2.).max(px(1.));
        let available_height = (viewport.height - margin * 2.).max(px(1.));
        let width = match side {
            Some(DrawerSide::Top | DrawerSide::Bottom) => available_width,
            Some(_) => px(448.).min(available_width),
            None => self.width.min(available_width),
        };
        let full_height = side.is_some_and(DrawerSide::vertical);
        let title = appearance.text(TextRole::Heading).min_w_0().child(self.title.clone());
        let close = self.close_label.map(|label| {
            nav_control(
                Button::new((self.id.clone(), "close")).accessibility_label(label.clone()),
                appearance,
                label,
                false,
                false,
            )
            .on_click({
                let handle = handle.clone();
                move |_, window, cx| handle.dismiss(window, cx)
            })
        });
        let head = div()
            .flex()
            .justify_between()
            .items_start()
            .gap(spacing.gap_md())
            .child(title)
            .children(close);
        let actions = self.actions.map(|actions| {
            div()
                .flex()
                .flex_wrap()
                .justify_end()
                .gap(spacing.gap_md())
                .child(actions(handle.clone(), window, cx))
        });
        let panel = overlay(appearance, cx)
            .id((self.id.clone(), "panel"))
            .test_support()
            .track_focus(&surface_focus)
            .tab_group()
            .on_key_down({
                let handle = handle.clone();
                move |event, window, cx| {
                    if event.keystroke.key == "escape" && !event.keystroke.modifiers.modified() {
                        cx.stop_propagation();
                        handle.dismiss(window, cx);
                    }
                }
            })
            .w(width)
            .when(full_height, |panel| panel.h(available_height))
            .max_h(available_height)
            .flex()
            .flex_col()
            .gap(spacing.layout_gap_sm())
            .p(spacing.layout_gap_md())
            .rounded(if side.is_some() {
                px(0.)
            } else {
                appearance.panel_radius()
            })
            .overflow_y_scroll()
            .child(head)
            .children(self.description.map(|description| {
                appearance
                    .text(TextRole::Body)
                    .text_color(appearance.palette().muted.gpui())
                    .child(description)
            }))
            .children(self.content)
            .children(actions);
        let slide_ms = appearance.motion_spec().slide_duration_ms;
        let animated_panel: AnyElement = if slide_ms == 0 {
            panel.into_any_element()
        } else {
            let panel_width = width;
            panel
                .with_animation(
                    (self.id.clone(), "motion-enter"),
                    Animation::new(Duration::from_millis(u64::from(slide_ms))),
                    move |el, progress| {
                        let remaining = (1.0 - progress).powi(3);
                        match side {
                            Some(DrawerSide::Right) => {
                                el.relative().left(panel_width * remaining)
                            }
                            Some(DrawerSide::Left) => {
                                el.relative().left(-panel_width * remaining)
                            }
                            Some(DrawerSide::Top) => {
                                el.relative().top(px(-240.) * remaining)
                            }
                            Some(DrawerSide::Bottom) => {
                                el.relative().top(px(240.) * remaining)
                            }
                            None => el
                                .relative()
                                .top(px(10.) * remaining)
                                .opacity((1.0 - remaining).clamp(0.0, 1.0)),
                        }
                    },
                )
                .into_any_element()
        };
        let palette = appearance.palette();
        let scrim = palette.scrim.unwrap_or(palette.ink).gpui().opacity(0.6);
        let native = KitDialog::new(cx)
            .accessibility_label(self.title)
            .focus_handle(trap_focus)
            // Enter belongs to the currently focused control. The panel handles Escape alone.
            .close_on_escape(false)
            .close_on_backdrop_press(self.dismissible)
            .on_open_change(move |open, _, window, cx| {
                if !open {
                    handle.dismiss(window, cx);
                }
            })
            .backdrop(DialogBackdrop::new().size_full().bg(scrim))
            .popup(DialogPopup::new().child(animated_panel));
        root = root.child(match side {
            Some(DrawerSide::Top) => native.items_start(),
            Some(DrawerSide::Right) => native.justify_end(),
            Some(DrawerSide::Bottom) => native.items_end(),
            Some(DrawerSide::Left) => native.justify_start(),
            None => native,
        });
        root
    }
}

impl RenderOnce for Dialog {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        self.render_modal(None, window, cx)
    }
}

/// Presents a Dialog as a window-edge panel with the same modal controls and lifecycle.
#[derive(IntoElement)]
pub struct Drawer {
    dialog: Dialog,
    side: DrawerSide,
}

impl Drawer {
    /// Places the supplied dialog configuration on the chosen edge.
    pub fn new(dialog: Dialog, side: DrawerSide) -> Self {
        let mut dialog = dialog;
        dialog.appearance = dialog.appearance.form_controls();
        Self { dialog, side }
    }

    /// Build footer commands with the drawer's own standard size and close handle.
    pub fn actions_with<E: IntoElement>(
        mut self,
        build: impl FnOnce(&Appearance, DialogPanel, &mut Window, &mut App) -> E + 'static,
    ) -> Self {
        let a = self.dialog.appearance.clone();
        self.dialog = self.dialog.actions(move |panel, window, cx| build(&a, panel, window, cx));
        self
    }
}

impl RenderOnce for Drawer {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        self.dialog.render_modal(Some(self.side), window, cx)
    }
}
