use super::overlays::overlay;
use crate::{Appearance, TextRole, TypeRole as _};
use gpui_kit::{
    Anchor, AnyElement, App, ClickEvent, ElementId, FocusHandle,
    InteractiveElement as _, IntoElement, KeyboardButton, ParentElement as _, RenderOnce, Role,
    SharedString, StatefulInteractiveElement as _, Styled as _, Subscription, TestSupportExt as _,
    UnderlineStyle, Window,
    base::{Button, HoverCard},
    div,
    prelude::FluentBuilder as _,
    px,
};
use std::{rc::Rc, time::Duration};

type Open = Box<dyn Fn(&str, &ClickEvent, &mut Window, &mut App)>;
pub(super) type Navigate = Rc<dyn Fn(&str, &ClickEvent, &mut Window, &mut App)>;

/// A named RedDB link with a product-owned navigation strategy.
#[derive(IntoElement)]
pub struct Link {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    href: SharedString,
    open: Open,
    disabled: bool,
    content: Option<AnyElement>,
    caption: bool,
}

impl Link {
    /// Creates a link. Activation passes the destination to the app's navigation handler.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        href: impl Into<SharedString>,
        open: impl Fn(&str, &ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: label.into(),
            href: href.into(),
            open: Box::new(open),
            disabled: false,
            content: None,
            caption: false,
        }
    }

    /// Disables pointer, keyboard and accessibility activation.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    pub(super) fn content(mut self, content: impl IntoElement) -> Self {
        self.content = Some(content.into_any_element());
        self
    }

    pub(super) fn caption(mut self) -> Self {
        self.caption = true;
        self
    }

    fn native(self) -> Button {
        let appearance = &self.appearance;
        let palette = appearance.palette();
        let focus = appearance.workspace_colors().focus.gpui();
        let caption = self.caption;
        let ink = palette.ink.gpui();
        let role = if caption { TextRole::Caption } else { TextRole::Body };
        Button::new(self.id)
            .role(Role::Link)
            .accessibility_label(self.label.clone())
            .disabled(self.disabled)
            .min_h(appearance.spatial().control_height_md())
            .min_w(appearance.spatial().control_height_md())
            .rounded(appearance.radius())
            .font_family(appearance.sans_family())
            .type_role(appearance, role)
            .text_color(if caption { palette.muted.gpui() } else { ink })
            .when(caption, |link| link.max_w_full())
            .underline()
            .styles(|style| style.disabled(|style| style.text_color(palette.muted.gpui())))
            .when(!self.disabled, |link| {
                link.cursor_pointer()
                    .hover(move |mut style| {
                        if caption {
                            style.text_style().color = Some(ink);
                        }
                        style.text_style().underline = Some(UnderlineStyle {
                            thickness: px(2.),
                            ..Default::default()
                        });
                        style
                    })
                    .focus_visible(move |mut style| {
                        if caption {
                            style.text_style().color = Some(ink);
                        }
                        super::motion::focus_ring(style, focus)
                    })
            })
            .on_click(move |event, window, cx| {
                if !matches!(event, ClickEvent::Keyboard(key) if key.button == KeyboardButton::Space)
                {
                    (self.open)(&self.href, event, window, cx);
                }
            })
            .child(self.content.unwrap_or_else(|| self.label.into_any_element()))
    }
}

impl RenderOnce for Link {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        self.native()
    }
}

/// Adds an anchored desktop hover preview to a link without changing its destination.
#[derive(IntoElement)]
pub struct LinkPreview {
    id: ElementId,
    link: Link,
    label: SharedString,
    content: AnyElement,
    anchor: Anchor,
    open_delay: Duration,
    close_delay: Duration,
}

