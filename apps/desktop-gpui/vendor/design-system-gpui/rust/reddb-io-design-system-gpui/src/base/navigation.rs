use crate::{Appearance, TextRole, TypeRole as _};
use gpui_kit::{
    AnyElement, App, Axis, ElementId, FontWeight, InteractiveElement as _, IntoElement,
    ParentElement, RenderOnce, Role, SharedString, StatefulInteractiveElement, Styled,
    TestSupportExt as _, Window,
    base::{
        Button, LogicalStyledExt as _, Pagination as KitPagination, PaginationItem,
        PaginationState, Tab, Tabs as KitTabs,
    },
    div,
    prelude::FluentBuilder,
    px,
};
use std::rc::Rc;

type Change<T> = Rc<dyn Fn(&T, &mut Window, &mut App)>;

/// One tab with a stable value, a visible label and application-owned panel content.
pub struct TabItem {
    value: SharedString,
    label: SharedString,
    panel: AnyElement,
    disabled: bool,
}

impl TabItem {
    /// Creates a tab. Values must be unique within the tab list.
    pub fn new(
        value: impl Into<SharedString>,
        label: impl Into<SharedString>,
        panel: impl IntoElement,
    ) -> Self {
        Self {
            value: value.into(),
            label: label.into(),
            panel: panel.into_any_element(),
            disabled: false,
        }
    }

    /// Skips this tab when moving focus and choosing a selection.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

/// A controlled Base tab list and its active panel.
#[derive(IntoElement)]
pub struct Tabs {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    items: Vec<TabItem>,
    value: Option<SharedString>,
    axis: Axis,
    disabled: bool,
    on_change: Option<Change<SharedString>>,
}

impl Tabs {
    /// Creates named tabs. Trigger IDs combine the list ID and the item value.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        items: impl IntoIterator<Item = TabItem>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: label.into(),
            items: items.into_iter().collect(),
            value: None,
            axis: Axis::Horizontal,
            disabled: false,
            on_change: None,
        }
    }

    /// Selects an enabled tab. An unavailable value resolves to the first enabled one.
    pub fn value(mut self, value: impl Into<SharedString>) -> Self {
        self.value = Some(value.into());
        self
    }

    /// Selects a horizontal or vertical tab list and corresponding arrow keys.
    pub fn axis(mut self, axis: Axis) -> Self {
        self.axis = axis;
        self
    }

    /// Disables nav and preserves the selected panel.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Requests a different tab on pointer activation, Enter or Space. Store it in the view.
    pub fn on_change(
        mut self,
        change: impl Fn(&SharedString, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_change = Some(Rc::new(change));
        self
    }
}

