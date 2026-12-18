use super::roving::RovingFocus;
use crate::{Appearance, ControlSize, TextRole, TypeRole as _};
use gpui_kit::{
    App, Axis, ElementId, FontWeight, InteractiveElement as _, IntoElement,
    ParentElement as _, RenderOnce, ScrollHandle, SharedString, StatefulInteractiveElement as _,
    Styled as _, Window,
    base::{LayoutDirection, LogicalStyledExt as _, Toggle, ToggleGroup as KitToggleGroup},
    div,
    prelude::FluentBuilder as _,
    px,
};
use std::rc::Rc;

type Change<T> = Rc<dyn Fn(&T, &mut Window, &mut App)>;

/// A controlled button that represents a persistent pressed state.
#[derive(IntoElement)]
pub struct ToggleButton {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    pressed: bool,
    icon: Option<crate::IconName>,
    disabled: bool,
    size: Option<ControlSize>,
    on_change: Option<Change<bool>>,
}

impl ToggleButton {
    /// Creates a toggle with a stable ID, visible label and current pressed state.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        pressed: bool,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: label.into(),
            icon: None,
            pressed,
            disabled: false,
            size: None,
            on_change: None,
        }
    }

    /// Overrides the inherited `Appearance::control_size()` for this toggle.
    pub fn size(mut self, size: ControlSize) -> Self {
        self.size = Some(size);
        self
    }

    /// Prevents pointer, keyboard and assistive technology activation.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Requests the next pressed state. Store it in the owning view and redraw.
    pub fn on_change(mut self, change: impl Fn(&bool, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(change));
        self
    }

    fn native(self, window: &mut Window, cx: &mut App) -> Toggle {
        let appearance = &self.appearance.for_app(cx);
        let palette = appearance.palette();
        let focus = appearance.workspace_colors().focus.gpui();
        let ink = palette.ink.gpui();
        let effective_size = self.size.unwrap_or(appearance.control_size());
        let role = if effective_size == ControlSize::Sm { TextRole::Caption } else { appearance.label_role() };
        let (button, motion) = super::motion::selection_motion(
            Toggle::new(self.id.clone()), self.id, appearance, self.disabled, window, cx,
        );
        button
            .accessibility_label(self.label.clone())
            .pressed(self.pressed)
            .disabled(self.disabled)
            .h(appearance.control_height(self.size))
            .flex_shrink_0()
            .px(appearance.inset_for(self.size))
            .font_family(appearance.sans_family())
            .type_role_tight(appearance, role)
            .font_weight(FontWeight::MEDIUM)
            .text_color(ink)
            .styles(|state| state.disabled(|style| style.opacity(0.5)))
            .when(!self.disabled, |button| {
                button
                    .cursor_pointer()
                    .focus_visible(move |style| super::motion::focus_ring(style, focus))
            })
            .when_some(self.on_change, |button, change| {
                button.on_change(move |pressed, _, window, cx| change(&pressed, window, cx))
            })
            .child(motion.selection_face(appearance, self.pressed))
            .child(
                div()
                    .absolute()
                    .left_0()
                    .right_0()
                    .bottom_0()
                    .h(px(2.))
                    .when(self.pressed, |indicator| indicator.bg(ink)),
            )
            .child(
                div()
                    .font_weight(if self.pressed {
                        FontWeight::MEDIUM
                    } else {
                        FontWeight::NORMAL
                    })
                    .when_some(self.icon, |face, icon| face.child(super::Icon::new(appearance, icon).size(super::IconSize::Text)))
                    .when(self.icon.is_none(), |face| face.child(self.label)),
            )
            .relative()
    }
}

impl RenderOnce for ToggleButton {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let radius = self.appearance.radius();
        let edge = self.appearance.workspace_colors().edge.gpui();
        let canvas = self.appearance.palette().canvas.gpui();
        self.native(window, cx)
            .rounded(radius)
            .border_1()
            .border_color(edge)
            .bg(canvas)
    }
}

/// One segment with a stable value unique within its group.
pub struct ToggleOption {
    value: SharedString,
    label: SharedString,
    icon: Option<crate::IconName>,
    disabled: bool,
}

impl ToggleOption {
    /// Creates a segment with an application-owned value and visible label.
    pub fn new(value: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self {
            value: value.into(),
            label: label.into(),
            icon: None,
            disabled: false,
        }
    }

    /// Replace the visible text with a glyph, retaining the accessible label.
    pub fn icon(mut self, icon: crate::IconName) -> Self {
        self.icon = Some(icon);
        self
    }

    /// Skips this segment during selection and keyboard navigation.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

/// A segmented control with single selection and one Tab stop.
#[derive(IntoElement)]
pub struct ToggleGroup {
    appearance: Appearance,
    id: ElementId,
    legend: SharedString,
    option_parent: Option<ElementId>,
    columns: Option<usize>,
    options: Vec<ToggleOption>,
    value: Option<SharedString>,
    disabled: bool,
    label_hidden: bool,
    size: Option<ControlSize>,
    on_change: Option<Change<SharedString>>,
}

impl ToggleGroup {
    /// Creates a named group of segments. Their element IDs combine the group ID and option value.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        legend: impl Into<SharedString>,
        options: impl IntoIterator<Item = ToggleOption>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            legend: legend.into(),
            option_parent: None,
            columns: None,
            options: options.into_iter().collect(),
            value: None,
            disabled: false,
            label_hidden: false,
            size: None,
            on_change: None,
        }
    }

    /// A composite can keep existing option IDs while separating its keyboard groups.
    pub(super) fn option_parent(mut self, id: ElementId) -> Self {
        self.option_parent = Some(id);
        self
    }

    /// Selects an enabled option. An unavailable value resolves to the first enabled option.
    pub fn value(mut self, value: impl Into<SharedString>) -> Self {
        self.value = Some(value.into());
        self
    }

    /// Disables all segment activation while keeping the selected state visible.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Lay out the segments in equal columns, wrapping them to fit a narrow panel.
    /// Omit for a single horizontally scrollable row.
    pub fn columns(mut self, columns: usize) -> Self {
        self.columns = Some(columns.max(1));
        self
    }

    /// Hides the visible legend while keeping the accessible group name.
    pub fn label_hidden(mut self, hidden: bool) -> Self {
        self.label_hidden = hidden;
        self
    }

    /// Overrides the inherited `Appearance::control_size()` for this group.
    pub fn size(mut self, size: ControlSize) -> Self {
        self.size = Some(size);
        self
    }

    /// Requests a different option value. Store it in the owning view and redraw.
    pub fn on_change(
        mut self,
        change: impl Fn(&SharedString, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_change = Some(Rc::new(change));
        self
    }
}

