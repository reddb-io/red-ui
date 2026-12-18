use super::{Button, ButtonVariant, SnackbarPosition, Tone, feedback, typography::Text};
use crate::{Appearance, ControlSize, TextRole};
use gpui_kit::{
    AnyElement, App, ClickEvent, ElementId, FontWeight, InteractiveElement as _, IntoElement,
    ParentElement, RenderOnce, Role, SharedString, StatefulInteractiveElement as _, Styled as _,
    TestSupportExt as _, Window, div, px,
};
use std::rc::Rc;

/// Structured notification card with tone, title, description, and optional dismiss/action.
#[derive(IntoElement)]
pub struct Notification {
    appearance: Appearance,
    id: ElementId,
    title: SharedString,
    description: Option<SharedString>,
    tone: Tone,
    on_dismiss: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
}

impl Notification {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        title: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            title: title.into(),
            description: None,
            tone: Tone::Neutral,
            on_dismiss: None,
        }
    }

    pub fn description(mut self, description: impl Into<SharedString>) -> Self {
        self.description = Some(description.into());
        self
    }

    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }

    pub fn on_dismiss(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_dismiss = Some(Rc::new(handler));
        self
    }
}

impl RenderOnce for Notification {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let a = &self.appearance.for_app(cx);
        let s = a.spatial();
        let c = feedback::colors(a, self.tone);
        let bg = if matches!(self.tone, Tone::Neutral) {
            a.palette().raised
        } else {
            c.surface
        };
        let border = if matches!(self.tone, Tone::Neutral) {
            a.palette().border
        } else {
            c.border
        };

        let mut copy = div()
            .flex_1()
            .min_w_0()
            .flex()
            .flex_col()
            .gap(s.gap_sm())
            .child(
                a.text(TextRole::Body)
                    .font_family(a.sans_family())
                    .font_weight(FontWeight::MEDIUM)
                    .text_color(c.foreground.gpui())
                    .child(self.title.clone()),
            );
        if let Some(desc) = self.description {
            copy = copy.child(Text::new(a, desc).role(TextRole::Caption).muted(true));
        }

        let mut row = div()
            .id(self.id.clone())
            .test_support()
            .role(if matches!(self.tone, Tone::Danger) {
                Role::Alert
            } else {
                Role::Status
            })
            .aria_label(self.title)
            .w_full()
            .min_w_0()
            .p(s.inset_md())
            .rounded(a.panel_radius())
            .border_1()
            .border_color(border.gpui())
            .bg(bg.gpui())
            .flex()
            .flex_row()
            .items_start()
            .gap(s.gap_md())
            .child(copy);

        if let Some(dismiss) = self.on_dismiss {
            row = row.child(
                Button::new(a, (self.id.clone(), "dismiss"), "Dismiss")
                    .variant(ButtonVariant::Ghost)
                    .size(ControlSize::Sm)
                    .on_click(move |ev, win, cx| dismiss(ev, win, cx)),
            );
        }
        super::motion::slide_reveal(row, (self.id, "enter"), a, px(0.), px(10.))
    }
}

/// Positioned viewport stack of active toast notifications.
#[derive(IntoElement)]
pub struct Toaster {
    appearance: Appearance,
    position: SnackbarPosition,
    children: crate::Children,
}

impl Toaster {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.clone(),
            position: SnackbarPosition::BottomEnd,
            children: crate::Children::new(),
        }
    }

    pub fn position(mut self, position: SnackbarPosition) -> Self {
        self.position = position;
        self
    }
}

impl ParentElement for Toaster {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for Toaster {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let inset = self.appearance.spatial().inset_md();
        let gap = self.appearance.spatial().gap_sm();
        if matches!(self.position, SnackbarPosition::Inline) {
            return div()
                .flex()
                .flex_col()
                .gap(gap)
                .children(self.children);
        }
        let stack = div()
            .absolute()
            .p(inset)
            .flex()
            .flex_col()
            .gap(gap)
            .children(self.children);
        match self.position {
            SnackbarPosition::Inline => stack,
            SnackbarPosition::TopStart => stack.top_0().left_0(),
            SnackbarPosition::TopCenter => stack.top_0().left_0().right_0().items_center(),
            SnackbarPosition::TopEnd => stack.top_0().right_0(),
            SnackbarPosition::BottomStart => stack.bottom_0().left_0(),
            SnackbarPosition::BottomCenter => stack.bottom_0().left_0().right_0().items_center(),
            SnackbarPosition::BottomEnd => stack.bottom_0().right_0(),
        }
    }
}

/// Confirmation dialog pairing title, message, and explicit cancel/confirm actions.
#[derive(IntoElement)]
pub struct AlertDialog {
    appearance: Appearance,
    id: ElementId,
    title: SharedString,
    description: SharedString,
    tone: Tone,
    confirm_label: SharedString,
    cancel_label: SharedString,
    on_confirm: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
    on_cancel: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
}

impl AlertDialog {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        title: impl Into<SharedString>,
        description: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            title: title.into(),
            description: description.into(),
            tone: Tone::Danger,
            confirm_label: "Confirm".into(),
            cancel_label: "Cancel".into(),
            on_confirm: None,
            on_cancel: None,
        }
    }

    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }

    pub fn confirm_label(mut self, label: impl Into<SharedString>) -> Self {
        self.confirm_label = label.into();
        self
    }

    pub fn cancel_label(mut self, label: impl Into<SharedString>) -> Self {
        self.cancel_label = label.into();
        self
    }

    pub fn on_confirm(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_confirm = Some(Rc::new(handler));
        self
    }

    pub fn on_cancel(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_cancel = Some(Rc::new(handler));
        self
    }
}

impl RenderOnce for AlertDialog {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let p = a.palette();
        let mut cancel_btn = Button::new(a, (self.id.clone(), "cancel"), self.cancel_label)
            .variant(ButtonVariant::Secondary);
        if let Some(cancel) = self.on_cancel {
            cancel_btn = cancel_btn.on_click(move |ev, win, cx| cancel(ev, win, cx));
        }
        let mut confirm_btn = Button::new(a, (self.id.clone(), "confirm"), self.confirm_label)
            .variant(ButtonVariant::Primary)
            .tone(self.tone);
        if let Some(confirm) = self.on_confirm {
            confirm_btn = confirm_btn.on_click(move |ev, win, cx| confirm(ev, win, cx));
        }

        div()
            .id(self.id)
            .test_support()
            .role(Role::AlertDialog)
            .aria_label(self.title.clone())
            .w_full()
            .min_w_0()
            .p(s.inset_lg())
            .rounded(a.panel_radius())
            .border_1()
            .border_color(p.border.gpui())
            .bg(p.raised.gpui())
            .flex()
            .flex_col()
            .gap(s.layout_gap_sm())
            .child(
                a.text(TextRole::Heading)
                    .font_family(a.sans_family())
                    .text_color(p.ink.gpui())
                    .child(self.title),
            )
            .child(Text::new(a, self.description).muted(true))
            .child(
                div()
                    .flex()
                    .flex_row()
                    .justify_end()
                    .gap(s.gap_sm())
                    .child(cancel_btn)
                    .child(confirm_btn),
            )
    }
}
