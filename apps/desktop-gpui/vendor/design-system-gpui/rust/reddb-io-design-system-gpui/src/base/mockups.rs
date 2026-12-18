use super::{Button, ButtonVariant, typography::Text};
use crate::{Appearance, ControlSize, TextRole};
use gpui_kit::{
    AnyElement, App, ClickEvent, ElementId, InteractiveElement as _, IntoElement, ParentElement,
    RenderOnce, Role, SharedString, StatefulInteractiveElement as _, Styled as _,
    TestSupportExt as _, Window, div, px,
};
use std::rc::Rc;

/// Progressive reveal wrapper honoring reduced-motion by default on desktop.
#[derive(IntoElement)]
pub struct Reveal {
    visible: bool,
    children: crate::Children,
}

impl Reveal {
    pub fn new(visible: bool) -> Self {
        Self {
            visible,
            children: crate::Children::new(),
        }
    }
}

impl ParentElement for Reveal {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for Reveal {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        if self.visible {
            div().min_w_0().flex().flex_col().children(self.children)
        } else {
            div()
        }
    }
}

/// Indexed carousel viewport with Previous/Next controls and step dots.
#[derive(IntoElement)]
pub struct Carousel {
    appearance: Appearance,
    id: ElementId,
    index: usize,
    items: crate::Children,
    on_change: Option<Rc<dyn Fn(usize, &mut Window, &mut App)>>,
}

impl Carousel {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        index: usize,
        items: crate::Children,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            index,
            items,
            on_change: None,
        }
    }

    pub fn on_change(mut self, handler: impl Fn(usize, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(handler));
        self
    }
}

impl RenderOnce for Carousel {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let total = self.items.len();
        let current = if total == 0 { 0 } else { self.index.min(total - 1) };
        let active = self.items.into_iter().nth(current);

        let mut prev = Button::new(a, (self.id.clone(), "prev"), "Previous")
            .variant(ButtonVariant::Secondary)
            .size(ControlSize::Sm)
            .disabled(total <= 1 || current == 0);
        let mut next = Button::new(a, (self.id.clone(), "next"), "Next")
            .variant(ButtonVariant::Secondary)
            .size(ControlSize::Sm)
            .disabled(total <= 1 || current + 1 >= total);

        if let Some(cb) = &self.on_change {
            if current > 0 {
                let cb = cb.clone();
                let target = current - 1;
                prev = prev.on_click(move |_: &ClickEvent, win, cx| cb(target, win, cx));
            }
            if current + 1 < total {
                let cb = cb.clone();
                let target = current + 1;
                next = next.on_click(move |_: &ClickEvent, win, cx| cb(target, win, cx));
            }
        }

        let mut dots = div().flex().flex_row().items_center().gap(s.gap_sm());
        for i in 0..total {
            dots = dots.child(
                div()
                    .w(px(8.))
                    .h(px(8.))
                    .rounded(px(9999.))
                    .bg(if i == current {
                        a.palette().ink.gpui()
                    } else {
                        a.palette().border.gpui()
                    }),
            );
        }

        div()
            .id(self.id)
            .test_support()
            .role(Role::Region)
            .w_full()
            .min_w_0()
            .flex()
            .flex_col()
            .gap(s.gap_md())
            .children(active)
            .child(
                div()
                    .flex()
                    .flex_row()
                    .items_center()
                    .justify_between()
                    .gap(s.gap_md())
                    .child(prev)
                    .child(dots)
                    .child(next),
            )
    }
}

/// Tabular countdown readout displaying days, hours, minutes, and seconds.
#[derive(IntoElement)]
pub struct Countdown {
    appearance: Appearance,
    days: u32,
    hours: u8,
    minutes: u8,
    seconds: u8,
}

impl Countdown {
    /// A part past its limit carries over: 36 hours read as one day and 12 hours.
    pub fn new(appearance: &Appearance, days: u32, hours: u8, minutes: u8, seconds: u8) -> Self {
        let (days, hours, minutes, seconds) = carry_over(days, hours, minutes, seconds);
        Self {
            appearance: appearance.clone(),
            days,
            hours,
            minutes,
            seconds,
        }
    }
}

fn carry_over(days: u32, hours: u8, minutes: u8, seconds: u8) -> (u32, u8, u8, u8) {
    let total = u32::from(hours) * 3600 + u32::from(minutes) * 60 + u32::from(seconds);
    (
        days.saturating_add(total / 86_400),
        (total / 3600 % 24) as u8,
        (total / 60 % 60) as u8,
        (total % 60) as u8,
    )
}

#[cfg(test)]
mod countdown_tests {
    use super::carry_over;

