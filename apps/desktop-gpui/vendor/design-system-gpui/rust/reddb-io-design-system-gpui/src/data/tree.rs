use crate::{Appearance, TextRole};
use gpui_kit::prelude::FluentBuilder as _;
use gpui_kit::{
    App, Context, ElementId, FocusHandle, InteractiveElement, IntoElement, KeyDownEvent,
    ParentElement, Render, Role, ScrollStrategy, SharedString, StatefulInteractiveElement, Styled,
    TestSupportExt, UniformListScrollHandle, Window, div, relative, uniform_list,
};
use std::collections::HashSet;
use std::time::{Duration, Instant};

/// Caller-owned tree content. IDs must be unique within a tree.
pub struct TreeNode {
    pub id: usize,
    pub label: SharedString,
    pub detail: Option<SharedString>,
    pub children: Vec<TreeNode>,
}

impl TreeNode {
    pub fn new(id: usize, label: impl Into<SharedString>) -> Self {
        Self {
            id,
            label: label.into(),
            detail: None,
            children: Vec::new(),
        }
    }

    pub fn detail(mut self, label: impl Into<SharedString>) -> Self {
        self.detail = Some(label.into());
        self
    }

    pub fn children(mut self, children: impl IntoIterator<Item = TreeNode>) -> Self {
        self.children = children.into_iter().collect();
        self
    }
}

struct VisibleNode {
    id: usize,
    parent: Option<usize>,
    level: usize,
    label: SharedString,
    detail: Option<SharedString>,
    expanded: Option<bool>,
}

/// A virtualized tree with a single tab stop and keyboard navigation.
pub struct TreeView {
    id: ElementId,
    label: SharedString,
    empty_label: SharedString,
    appearance: Appearance,
    roots: Vec<TreeNode>,
    visible: Vec<VisibleNode>,
    expanded: HashSet<usize>,
    selected: Option<usize>,
    filter: String,
    search: (String, Option<Instant>),
    focus: FocusHandle,
    scroll: UniformListScrollHandle,
}

impl TreeView {
    pub fn new(
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        empty_label: impl Into<SharedString>,
        appearance: Appearance,
        roots: Vec<TreeNode>,
        cx: &App,
    ) -> Self {
        let mut view = Self {
            id: id.into(),
            label: label.into(),
            empty_label: empty_label.into(),
            appearance,
            roots,
            visible: Vec::new(),
            expanded: HashSet::new(),
            selected: None,
            filter: String::new(),
            search: Default::default(),
            focus: cx.focus_handle(),
            scroll: UniformListScrollHandle::new(),
        };
        view.rebuild();
        view
    }

    pub fn initially_expand(mut self, ids: impl IntoIterator<Item = usize>) -> Self {
        self.expanded.extend(ids);
        self.rebuild();
        self
    }

    pub fn selected(&self) -> Option<usize> {
        self.selected
    }

    /// Changes the search terms, keeping paths to matching nodes visible.
    pub fn set_filter(&mut self, text: &str, cx: &mut Context<Self>) {
        let text = text.trim().to_lowercase();
        if self.filter != text {
            self.filter = text;
            self.rebuild();
            cx.notify();
        }
    }

    pub fn set_nodes(&mut self, nodes: Vec<TreeNode>, cx: &mut Context<Self>) {
        self.roots = nodes;
        self.rebuild();
        cx.notify();
    }

    fn rebuild(&mut self) {
        self.visible.clear();
        for root in &self.roots {
            collect(
                root,
                None,
                0,
                &self.expanded,
                &self.filter,
                !self.filter.is_empty(),
                &mut self.visible,
            );
        }
        if self
            .selected
            .is_some_and(|id| !self.visible.iter().any(|row| row.id == id))
        {
            self.selected = None;
        }
    }

    fn select(&mut self, index: usize, cx: &mut Context<Self>) {
        if let Some(row) = self.visible.get(index) {
            self.selected = Some(row.id);
            self.scroll.scroll_to_item(index, ScrollStrategy::Nearest);
            cx.notify();
        }
    }

    fn toggle(&mut self, id: usize, expanded: bool, cx: &mut Context<Self>) {
        if self.filter.is_empty() {
            if expanded {
                self.expanded.remove(&id);
            } else {
                self.expanded.insert(id);
            }
            self.rebuild();
            cx.notify();
        }
    }

    fn key(&mut self, event: &KeyDownEvent, _: &mut Window, cx: &mut Context<Self>) {
        if self.visible.is_empty() {
            return;
        }
        let current = self
            .visible
            .iter()
            .position(|row| Some(row.id) == self.selected);
        let index = current.unwrap_or(0);
        let row = &self.visible[index];
        let last = self.visible.len() - 1;
        let target = match event.keystroke.key.as_str() {
            "down" => Some(current.map_or(0, |index| (index + 1).min(last))),
            "up" => Some(current.map_or(last, |index| index.saturating_sub(1))),
            "home" => Some(0),
            "end" => Some(last),
            "right" if row.expanded == Some(false) => {
                self.toggle(row.id, false, cx);
                Some(index)
            }
            "right" if row.expanded == Some(true) => Some((index + 1).min(last)),
            "left" if row.expanded == Some(true) && self.filter.is_empty() => {
                self.toggle(row.id, true, cx);
                Some(index)
            }
            "left" => row
                .parent
                .and_then(|parent| self.visible.iter().position(|row| row.id == parent)),
            "enter" | "space" => {
                if let Some(expanded) = row.expanded {
                    self.toggle(row.id, expanded, cx);
                }
                Some(index)
            }
            "right" => None,
            _ => {
                let Some(text) = &event.keystroke.key_char else {
                    return;
                };
                let mods = event.keystroke.modifiers;
                if mods.control || mods.alt || mods.platform || text.trim().is_empty() {
                    return;
                }
                let now = Instant::now();
                if self
                    .search
                    .1
                    .is_none_or(|then| now.duration_since(then) > Duration::from_millis(650))
                {
                    self.search.0.clear();
                }
                let first = self.search.0.is_empty();
                self.search.0.push_str(&text.to_lowercase());
                self.search.1 = Some(now);
                let start = current.map_or(0, |index| index + usize::from(first));
                (0..=last)
                    .map(|offset| (start + offset) % self.visible.len())
                    .find(|&index| {
                        self.visible[index]
                            .label
                            .to_lowercase()
                            .starts_with(&self.search.0)
                    })
            }
        };
        if let Some(target) = target {
            self.select(target, cx);
        }
        cx.stop_propagation();
    }
}