impl RenderOnce for ToggleGroup {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let appearance = &self.appearance;
        let enabled: Vec<_> = self
            .options
            .iter()
            .filter(|option| !option.disabled)
            .map(|option| option.value.clone())
            .collect();
        let selected = self
            .value
            .filter(|value| enabled.contains(value))
            .or_else(|| enabled.first().cloned());
        let focus = window
            .use_keyed_state((self.id.clone(), "toggle-focus"), cx, |_, _| {
                RovingFocus::default()
            })
            .read(cx)
            .prepare(
                if self.disabled { Vec::new() } else { enabled },
                selected.clone(),
                cx,
            );
        let edge = appearance.workspace_colors().edge.gpui();
        let radius = appearance.radius();
        let rtl = LayoutDirection::global(cx).is_rtl();
        let scroll = window
            .use_keyed_state((self.id.clone(), "toggle-scroll"), cx, |_, _| {
                ScrollHandle::new()
            })
            .read(cx)
            .clone();
        let keyboard_scroll = scroll.clone();
        let order: Vec<_> = self
            .options
            .iter()
            .map(|option| option.value.clone())
            .collect();
        let count = order.len();
        let columns = self.columns.unwrap_or(count).min(count).max(1);
        let rows = count.div_ceil(columns).max(1);
        let parent = self.option_parent.as_ref().unwrap_or(&self.id);
        let height = appearance.control_height(self.size);
        let segments = self
            .options
            .into_iter()
            .enumerate()
            .map(|(index, option)| {
                let value = option.value;
                let pressed = selected.as_ref() == Some(&value);
                let tab = focus.target(value.clone());
                let change = self.on_change.clone();
                let button = ToggleButton::new(
                    appearance,
                    (parent.clone(), value.to_string()),
                    option.label,
                    pressed,
                )
                .map(|mut button| { button.icon = option.icon; button })
                .disabled(self.disabled || option.disabled)
                .when_some(self.size, |button, size| button.size(size))
                .when_some(change, |button, change| {
                    button.on_change(move |pressed, window, cx| {
                        if *pressed {
                            change(&value, window, cx);
                        }
                    })
                })
                .native(window, cx)
                .h(height - px(2.))
                .when(self.columns.is_some(), |el| el.w(gpui_kit::relative(1. / columns as f32)))
                .when(index / columns + 1 < rows, |el| el.border_b_1())
                .flex_shrink_0()
                .border_color(edge)
                .when((index + 1) % columns != 0 && index + 1 < count, |button| button.border_e(px(1.), cx))
                .when(index == 0, |button| button.rounded_s(radius, cx))
                .when(index + 1 == count, |button| button.rounded_e(radius, cx))
                .when_some(tab, |button, (handle, stop)| {
                    button.track_focus(handle).tab_stop(stop)
                });
                button.into_any_element()
            })
            .collect::<Vec<_>>();
        let group = KitToggleGroup::new(self.id)
            .aria_label(self.legend.clone())
            .flex_row_dir(cx)
            .max_w_full()
            .when(self.columns.is_none(), |group| group.overflow_x_scroll().track_scroll(&scroll))
            .when(self.columns.is_some(), |group| group.flex_wrap().w_full())
            .h((height - px(2.)) * rows as f32 + px(2.))
            .border_1()
            .border_color(edge)
            .rounded(radius)
            .on_key_down(move |event, window, cx| {
                let axis = match event.keystroke.key.as_str() {
                    "up" | "down" => Axis::Vertical,
                    _ => Axis::Horizontal,
                };
                let mut event = event.clone();
                if rtl {
                    match event.keystroke.key.as_str() {
                        "left" => event.keystroke.key = "right".into(),
                        "right" => event.keystroke.key = "left".into(),
                        _ => {}
                    }
                }
                if let Some(value) = focus.move_focus(axis, &event, window, cx) {
                    if let Some(index) = order.iter().position(|item| item == &value) {
                        keyboard_scroll.scroll_to_item(index);
                    }
                    if selected.as_ref() != Some(&value)
                        && let Some(change) = &self.on_change
                    {
                        change(&value, window, cx);
                    }
                }
            })
            .children(segments);
        if self.label_hidden {
            return group.into_any_element();
        }
        div()
            .flex()
            .flex_col()
            .items_start()
            .when(self.columns.is_some(), |el| el.w_full())
            .max_w_full()
            .gap(appearance.spatial().gap_md())
            .font_family(appearance.sans_family())
            .type_role(appearance, appearance.label_role())
            .text_color(appearance.palette().ink.gpui())
            .child(self.legend)
            .child(group)
            .into_any_element()
    }
}