impl RenderOnce for Tabs {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let appearance = &self.appearance.for_app(cx);
        let selected = self
            .value
            .filter(|value| {
                self.items
                    .iter()
                    .any(|item| !item.disabled && &item.value == value)
            })
            .or_else(|| {
                self.items
                    .iter()
                    .find(|item| !item.disabled)
                    .map(|item| item.value.clone())
            });
        let horizontal = self.axis == Axis::Horizontal;
        let rule = appearance
            .system
            .tokens
            .measure_colors(appearance.scheme())
            .muted_surface
            .gpui();
        let total = self.items.len();
        let mut list = KitTabs::new(self.id.clone())
            .axis(self.axis)
            .aria_label(self.label)
            .min_w_0()
            .gap(appearance.spatial().gap_md())
            .border_color(rule)
            .when(horizontal, |list| {
                list.flex_row_dir(cx).flex_wrap().border_b_1()
            })
            .when(!horizontal, |list| {
                list.flex().flex_col().border_e(px(1.), cx)
            });
        let mut panel = None;
        for (index, item) in self.items.into_iter().enumerate() {
            let active = selected.as_ref() == Some(&item.value);
            let disabled = self.disabled || item.disabled;
            let id = ElementId::from((self.id.clone(), item.value.to_string()));
            let tab = Tab::new(id.clone())
                .set_position(index + 1, total)
                .accessibility_label(item.label.clone())
                .selected(active)
                .disabled(disabled)
                .when_some(self.on_change.clone().filter(|_| !active), |tab, change| {
                    let value = item.value;
                    tab.on_click(move |_, window, cx| change(&value, window, cx))
                });
            let (tab, motion) = super::motion::selection_motion(
                tab, id.clone(), appearance, disabled, window, cx,
            );
            list = list.child(
                nav_control_surface(tab, appearance, item.label.clone(), active, disabled, Some(motion))
                    .when(horizontal, |tab| tab.rounded_b(px(0.)).mb(px(-1.)))
                    .when(active, |tab| {
                        let edge = if horizontal {
                            underline(appearance)
                        } else {
                            div()
                                .absolute()
                                .inset_e(px(0.), cx)
                                .top_0()
                                .bottom_0()
                                .w(px(2.))
                                .bg(appearance.palette().ink.gpui())
                        };
                        tab.child(edge)
                    }),
            );
            if active {
                panel = Some(super::motion::slide_reveal(
                    appearance
                        .text(TextRole::Body)
                        .id((id.clone(), "panel"))
                        .test_support()
                        .role(Role::TabPanel)
                        .aria_label(item.label)
                        .min_w_0()
                        .flex_1()
                        .py(appearance.control_inset())
                        .child(item.panel),
                    (id, "panel-reveal"),
                    appearance,
                    px(0.),
                    px(4.),
                ));
            }
        }
        div()
            .flex()
            .min_w_0()
            .when(horizontal, |root| root.flex_col())
            .when(!horizontal, |root| {
                root.flex_row_dir(cx).gap(appearance.spatial().gap_md())
            })
            .child(list)
            .children(panel)
    }
}

/// A named pager for one-based local page navigation with GPUI Kit's bounded page window.
#[derive(IntoElement)]
pub struct Pagination {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    state: PaginationState,
    previous: SharedString,
    next: SharedString,
    status: Option<SharedString>,
    page_name: Option<Rc<dyn Fn(usize) -> SharedString>>,
}

impl Pagination {
    /// Creates a pager with a one-based current page. No navigation is drawn for a single page.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        page: usize,
        total: usize,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: label.into(),
            state: PaginationState::new(page, total),
            previous: "Previous".into(),
            next: "Next".into(),
            status: None,
            page_name: None,
        }
    }

    /// Supplies visible and accessible labels for the previous and next buttons.
    pub fn step_labels(
        mut self,
        previous: impl Into<SharedString>,
        next: impl Into<SharedString>,
    ) -> Self {
        self.previous = previous.into();
        self.next = next.into();
        self
    }

    /// Localizes the accessible name of a numbered page, for example "Page 3".
    pub fn page_name(mut self, name: impl Fn(usize) -> SharedString + 'static) -> Self {
        self.page_name = Some(Rc::new(name));
        self
    }

    /// Adds caller-localized status text, such as "Page 3 of 10".
    pub fn status(mut self, status: impl Into<SharedString>) -> Self {
        self.status = Some(status.into());
        self
    }

    /// Disables requests while retaining the currently selected page.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.state = self.state.disabled(disabled);
        self
    }

    /// Requests a different page. Store it in the owning view and redraw.
    pub fn on_change(mut self, change: impl Fn(usize, &mut Window, &mut App) + 'static) -> Self {
        self.state = self.state.on_change(change);
        self
    }

    fn button(
        &self,
        id: &str,
        label: SharedString,
        name: SharedString,
        destination: Option<usize>,
        selected: bool,
    ) -> Button {
        let state = &self.state;
        let disabled = destination.is_none() || state.is_disabled() || !state.has_on_change();
        let button = Button::new((self.id.clone(), id))
            .disabled(disabled)
            .accessibility_label(name)
            .aria_selected(selected)
            .when_some(
                destination.filter(|_| !selected && !disabled),
                |button, page| {
                    let state = state.clone();
                    button.on_click(move |_, window, cx| state.request_page(page, window, cx))
                },
            );
        nav_control(button, &self.appearance, label, selected, disabled)
            .border_1()
            .border_color(self.appearance.workspace_colors().edge.gpui())
            .when(selected, |button| button.child(underline(&self.appearance)))
            .min_w(self.appearance.spatial().control_height_md())
    }
}