fn collect(
    node: &TreeNode,
    parent: Option<usize>,
    level: usize,
    expanded: &HashSet<usize>,
    filter: &str,
    searching: bool,
    rows: &mut Vec<VisibleNode>,
) {
    let index = rows.len();
    let matches = filter.is_empty()
        || node.label.to_lowercase().contains(filter)
        || node
            .detail
            .as_ref()
            .is_some_and(|detail| detail.to_lowercase().contains(filter));
    let open = searching || expanded.contains(&node.id);
    rows.push(VisibleNode {
        id: node.id,
        parent,
        level,
        label: node.label.clone(),
        detail: node.detail.clone(),
        expanded: (!node.children.is_empty()).then_some(open),
    });
    if open {
        for child in &node.children {
            collect(
                child,
                Some(node.id),
                level + 1,
                expanded,
                if matches { "" } else { filter },
                searching,
                rows,
            );
        }
    }
    if rows.len() == index + 1 && !matches {
        rows.pop();
    } else if !filter.is_empty() && rows.len() == index + 1 && !node.children.is_empty() {
        rows[index].expanded = None;
    }
}

impl Render for TreeView {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let rows = self.visible.len();
        let a = &self.appearance;
        let focused = self.focus.is_focused(window);
        div()
            .id(self.id.clone())
            .test_support()
            .role(Role::Tree)
            .aria_label(self.label.clone())
            .track_focus(&self.focus.clone().tab_index(0).tab_stop(true))
            .on_key_down(cx.listener(Self::key))
            .size_full()
            .min_h_0()
            .when(rows == 0, |tree| {
                tree.child(
                    a.text(TextRole::Caption)
                        .p(a.spatial().inset_md())
                        .child(self.empty_label.clone()),
                )
            })
            .when(rows > 0, |tree| {
                tree.child(
                    uniform_list(
                        "nodes",
                        rows,
                        cx.processor(move |view, range: std::ops::Range<usize>, _, cx| {
                            let a = &view.appearance;
                            let gap = a.spatial().gap_md();
                            let p = a.palette();
                            range
                                .map(|index| {
                                    let row = &view.visible[index];
                                    let active = view.selected == Some(row.id);
                                    let (id, expanded) = (row.id, row.expanded);
                                    div()
                                        .id(("tree-node", id))
                                        .test_support()
                                        .role(Role::TreeItem)
                                        .aria_label(row.label.clone())
                                        .aria_level(row.level + 1)
                                        .aria_selected(active)
                                        .when_some(row.detail.clone(), |node, detail| {
                                            node.aria_description(detail)
                                        })
                                        .when_some(expanded, |node, expanded| {
                                            node.aria_expanded(expanded)
                                        })
                                        .when(active, |node| {
                                            node.aria_active_descendant().bg(p.selected.gpui())
                                        })
                                        .when(active && focused, |node| {
                                            node.border_l_2()
                                                .border_color(a.workspace_colors().focus.gpui())
                                        })
                                        .hover(|style| style.bg(p.hover.gpui()))
                                        .cursor_pointer()
                                        .overflow_hidden()
                                        .h(a.spatial().control_height_md())
                                        .w_full()
                                        .flex()
                                        .items_center()
                                        .gap(gap)
                                        .pl(a.spatial().inset_md() + gap * row.level as f32 * 2.)
                                        .pr(a.spatial().inset_md())
                                        .child(div().w(gap * 2.).flex_none().child(
                                            match expanded {
                                                Some(true) => "▾",
                                                Some(false) => "▸",
                                                None => " ",
                                            },
                                        ))
                                        .child(
                                            a.text(TextRole::Caption)
                                                .font_family(a.mono_family())
                                                .min_w_0()
                                                .flex_1()
                                                .truncate()
                                                .child(row.label.clone()),
                                        )
                                        .when_some(row.detail.clone(), |node, detail| {
                                            node.child(
                                                a.text(TextRole::Caption)
                                                    .flex_none()
                                                    .max_w(relative(0.55))
                                                    .truncate()
                                                    .text_color(p.muted.gpui())
                                                    .child(detail),
                                            )
                                        })
                                        .on_click(cx.listener(move |view, _, window, cx| {
                                            view.focus.focus(window, cx);
                                            view.select(index, cx);
                                            if let Some(expanded) = expanded {
                                                view.toggle(id, expanded, cx);
                                            }
                                        }))
                                })
                                .collect()
                        }),
                    )
                    .size_full()
                    .track_scroll(&self.scroll),
                )
            })
    }
}
