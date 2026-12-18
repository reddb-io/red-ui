use crate::{Appearance, TextRole};
use gpui_kit::prelude::FluentBuilder as _;
use gpui_kit::{
    AnyElement, App, ElementId, FocusHandle, FontWeight, InteractiveElement, IntoElement,
    ParentElement, Pixels, Role, ScrollHandle, SharedString, StatefulInteractiveElement, Styled,
    TestSupportExt, Window, div, px, transparent_black,
};
use std::{collections::HashMap, rc::Rc};

/// A document presented by the caller. IDs stay stable across selection and closing.
#[derive(Clone)]
pub struct WorkspaceTab {
    pub id: usize,
    pub label: SharedString,
    pub closable: bool,
    pub dirty: bool,
    pub busy: bool,
    pub disabled: bool,
}

impl WorkspaceTab {
    pub fn new(id: usize, label: impl Into<SharedString>) -> Self {
        Self {
            id,
            label: label.into(),
            closable: true,
            dirty: false,
            busy: false,
            disabled: false,
        }
    }
}

/// Requests sent to the document owner.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum WorkspaceTabEvent {
    Select(usize),
    Close(usize),
}

/// Controlled document tabs with keyboard navigation and a separate close target.
pub struct WorkspaceTabs {
    id: ElementId,
    label: SharedString,
    focus: HashMap<usize, FocusHandle>,
    scroll: ScrollHandle,
}