    #[test]
    fn a_part_past_its_limit_carries_over() {
        assert_eq!(carry_over(0, 36, 0, 0), (1, 12, 0, 0));
        assert_eq!(carry_over(2, 23, 59, 60), (3, 0, 0, 0));
        assert_eq!(carry_over(1, 2, 3, 4), (1, 2, 3, 4));
    }
}

impl RenderOnce for Countdown {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let p = a.palette();
        let unit = |val: String, label: &'static str| {
            div()
                .px(s.inset_sm())
                .py(s.gap_sm())
                .rounded(a.radius())
                .border_1()
                .border_color(p.border.gpui())
                .bg(p.raised.gpui())
                .flex()
                .flex_col()
                .items_center()
                .child(a.text(TextRole::Heading).font_family(a.mono_family()).child(val))
                .child(Text::new(a, label).role(TextRole::Caption).muted(true))
        };
        div()
            .flex()
            .flex_row()
            .items_center()
            .gap(s.gap_sm())
            .child(unit(format!("{:02}", self.days), "d"))
            .child(unit(format!("{:02}", self.hours), "h"))
            .child(unit(format!("{:02}", self.minutes), "m"))
            .child(unit(format!("{:02}", self.seconds), "s"))
    }
}

/// Desktop browser chrome frame with URL bar around caller content.
#[derive(IntoElement)]
pub struct BrowserMockup {
    appearance: Appearance,
    url: SharedString,
    children: crate::Children,
}

impl BrowserMockup {
    pub fn new(appearance: &Appearance, url: impl Into<SharedString>) -> Self {
        Self {
            appearance: appearance.clone(),
            url: url.into(),
            children: crate::Children::new(),
        }
    }
}

impl ParentElement for BrowserMockup {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for BrowserMockup {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let p = a.palette();
        div()
            .w_full()
            .min_w_0()
            .overflow_hidden()
            .rounded(a.panel_radius())
            .border_1()
            .border_color(p.border.gpui())
            .bg(p.canvas.gpui())
            .flex()
            .flex_col()
            .child(
                div()
                    .px(s.inset_sm())
                    .py(s.gap_sm())
                    .border_b_1()
                    .border_color(p.border.gpui())
                    .bg(p.sunken.gpui())
                    .flex()
                    .flex_row()
                    .items_center()
                    .gap(s.gap_md())
                    .child(Text::new(a, self.url).role(TextRole::Code).muted(true)),
            )
            .child(div().p(s.inset_md()).flex().flex_col().children(self.children))
    }
}

/// Mobile device frame displaying caller content at phone width.
#[derive(IntoElement)]
pub struct PhoneMockup {
    appearance: Appearance,
    children: crate::Children,
}

impl PhoneMockup {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.clone(),
            children: crate::Children::new(),
        }
    }
}

impl ParentElement for PhoneMockup {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for PhoneMockup {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let p = a.palette();
        div()
            .w(px(320.))
            .overflow_hidden()
            .rounded(px(24.))
            .border_2()
            .border_color(p.border.gpui())
            .bg(p.canvas.gpui())
            .flex()
            .flex_col()
            .child(
                div()
                    .py(a.spatial().gap_sm())
                    .flex()
                    .justify_center()
                    .child(div().w(px(64.)).h(px(6.)).rounded(px(9999.)).bg(p.border.gpui())),
            )
            .child(
                div()
                    .p(a.spatial().inset_md())
                    .flex()
                    .flex_col()
                    .children(self.children),
            )
    }
}

/// Desktop window frame with titlebar around caller content.
#[derive(IntoElement)]
pub struct WindowMockup {
    appearance: Appearance,
    title: SharedString,
    children: crate::Children,
}

impl WindowMockup {
    pub fn new(appearance: &Appearance, title: impl Into<SharedString>) -> Self {
        Self {
            appearance: appearance.clone(),
            title: title.into(),
            children: crate::Children::new(),
        }
    }
}

impl ParentElement for WindowMockup {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for WindowMockup {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let p = a.palette();
        div()
            .w_full()
            .min_w_0()
            .overflow_hidden()
            .rounded(a.panel_radius())
            .border_1()
            .border_color(p.border.gpui())
            .bg(p.canvas.gpui())
            .flex()
            .flex_col()
            .child(
                div()
                    .px(s.inset_sm())
                    .py(s.gap_sm())
                    .border_b_1()
                    .border_color(p.border.gpui())
                    .bg(p.sunken.gpui())
                    .flex()
                    .flex_row()
                    .items_center()
                    .gap(s.gap_sm())
                    .child(Text::new(a, self.title).role(TextRole::Caption).medium(true)),
            )
            .child(div().p(s.inset_md()).flex().flex_col().children(self.children))
    }
}
