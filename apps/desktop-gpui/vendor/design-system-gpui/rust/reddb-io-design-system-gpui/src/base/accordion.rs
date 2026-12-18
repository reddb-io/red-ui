use super::roving::RovingFocus;
use crate::{Appearance, IconName, TextRole, TypeRole as _};
use gpui_kit::{
    AnyElement, App, Axis, ElementId, InteractiveElement as _, IntoElement,
    ParentElement as _, RenderOnce, Role, SharedString, StatefulInteractiveElement, Styled,
    TestSupportExt as _, Window,
    base::{Accordion as KitAccordion, AccordionHeader, AccordionTrigger, Button},
    div,
    prelude::FluentBuilder as _,
    px,
};
use std::rc::Rc;

type Change = Rc<dyn Fn(&[SharedString], &mut Window, &mut App)>;

/// An accordion section with application-owned panel content.
pub struct AccordionItem {
    value: SharedString,
    label: SharedString,
    panel: AnyElement,
    disabled: bool,
}

impl AccordionItem {
    /// Creates a section whose value must be unique within its accordion.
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

    /// Prevents changes from this header and skips it when moving focus.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

/// An accordion with controlled single or multiple expansion.
#[derive(IntoElement)]
pub struct Accordion {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    items: Vec<AccordionItem>,
    open: Vec<SharedString>,
    multiple: bool,
    disabled: bool,
    on_change: Option<Change>,
}

impl Accordion {
    /// Creates a named accordion with every section initially collapsed.
    /// Header IDs combine the accordion ID and the section value.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        items: impl IntoIterator<Item = AccordionItem>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: label.into(),
            items: items.into_iter().collect(),
            open: Vec::new(),
            multiple: false,
            disabled: false,
            on_change: None,
        }
    }

    /// Allows more than one section to remain expanded.
    pub fn multiple(mut self, multiple: bool) -> Self {
        self.multiple = multiple;
        self
    }

    /// Supplies the expanded values. Single expansion uses the last matching value.
    pub fn open(mut self, open: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        self.open = open.into_iter().map(Into::into).collect();
        self
    }

    /// Disables all headers and keeps expanded content visible.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Requests the next expanded values. Store them in the owning view and redraw.
    pub fn on_change(
        mut self,
        change: impl Fn(&[SharedString], &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_change = Some(Rc::new(change));
        self
    }
}

impl RenderOnce for Accordion {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let appearance = &self.appearance.for_app(cx);
        let palette = appearance.palette();
        let rule = appearance
            .system
            .tokens
            .measure_colors(appearance.scheme())
            .muted_surface
            .gpui();
        let enabled = self
            .items
            .iter()
            .filter(|item| !self.disabled && !item.disabled)
            .map(|item| item.value.clone())
            .collect();
        let focus = window
            .use_keyed_state((self.id.clone(), "accordion-focus"), cx, |_, _| {
                RovingFocus::default()
            })
            .read(cx)
            .prepare(enabled, None, cx);
        let mut open: Vec<_> = self
            .open
            .into_iter()
            .filter(|value| self.items.iter().any(|item| &item.value == value))
            .collect();
        if !self.multiple && open.len() > 1 {
            open.drain(..open.len() - 1);
        }
        let count = self.items.len();
        let sections = self
            .items
            .into_iter()
            .enumerate()
            .map(|(index, item)| {
                let expanded = open.contains(&item.value);
                let id = ElementId::from((self.id.clone(), item.value.to_string()));
                let disabled = self.disabled || item.disabled;
                let heading = ElementId::from((id.clone(), "heading"));
                let label = item.label.clone();
                let icon = if expanded {
                    IconName::ChevronUp
                } else {
                    IconName::ChevronDown
                };
                let contents = div()
                    .flex()
                    .items_center()
                    .justify_between()
                    .w_full()
                    .gap(appearance.spatial().gap_md())
                    .child(div().min_w_0().truncate().child(item.label))
                    .child(
                        div()
                            .flex_shrink_0()
                            .text_color(palette.muted.gpui())
                            .child(icon.render(appearance.text_size(appearance.label_role()))),
                    );
                let header = if disabled {
                    div()
                        .id(heading)
                        .role(Role::Heading)
                        .aria_level(3)
                        .child(
                            header_style(
                                Button::new(id.clone())
                                    .disabled(true)
                                    .accessibility_label(label.clone())
                                    .aria_expanded(expanded),
                                appearance,
                            )
                            .opacity(0.5)
                            .cursor_not_allowed()
                            .child(contents),
                        )
                        .into_any_element()
                } else {
                    let change = self.on_change.clone();
                    let value = item.value;
                    let handles = focus.target(value.clone());
                    let trigger = AccordionTrigger::new(id.clone())
                        .open(expanded)
                        .aria_label(label.clone())
                        .when_some(handles, |trigger, (handle, _)| {
                            trigger.track_focus(&handle.clone().tab_stop(true))
                        })
                        .when_some(change, |trigger, change| {
                            let open = open.clone();
                            trigger.on_change(move |expand, _, window, cx| {
                                let mut next = if self.multiple {
                                    open.clone()
                                } else {
                                    Vec::new()
                                };
                                next.retain(|current| current != &value);
                                if expand {
                                    next.push(value.clone());
                                }
                                change(&next, window, cx);
                            })
                        });
                    let focus_color = appearance.workspace_colors().focus.gpui();
                    let hover = palette.hover.gpui();
                    AccordionHeader::new(
                        header_style(trigger, appearance)
                            .cursor_pointer()
                            .hover(move |style| style.bg(hover))
                            .focus_visible(move |style| super::motion::focus_ring(style, focus_color))
                            .child(contents),
                    )
                    .id(heading)
                    .into_any_element()
                };
                div()
                    .min_w_0()
                    .border_color(rule)
                    .when(index + 1 < count, |section| section.border_b_1())
                    .child(header)
                    .when(expanded, |section| {
                        section.child(super::motion::slide_reveal(
                            appearance
                                .text(TextRole::Body)
                                .id((id.clone(), "panel"))
                                .test_support()
                                .role(Role::Region)
                                .aria_label(label)
                                .pb(appearance.control_inset())
                                .child(item.panel),
                            (id, "panel-reveal"),
                            appearance,
                            px(0.),
                            px(-4.),
                        ))
                    })
            })
            .collect::<Vec<_>>();
        KitAccordion::new(self.id)
            .aria_label(self.label)
            .flex()
            .flex_col()
            .min_w_0()
            .border_y_1()
            .border_color(rule)
            .on_key_down(move |event, window, cx| {
                if !event.keystroke.modifiers.modified() {
                    focus.move_focus(Axis::Vertical, event, window, cx);
                }
            })
            .children(sections)
    }
}

fn header_style<T: Styled>(control: T, appearance: &Appearance) -> T {
    control
        .flex()
        .items_center()
        .w_full()
        .min_h(appearance.spatial().control_height_md())
        .font_family(appearance.sans_family())
        .type_role(appearance, appearance.label_role())
        .text_color(appearance.palette().ink.gpui())
}