impl RenderOnce for Pagination {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let items = self.state.items();
        if items.is_empty() {
            return gpui_kit::Empty.into_any_element();
        }
        let appearance = &self.appearance;
        let pages = items.into_iter().map(|item| match item {
            PaginationItem::Page(page) => {
                let selected = page == self.state.current_page();
                let name = self
                    .page_name
                    .as_ref()
                    .map_or_else(|| format!("Page {page}").into(), |name| name(page));
                self.button(
                    &format!("page-{page}"),
                    page.to_string().into(),
                    name,
                    Some(page),
                    selected,
                )
                .into_any_element()
            }
            PaginationItem::Ellipsis(_) => appearance
                .text(TextRole::Caption)
                .text_color(appearance.palette().muted.gpui())
                .px(appearance.spatial().gap_md())
                .child("…")
                .into_any_element(),
        });
        KitPagination::new(self.id.clone(), self.state.clone())
            .accessibility_label(self.label.clone())
            .flex_row_dir(cx)
            .flex_wrap()
            .items_center()
            .gap(appearance.spatial().gap_md())
            .child(self.button(
                "previous",
                self.previous.clone(),
                self.previous.clone(),
                self.state.previous_page(),
                false,
            ))
            .children(pages)
            .child(self.button(
                "next",
                self.next.clone(),
                self.next.clone(),
                self.state.next_page(),
                false,
            ))
            .when_some(self.status.clone(), |root, status| {
                root.child(
                    appearance
                        .text(TextRole::Caption)
                        .id((self.id, "status"))
                        .test_support()
                        .role(Role::Status)
                        .aria_label(status.clone())
                        .child(status),
                )
            })
            .into_any_element()
    }
}

pub(super) fn nav_control<
    T: Styled + StatefulInteractiveElement + ParentElement + FluentBuilder,
>(
    control: T,
    appearance: &Appearance,
    label: SharedString,
    selected: bool,
    disabled: bool,
) -> T {
    nav_control_surface(control, appearance, label, selected, disabled, None)
}

fn nav_control_surface<T: Styled + StatefulInteractiveElement + ParentElement + FluentBuilder>(
    control: T,
    appearance: &Appearance,
    label: SharedString,
    selected: bool,
    disabled: bool,
    motion: Option<super::motion::ControlFrame>,
) -> T {
    let palette = appearance.palette();
    let focus = appearance.workspace_colors().focus.gpui();
    let ink = palette.ink.gpui();
    let hover = palette.hover.gpui();
    control
        .h(appearance.spatial().control_height_md())
        .flex_shrink_0()
        .px(appearance.control_inset())
        .rounded(appearance.radius())
        .relative()
        .font_family(appearance.sans_family())
        .type_role(appearance, appearance.label_role())
        .text_color(ink)
        .when(selected && motion.is_none(), |control| control.bg(palette.selected.gpui()))
        .when_some(motion, |control, frame| control.child(frame.selection_face(appearance, selected)))
        .when(disabled, |control| {
            control.opacity(0.5).cursor_not_allowed()
        })
        .when(!disabled, |control| {
            let tactile = motion.is_none() && appearance.motion_spec().press_scale < 0.999;
            control
                .cursor_pointer()
                .when(tactile, |control| control.active(|style| style.top(px(1.))))
                .when(!selected && motion.is_none(), |control| {
                    control.hover(move |style| style.bg(hover))
                })
                .focus_visible(move |style| super::motion::focus_ring(style, focus))
        })
        .child(
            div()
                .font_weight(if selected {
                    FontWeight::MEDIUM
                } else {
                    FontWeight::NORMAL
                })
                .child(label),
        )
}

fn underline(appearance: &Appearance) -> gpui_kit::Div {
    div()
        .absolute()
        .left_0()
        .right_0()
        .bottom_0()
        .h(px(2.))
        .bg(appearance.palette().ink.gpui())
}
