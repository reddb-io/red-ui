use super::navigation::nav_control;
use crate::{Appearance, IconName, TextRole};
use gpui_kit::{
    AnyElement, App, ElementId, InteractiveElement as _, IntoElement, ParentElement as _,
    RenderOnce, Role, SharedString, StatefulInteractiveElement as _, Styled as _,
    TestSupportExt as _, Window,
    base::{Button, Collapsible},
    div, px,
};
use std::rc::Rc;

type OpenChange = Rc<dyn Fn(&bool, &mut Window, &mut App)>;

/// A single expandable region with a named, keyboard-operable button.
#[derive(IntoElement)]
pub struct Disclosure {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    open: Option<bool>,
    disabled: bool,
    content: Option<AnyElement>,
    on_open_change: Option<OpenChange>,
}

impl Disclosure {
    /// Creates a closed disclosure. The button and region use `(id, "trigger")`
    /// and `(id, "panel")` as their identities.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: label.into(),
            open: None,
            disabled: false,
            content: None,
            on_open_change: None,
        }
    }

    /// Supplies a controlled open value. Without it the button owns the open state.
    pub fn open(mut self, open: bool) -> Self {
        self.open = Some(open);
        self
    }

    /// Disables activation while preserving the current open value.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Supplies the panel, which is only mounted while expanded.
    pub fn content(mut self, content: impl IntoElement) -> Self {
        self.content = Some(content.into_any_element());
        self
    }

    /// Reports the next open value when the user activates the button.
    pub fn on_open_change(
        mut self,
        change: impl Fn(&bool, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_open_change = Some(Rc::new(change));
        self
    }
}

impl RenderOnce for Disclosure {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let appearance = &self.appearance.for_app(cx);
        let local = self
            .open
            .is_none()
            .then(|| window.use_keyed_state((self.id.clone(), "open"), cx, |_, _| false));
        let open = self
            .open
            .unwrap_or_else(|| local.as_ref().is_some_and(|state| *state.read(cx)));
        let rule = appearance
            .system
            .tokens
            .measure_colors(appearance.scheme())
            .muted_surface
            .gpui();
        let icon = if open {
            IconName::ChevronUp
        } else {
            IconName::ChevronDown
        };
        let trigger = nav_control(
            Button::new((self.id.clone(), "trigger"))
                .accessibility_label(self.label.clone())
                .aria_expanded(open)
                .disabled(self.disabled),
            appearance,
            self.label.clone(),
            false,
            self.disabled,
        )
        .w_full()
        .justify_between()
        .gap(appearance.spatial().gap_md())
        .child(
            div()
                .flex_shrink_0()
                .text_color(appearance.palette().muted.gpui())
                .child(icon.render(appearance.text_size(appearance.label_role()))),
        )
        .on_click(move |_, window, cx| {
            let next = local.as_ref().map_or(!open, |state| {
                state.update(cx, |current, cx| {
                    *current = !*current;
                    cx.notify();
                    *current
                })
            });
            if let Some(change) = &self.on_open_change {
                change(&next, window, cx);
            }
        });
        Collapsible::new()
            .open(open)
            .flex()
            .flex_col()
            .min_w_0()
            .border_1()
            .border_color(rule)
            .rounded(appearance.radius())
            .child(trigger)
            .content(super::motion::slide_reveal(
                appearance
                    .text(TextRole::Body)
                    .id((self.id.clone(), "panel"))
                    .test_support()
                    .role(Role::Region)
                    .aria_label(self.label)
                    .min_w_0()
                    .p(appearance.spatial().inset_md())
                    .border_t_1()
                    .border_color(rule)
                    .children(self.content),
                (self.id, "panel-reveal"),
                appearance,
                px(0.),
                px(-4.),
            ))
    }
}
