use super::roving::RovingFocus;
use crate::{Appearance, TextRole};
use gpui_kit::component::Icon;
use gpui_kit::prelude::FluentBuilder as _;
use gpui_kit::{
    AnyElement, App, Axis, ElementId, FontWeight, InteractiveElement, IntoElement, ParentElement,
    Pixels, Role, ScrollHandle, SharedString, StatefulInteractiveElement, Styled, TestSupportExt,
    Window, accesskit::Toggled, div, transparent_black,
};
use std::rc::Rc;

/// One destination in the application rail.
pub struct SidebarRailItem {
    id: usize,
    label: SharedString,
    icon: Icon,
    disabled: bool,
}

impl SidebarRailItem {
    pub fn new(id: usize, label: impl Into<SharedString>, icon: Icon) -> Self {
        Self {
            id,
            label: label.into(),
            icon,
            disabled: false,
        }
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

/// A controlled rail of named, vertically navigable destinations.
pub struct SidebarRail {
    id: ElementId,
    label: SharedString,
    width: Pixels,
    focus: RovingFocus,
    scroll: ScrollHandle,
}

impl SidebarRail {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>, width: Pixels) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            width,
            focus: RovingFocus::default(),
            scroll: ScrollHandle::new(),
        }
    }

    pub fn render(
        &self,
        a: &Appearance,
        items: Vec<SidebarRailItem>,
        selected: Option<usize>,
        on_select: impl Fn(usize, &mut Window, &mut App) + 'static,
        cx: &App,
    ) -> AnyElement {
        let focus = self.focus.prepare(
            items
                .iter()
                .filter(|item| !item.disabled)
                .map(|item| item.id)
                .collect(),
            None,
            cx,
        );
        let order: Vec<_> = items.iter().map(|item| item.id).collect();
        let scroll = self.scroll.clone();
        let on_select = Rc::new(on_select);
        let p = a.palette();
        let s = a.spacing();
        let focus_color = a.workspace_colors().focus.gpui();
        let children: Vec<_> = items
            .into_iter()
            .map(|item| {
                let id = item.id;
                let active = selected == Some(id);
                let select = on_select.clone();
                div()
                    .id(("rail-destination", id))
                    .test_support()
                    .role(Role::Button)
                    .aria_label(item.label.clone())
                    .aria_toggled(if active {
                        Toggled::True
                    } else {
                        Toggled::False
                    })
                    .h(s.row() + s.section_inset() + s.cell_inset())
                    .w_full()
                    .flex_none()
                    .flex()
                    .flex_col()
                    .items_center()
                    .justify_center()
                    .gap(s.gap())
                    .border_l_2()
                    .border_color(if active {
                        p.ink.gpui()
                    } else {
                        transparent_black()
                    })
                    .when(active, |item| item.bg(p.selected.gpui()))
                    .when(item.disabled, |item| item.opacity(0.55))
                    .child(item.icon.text_color(p.ink.gpui()))
                    .child(
                        a.text(TextRole::Caption)
                            .font_weight(FontWeight::MEDIUM)
                            .max_w_full()
                            .truncate()
                            .child(item.label),
                    )
                    .when_some(focus.target(id), |item, (handle, _)| {
                        let click_focus = handle.clone();
                        item.track_focus(handle)
                            .cursor_pointer()
                            .hover(|style| style.bg(p.hover.gpui()))
                            .focus_visible(|style| style.border_color(focus_color))
                            .on_click(move |_, window, cx| {
                                click_focus.focus(window, cx);
                                select(id, window, cx);
                            })
                    })
            })
            .collect();
        div()
            .id(self.id.clone())
            .test_support()
            .role(Role::Navigation)
            .aria_label(self.label.clone())
            .w(self.width)
            .h_full()
            .flex_none()
            .flex()
            .flex_col()
            .gap(s.layout_gap())
            .p(s.layout_gap())
            .bg(p.sunken.gpui())
            .border_r_1()
            .border_color(p.border.gpui())
            .track_scroll(&self.scroll)
            .overflow_y_scroll()
            .on_key_down(move |event, window, cx| {
                if matches!(event.keystroke.key.as_str(), "enter" | "space")
                    && let Some(id) = focus.focused_id(window)
                {
                    cx.stop_propagation();
                    on_select(id, window, cx);
                    return;
                }
                if focus.move_focus(Axis::Vertical, event, window, cx)
                    && let Some(index) = focus
                        .focused_id(window)
                        .and_then(|id| order.iter().position(|item| *item == id))
                {
                    scroll.scroll_to_item(index);
                }
            })
            .children(children)
            .into_any_element()
    }
}

/// Context panel with a header, controls, a bounded body and an optional footer.
pub struct SidebarPanel {
    id: ElementId,
    label: SharedString,
    header: Option<AnyElement>,
    controls: Option<AnyElement>,
    body: AnyElement,
    footer: Option<AnyElement>,
}

impl SidebarPanel {
    pub fn new(
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        body: impl IntoElement,
    ) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            header: None,
            controls: None,
            body: body.into_any_element(),
            footer: None,
        }
    }

    pub fn header(mut self, content: impl IntoElement) -> Self {
        self.header = Some(content.into_any_element());
        self
    }

    pub fn controls(mut self, content: impl IntoElement) -> Self {
        self.controls = Some(content.into_any_element());
        self
    }

    pub fn footer(mut self, content: impl IntoElement) -> Self {
        self.footer = Some(content.into_any_element());
        self
    }

    /// A virtualized body can manage its own scrolling inside the bounded region.
    pub fn render(self, a: &Appearance) -> AnyElement {
        let body = div()
            .id("sidebar-body")
            .flex_1()
            .min_h_0()
            .overflow_y_scroll()
            .aria_label(self.label.clone())
            .role(Role::Group)
            .child(self.body);
        div()
            .id(self.id)
            .test_support()
            .role(Role::Group)
            .aria_label(self.label)
            .size_full()
            .min_h_0()
            .flex()
            .flex_col()
            .bg(a.palette().sunken.gpui())
            .children(self.header)
            .children(self.controls)
            .child(body)
            .children(self.footer)
            .into_any_element()
    }
}
