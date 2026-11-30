use crate::Appearance;
use crate::base::roving::RovingFocus;
use gpui_kit::component::{Disableable as _, button::Button};
use gpui_kit::prelude::FluentBuilder as _;
use gpui_kit::{
    AnyElement, App, Axis, ElementId, InteractiveElement, IntoElement, ParentElement, Role,
    SharedString, StatefulInteractiveElement, Styled, TestSupportExt, accesskit::Orientation, div,
};

/// An action with a stable identifier inside its toolbar.
pub struct ToolbarItem {
    id: usize,
    button: Button,
    disabled: bool,
}

impl ToolbarItem {
    pub fn new(id: usize, button: Button) -> Self {
        Self {
            id,
            button,
            disabled: false,
        }
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

/// A named group of buttons with one tab stop and wrapping arrow navigation.
pub struct Toolbar {
    id: ElementId,
    label: SharedString,
    axis: Axis,
    focus: RovingFocus,
}

impl Toolbar {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            axis: Axis::Horizontal,
            focus: RovingFocus::default(),
        }
    }

    pub fn vertical(mut self) -> Self {
        self.axis = Axis::Vertical;
        self
    }

    pub fn render(&self, a: &Appearance, items: Vec<ToolbarItem>, cx: &App) -> AnyElement {
        let focus = self.focus.prepare(
            items
                .iter()
                .filter(|item| !item.disabled)
                .map(|item| item.id)
                .collect(),
            None,
            cx,
        );
        let children: Vec<_> = items
            .into_iter()
            .map(|item| {
                let button = item.button.disabled(item.disabled);
                if let Some((handle, stop)) = focus.target(item.id) {
                    button.track_focus(handle).tab_stop(stop)
                } else {
                    button.tab_stop(false)
                }
            })
            .collect();
        let axis = self.axis;
        div()
            .id(self.id.clone())
            .test_support()
            .role(Role::Toolbar)
            .aria_label(self.label.clone())
            .aria_orientation(if axis == Axis::Horizontal {
                Orientation::Horizontal
            } else {
                Orientation::Vertical
            })
            .flex()
            .min_w_0()
            .gap(a.spacing().gap())
            .when(axis == Axis::Horizontal, |bar| {
                bar.items_center().flex_wrap()
            })
            .when(axis == Axis::Vertical, |bar| bar.flex_col().items_start())
            .on_key_down(move |event, window, cx| {
                focus.move_focus(axis, event, window, cx);
            })
            .children(children)
            .into_any_element()
    }
}
