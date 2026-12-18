use crate::Appearance;
use crate::base::{IconButton, roving::RovingFocus};
use gpui_kit::component::{Disableable as _, button::Button};
use gpui_kit::prelude::FluentBuilder as _;
use gpui_kit::{
    AnyElement, App, Axis, ElementId, InteractiveElement, IntoElement, ParentElement, Role,
    SharedString, StatefulInteractiveElement, Styled, TestSupportExt, accesskit::Orientation, div, px,
};

enum Control {
    Button(Button),
    Icon(IconButton),
}

/// An action with a stable identifier inside its toolbar.
pub struct ToolbarItem {
    id: usize,
    control: Control,
    disabled: bool,
    separator: bool,
}

impl ToolbarItem {
    pub fn new(id: usize, button: Button) -> Self {
        Self {
            id,
            control: Control::Button(button),
            disabled: false,
            separator: false,
        }
    }

    /// A glyph whose label is its accessible name and tooltip.
    pub fn icon(id: usize, button: IconButton) -> Self {
        Self {
            id,
            control: Control::Icon(button),
            disabled: false,
            separator: false,
        }
    }

    /// Draws a divider before this item to separate groups. It adds no focus stop.
    pub fn separator_before(mut self) -> Self {
        self.separator = true;
        self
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
        let axis = self.axis;
        let children: Vec<_> = items
            .into_iter()
            .enumerate()
            .flat_map(|(index, item)| {
                let target = focus.target(item.id);
                let control = match item.control {
                    Control::Button(button) => {
                        let button = button.disabled(item.disabled);
                        match target {
                            Some((handle, stop)) => button.track_focus(handle).tab_stop(stop),
                            None => button.tab_stop(false),
                        }
                        .into_any_element()
                    }
                    Control::Icon(button) => {
                        let button = button.disabled(item.disabled);
                        match target {
                            Some((handle, stop)) => button.managed_focus(handle, stop),
                            None => button,
                        }
                        .into_any_element()
                    }
                };
                let separator = (item.separator && index > 0).then(|| {
                    let line = div().flex_none().bg(a.palette().border.gpui());
                    let length = a.spatial().icon_size_md();
                    if axis == Axis::Horizontal {
                        line.w(px(1.)).h(length)
                    } else {
                        line.h(px(1.)).w(length)
                    }
                    .into_any_element()
                });
                separator.into_iter().chain([control])
            })
            .collect();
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
            .gap(a.spatial().gap_md())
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