impl WorkspaceTabs {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            focus: HashMap::new(),
            scroll: ScrollHandle::new(),
        }
    }

    /// Restores focus to an existing document after the owner removes a tab.
    pub fn focus(&self, id: usize, window: &mut Window, cx: &mut App) {
        if let Some(handle) = self.focus.get(&id) {
            handle.focus(window, cx);
        }
    }

    /// Renders the tab strip. Selection, closing and document content remain caller-owned.
    pub fn render(
        &mut self,
        a: &Appearance,
        items: &[WorkspaceTab],
        selected: Option<usize>,
        height: Pixels,
        on_event: impl Fn(WorkspaceTabEvent, &mut Window, &mut App) + 'static,
        cx: &App,
    ) -> AnyElement {
        let a = &a.for_app(cx);
        self.focus
            .retain(|id, _| items.iter().any(|item| item.id == *id));
        let enabled: Rc<[_]> = items
            .iter()
            .enumerate()
            .filter(|(_, item)| !item.disabled)
            .map(|(index, item)| {
                let focus = self
                    .focus
                    .entry(item.id)
                    .or_insert_with(|| cx.focus_handle());
                (index, item.id, focus.clone())
            })
            .collect();
        let tab_stop = selected
            .filter(|id| enabled.iter().any(|(_, item, _)| item == id))
            .or_else(|| enabled.first().map(|(_, id, _)| *id));
        let on_event = Rc::new(on_event);
        let p = a.palette();
        let focus_color = a.workspace_colors().focus.gpui();
        let rows = items
            .iter()
            .enumerate()
            .map(|(index, item)| {
                let id = item.id;
                let label = item.label.clone();
                let active = selected == Some(id);
                let mut description = String::new();
                if item.dirty {
                    description.push_str("Alterações pendentes");
                }
                if item.busy {
                    if item.dirty {
                        description.push_str(" · ");
                    }
                    description.push_str("Em execução");
                }
                let select = on_event.clone();
                let close = on_event.clone();
                let keys = on_event.clone();
                let enabled = enabled.clone();
                let scroll = self.scroll.clone();
                let closable = item.closable && !item.disabled;
                let tab = div()
                    .id(("workspace-tab", id))
                    .test_support()
                    .role(Role::Tab)
                    .aria_label(label.clone())
                    .aria_selected(active)
                    .aria_position_in_set(index + 1)
                    .aria_size_of_set(items.len())
                    .when(closable, |tab| tab.aria_keyshortcuts("Delete"))
                    .when(!description.is_empty(), |tab| {
                        tab.aria_description(description)
                    })
                    .when(item.disabled, |tab| tab.opacity(0.55))
                    .min_w_0()
                    .h_full()
                    .flex()
                    .items_center()
                    .pl(a.spatial().inset_md())
                    .pr(a.spatial().gap_md())
                    .focus_visible(|style| style.bg(focus_color.opacity(0.16)))
                    .child(
                        a.text(TextRole::Caption)
                            .font_family(a.mono_family())
                            .font_weight(if active {
                                FontWeight::MEDIUM
                            } else {
                                FontWeight::NORMAL
                            })
                            .max_w(px(220.))
                            .truncate()
                            .child(label.clone()),
                    )
                    .when_some(self.focus.get(&id), |tab, focus| {
                        let click_focus = focus.clone();
                        let tactile = a.motion_spec().press_scale < 0.999;
                        tab.track_focus(&focus.clone().tab_index(0).tab_stop(tab_stop == Some(id)))
                            .relative()
                            .cursor_pointer()
                            .when(tactile, |tab| tab.active(|style| style.top(px(1.))))
                            .on_click(move |_, window, cx| {
                                click_focus.focus(window, cx);
                                select(WorkspaceTabEvent::Select(id), window, cx);
                            })
                            .on_key_down(move |event, window, cx| {
                                let Some(current) =
                                    enabled.iter().position(|(_, tab, _)| *tab == id)
                                else {
                                    return;
                                };
                                let target = match event.keystroke.key.as_str() {
                                    "left" => (current + enabled.len() - 1) % enabled.len(),
                                    "right" => (current + 1) % enabled.len(),
                                    "home" => 0,
                                    "end" => enabled.len() - 1,
                                    "delete" if closable => {
                                        cx.stop_propagation();
                                        keys(WorkspaceTabEvent::Close(id), window, cx);
                                        return;
                                    }
                                    _ => return,
                                };
                                cx.stop_propagation();
                                let (index, id, focus) = &enabled[target];
                                scroll.scroll_to_item(*index);
                                focus.focus(window, cx);
                                keys(WorkspaceTabEvent::Select(*id), window, cx);
                            })
                    });
                div()
                    .flex()
                    .flex_none()
                    .items_center()
                    .h_full()
                    .border_r_1()
                    .border_color(p.border.gpui())
                    .border_b_2()
                    .border_color(if active {
                        p.ink.gpui()
                    } else {
                        transparent_black()
                    })
                    .when(active, |item| item.bg(p.selected.gpui()))
                    .child(tab)
                    .when(item.dirty, |item| {
                        item.child(a.text(TextRole::Caption).child("•"))
                    })
                    .when(item.busy, |item| {
                        item.child(a.text(TextRole::Caption).child("…"))
                    })
                    .when(closable, |tab| {
                        tab.child(
                            div()
                                .id(("workspace-close", id))
                                .test_support()
                                .role(Role::Button)
                                .aria_label(format!("Fechar {label}"))
                                .focusable()
                                .tab_stop(false)
                                .flex()
                                .items_center()
                                .justify_center()
                                .size(a.spatial().control_height_md())
                                .rounded(a.radius())
                                .cursor_pointer()
                                .hover(|style| style.bg(p.hover.gpui()))
                                .on_click(move |_, window, cx| {
                                    close(WorkspaceTabEvent::Close(id), window, cx)
                                })
                                .child(
                                    a.text(TextRole::Body).text_color(p.muted.gpui()).child("×"),
                                ),
                        )
                    })
            })
            .collect::<Vec<_>>();
        div()
            .id(self.id.clone())
            .test_support()
            .role(Role::TabList)
            .aria_label(self.label.clone())
            .h(height)
            .w_full()
            .min_w_0()
            .flex_none()
            .flex()
            .track_scroll(&self.scroll)
            .overflow_x_scroll()
            .children(rows)
            .into_any_element()
    }
}