impl LinkPreview {
    /// Gives the supplemental panel an accessible name. Its identity is `(id, "panel")`.
    /// Supply noninteractive preview content. The wrapped link keeps its own ID.
    pub fn new(
        id: impl Into<ElementId>,
        link: Link,
        label: impl Into<SharedString>,
        content: impl IntoElement,
    ) -> Self {
        Self {
            id: id.into(),
            link,
            label: label.into(),
            content: content.into_any_element(),
            anchor: Anchor::BottomCenter,
            open_delay: Duration::from_millis(700),
            close_delay: Duration::from_millis(300),
        }
    }

    /// Sets the GPUI Kit anchor. The default attaches the bottom of the panel above the link.
    pub fn anchor(mut self, anchor: Anchor) -> Self {
        self.anchor = anchor;
        self
    }

    /// Overrides the desktop hover timings, which default to 700 ms and 300 ms.
    pub fn delays(mut self, open: Duration, close: Duration) -> Self {
        self.open_delay = open;
        self.close_delay = close;
        self
    }
}

struct PreviewState {
    focus: FocusHandle,
    open: bool,
    hovering_trigger: bool,
    dismissed: bool,
    generation: usize,
    _escape: Subscription,
}

impl RenderOnce for LinkPreview {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        if self.link.disabled || gpui_kit::base::is_mobile() {
            return self.link.into_any_element();
        }
        let state = window.use_keyed_state((self.id.clone(), "preview-state"), cx, |window, cx| {
            let window_id = window.window_handle();
            let escape =
                cx.observe_keystrokes(move |state: &mut PreviewState, event, window, cx| {
                    if window.window_handle() == window_id
                        && state.open
                        && event.keystroke.key == "escape"
                    {
                        state.open = false;
                        state.dismissed = state.hovering_trigger;
                        state.generation += 1;
                        cx.notify();
                    }
                });
            PreviewState {
                focus: cx.focus_handle(),
                open: false,
                hovering_trigger: false,
                dismissed: false,
                generation: 0,
                _escape: escape,
            }
        });
        let appearance = self.link.appearance.for_app(cx);
        let panel_id = (self.id.clone(), "panel");
        let surface_id = (self.id.clone(), "surface");
        let preview = state.read(cx);
        let generation = preview.generation;
        let trigger = self.link.native().track_focus(&preview.focus);
        let reset = state.clone();
        // Remount the hover state after Escape so a pointer left in the
        // removed panel cannot keep the next preview open.
        let content = if preview.dismissed {
            trigger.into_any_element()
        } else {
            HoverCard::new(("hover-card", generation))
                .anchor(self.anchor)
                .open_delay(self.open_delay)
                .close_delay(self.close_delay)
                .on_open_change(move |open, _, cx| {
                    state.update(cx, |state, _| {
                        if state.generation == generation {
                            state.open = *open;
                        }
                    });
                })
                .trigger(trigger)
                .content(move |_, window, cx| {
                    let inset = appearance.spatial().inset_md();
                    let margin = appearance.spatial().gap_md();
                    let viewport = window.viewport_size();
                    let pop_id: ElementId = (panel_id.0.clone(), "panel-pop").into();
                    div().id(surface_id).child(super::motion::surface_pop(
                        overlay(&appearance, cx)
                            .id(panel_id)
                            .test_support()
                            .role(Role::Dialog)
                            .aria_label(self.label)
                            .w(px(320.).min((viewport.width - 2. * margin).max(px(1.))))
                            .max_h((viewport.height - 2. * margin).max(px(1.)))
                            .p(inset)
                            .rounded(appearance.panel_radius())
                            .overflow_y_scroll()
                            .child(self.content),
                        pop_id,
                        &appearance,
                    ))
                })
                .into_any_element()
        };
        div()
            .id(self.id)
            .flex_none()
            .on_hover(move |hovered, _, cx| {
                reset.update(cx, |state, cx| {
                    state.hovering_trigger = *hovered;
                    if !hovered && state.dismissed {
                        state.dismissed = false;
                        cx.notify();
                    }
                });
            })
            .child(content)
            .into_any_element()
    }
}
