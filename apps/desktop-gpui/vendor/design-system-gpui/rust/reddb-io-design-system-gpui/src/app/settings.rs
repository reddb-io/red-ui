//! Reusable workspace compositions. Views own the records, filters and drafts.
use super::{SidebarPanel, SplitView, Toolbar, ToolbarItem};
use crate::{
    Appearance, ControlSize, IconName,
    base::{Button, ButtonVariant, Disclosure, IconButton},
};
use gpui_kit::{
    AnyElement, App, Axis, ElementId, FocusHandle, InteractiveElement as _, IntoElement,
    ParentElement as _, Pixels, Role, SharedString, StatefulInteractiveElement as _, Styled as _,
    Window, div, px,
};
use std::rc::Rc;

/// A controlled group with its commands inside the disclosure boundary.
pub struct SettingsSection {
    id: ElementId,
    title: SharedString,
    open: bool,
    count: Option<usize>,
    actions: Option<AnyElement>,
}

impl SettingsSection {
    pub fn new(id: impl Into<ElementId>, title: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            title: title.into(),
            open: true,
            count: None,
            actions: None,
        }
    }
    pub fn open(mut self, open: bool) -> Self {
        self.open = open;
        self
    }
    pub fn count(mut self, count: usize) -> Self {
        self.count = Some(count);
        self
    }
    pub fn actions(mut self, actions: impl IntoElement) -> Self {
        self.actions = Some(actions.into_any_element());
        self
    }
    pub fn render(
        self,
        a: &Appearance,
        content: impl IntoElement,
        change: impl Fn(&bool, &mut Window, &mut App) + 'static,
    ) -> Disclosure {
        let title = match self.count {
            Some(n) => format!("{} ({n})", self.title),
            None => self.title.to_string(),
        };
        Disclosure::new(a, self.id, title)
            .open(self.open)
            .on_open_change(change)
            .content(
                div()
                    .flex()
                    .flex_col()
                    .gap(a.spatial().gap_md())
                    .child(content)
                    .children(self.actions),
            )
    }
}

/// Scrolling settings groups and a persistent toolbar. Keep filtered-out keys in the owner.
pub struct SettingsOverview {
    id: ElementId,
    label: SharedString,
    visible: Vec<SharedString>,
    closed: Vec<SharedString>,
    body: Vec<AnyElement>,
}

impl SettingsOverview {
    pub fn new(
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        closed: Vec<SharedString>,
    ) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            visible: vec![],
            closed,
            body: vec![],
        }
    }
    pub fn section(mut self, key: impl Into<SharedString>, section: impl IntoElement) -> Self {
        self.visible.push(key.into());
        self.body.push(section.into_any_element());
        self
    }
    pub fn matches(query: &str, values: &[&str]) -> bool {
        let term = query.trim().to_lowercase();
        term.is_empty() || values.iter().any(|v| v.to_lowercase().contains(&term))
    }
    pub fn toggle_sections(closed: &[SharedString], visible: &[SharedString]) -> Vec<SharedString> {
        let mut next: Vec<_> = closed
            .iter()
            .filter(|key| !visible.contains(key))
            .cloned()
            .collect();
        if !visible.iter().all(|key| closed.contains(key)) {
            next.extend_from_slice(visible);
        }
        next
    }
    pub fn render(
        self,
        a: &Appearance,
        toolbar: impl IntoElement,
        change: impl Fn(Vec<SharedString>, &mut Window, &mut App) + 'static,
    ) -> AnyElement {
        let expand = self.visible.iter().all(|key| self.closed.contains(key));
        let next = Self::toggle_sections(&self.closed, &self.visible);
        let toggle = Button::new(
            a,
            (self.id.clone(), "toggle"),
            if expand { "Expand all" } else { "Collapse all" },
        )
        .variant(ButtonVariant::Ghost)
        .size(ControlSize::Sm)
        .disabled(self.visible.is_empty())
        .on_click(move |_, win, cx| change(next.clone(), win, cx));
        div()
            .id(self.id.clone())
            .role(Role::Region)
            .aria_label(self.label)
            .flex()
            .flex_col()
            .min_h_0()
            .size_full()
            .child(
                div()
                    .flex()
                    .items_center()
                    .justify_between()
                    .child(toolbar)
                    .child(toggle),
            )
            .child(
                div()
                    .id((self.id, "sections"))
                    .flex()
                    .flex_col()
                    .min_h_0()
                    .flex_1()
                    .overflow_y_scroll()
                    .gap(a.spatial().layout_gap_sm())
                    .p(a.spatial().inset_md())
                    .children(
                        self.body
                            .into_iter()
                            .map(|item| div().flex_none().child(item)),
                    ),
            )
            .into_any_element()
    }
}

/// Bounded details with fixed identity, actions and optional view controls.
pub struct InspectorPanel {
    panel: SidebarPanel,
    heading: AnyElement,
    actions: Option<AnyElement>,
}
impl InspectorPanel {
    pub fn new(
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        heading: impl IntoElement,
        body: impl IntoElement,
    ) -> Self {
        Self {
            panel: SidebarPanel::new(id, label, body),
            heading: heading.into_any_element(),
            actions: None,
        }
    }
    pub fn views(mut self, controls: impl IntoElement) -> Self {
        self.panel = self.panel.controls(controls);
        self
    }
    pub fn actions(mut self, actions: impl IntoElement) -> Self {
        self.actions = Some(actions.into_any_element());
        self
    }
    pub fn render(self, a: &Appearance) -> AnyElement {
        let header = div()
            .flex()
            .items_center()
            .gap(a.spatial().gap_md())
            .p(a.spatial().inset_md())
            .child(div().flex_1().min_w_0().child(self.heading))
            .children(self.actions);
        self.panel.header(header).render(a)
    }
}

/// Where to show filtering controls when navigation shares the panel.
#[derive(Clone, Copy, PartialEq, Eq)]
pub enum FilterPlacement {
    Below,
    Replace,
}

/// What the built-in commands of a filter bar ask the owner to do.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum FilterCommand {
    Show(bool),
    Clear,
}

/// Search and reset stay visible while category groups scroll.
pub struct FilterPanel(SidebarPanel, SharedString, Option<AnyElement>);
impl FilterPanel {
    pub fn new(
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        search: impl IntoElement,
        groups: impl IntoElement,
    ) -> Self {
        Self(SidebarPanel::new(id, label, groups).controls(search), SharedString::new_static("Filters"), None)
    }
    /// Build search and choices under a local caption scope. Navigation keeps its own type.
    pub fn with_controls<S: IntoElement, G: IntoElement>(
        a: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        build: impl FnOnce(&Appearance) -> (S, G),
    ) -> Self {
        let (search, groups) = build(&a.filter_controls());
        Self::new(id, label, search, groups)
    }

    /// Controlled search using the host's native text state and input events.
    pub fn search(
        a: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        state: &gpui_kit::Entity<gpui_kit::component::input::InputState>,
    ) -> crate::base::Input {
        use gpui_kit::component::Icon;
        crate::base::Input::new(&a.filter_controls(), id, state, label)
            .leading(Icon::default().path("reddb/icons/search.svg"))
            .quiet()
    }

    /// The commands every filter bar offers first: hide or show the filters, and
    /// clear them. They take the ids `usize::MAX - 1` and `usize::MAX`. Append yours.
    pub fn commands(
        a: &Appearance,
        open: bool,
        count: usize,
        change: impl Fn(FilterCommand, &mut Window, &mut App) + 'static,
    ) -> Vec<ToolbarItem> {
        use gpui_kit::component::{Icon, Sizable as _};
        let change = Rc::new(change);
        let clear = change.clone();
        let icon = |path: &'static str| Icon::default().path(path).with_size(a.spatial().icon_size_md());
        let verb = if open { "Hide filters" } else { "Show filters" };
        let label = if count > 0 { format!("{verb} ({count})") } else { verb.to_owned() };
        vec![
            ToolbarItem::icon(usize::MAX - 1,
                IconButton::new(a, "toggle-filters", label, icon("reddb/icons/funnel.svg"))
                    .size(ControlSize::Sm).selected(open).expanded(open)
                    .on_click(move |_, window, cx| change(FilterCommand::Show(!open), window, cx))),
            ToolbarItem::icon(usize::MAX,
                IconButton::new(a, "clear-filters", "Clear filters", icon("reddb/icons/funnel-x.svg"))
                    .size(ControlSize::Sm)
                    .on_click(move |_, window, cx| clear(FilterCommand::Clear, window, cx)))
                .disabled(count == 0),
        ]
    }

    /// Any commands beside the title. Call it before `navigation` or `links`.
    pub fn header_tools(mut self, a: &Appearance, bar: &Toolbar, items: Vec<ToolbarItem>, cx: &App) -> Self {
        self.2 = Some(bar.render(a, items, cx));
        self
    }

    /// The bar at the foot of the panel: any commands, with a short reading after them.
    pub fn tools(
        self,
        a: &Appearance,
        bar: &Toolbar,
        items: Vec<ToolbarItem>,
        summary: impl Into<SharedString>,
        cx: &App,
    ) -> Self {
        let s = a.spatial();
        self.footer(div().flex().items_center().gap(s.gap_md()).p(s.inset_sm())
            .border_t_1().border_color(a.palette().border.gpui())
            .child(div().flex_1().min_w_0().child(bar.render(a, items, cx)))
            .child(a.text(crate::TextRole::Caption).flex_none()
                .text_color(a.palette().muted.gpui()).child(summary.into())))
    }

    /// Render removable criteria before attaching navigation. Keys remain independent of labels.
    pub fn active_filters(
        mut self,
        a: &Appearance,
        criteria: impl IntoIterator<Item = (SharedString, SharedString)>,
        remove_label: impl Into<SharedString>,
        remove: impl Fn(&SharedString, &mut Window, &mut App) + 'static,
    ) -> Self {
        let a = &a.filter_controls();
        let remove_label = remove_label.into();
        let remove = Rc::new(remove);
        let mut tags = div().id((self.0.id.clone(), "tags")).flex().flex_wrap()
            .max_h(a.control_height(None) * 4.).overflow_y_scroll().gap(a.small_gap());
        let mut empty = true;
        for (key, label) in criteria {
            empty = false;
            let handler = remove.clone();
            let tag = Button::new(a, (self.0.id.clone(), format!("tag-{key}")), format!("{label} ×"))
                .tooltip(format!("{remove_label} {label}"))
                .on_click(move |_, window, cx| handler(&key, window, cx));
            tags = tags.child(tag);
        }
        if !empty {
            self.0.controls = Some(div().flex().flex_col().gap(a.spatial().gap_md())
                .children(self.0.controls.take()).child(tags).into_any_element());
        }
        self
    }

    /// Fixed match summary and atomic reset. The owner clears search, dates and choices together.
    pub fn results(
        self,
        a: &Appearance,
        summary: impl Into<SharedString>,
        clear_label: impl Into<SharedString>,
        active: bool,
        reset: impl Fn(&mut Window, &mut App) + 'static,
    ) -> Self {
        let clear = Button::new(&a.filter_controls(), (self.0.id.clone(), "reset"), clear_label)
            .variant(ButtonVariant::Ghost)
            .disabled(!active)
            .on_click(move |_, window, cx| reset(window, cx));
        self.footer(div().flex().flex_wrap().items_center().justify_between()
            .gap(a.small_gap()).p(a.spatial().inset_sm())
            .child(a.text(crate::TextRole::Caption).child(summary.into()))
            .child(clear))
    }

    /// Names the filter region and its toggle. Call it before `navigation`.
    pub fn filter_label(mut self, label: impl Into<SharedString>) -> Self {
        self.1 = label.into();
        self
    }

    /// Put the area's links above the filters of its table, with a toggle beside the
    /// title. The caller owns open state: start it open with `Below`, so the filters
    /// are there with the table.
    pub fn navigation(mut self, a: &Appearance, navigation: impl IntoElement, open: bool,
        placement: FilterPlacement, count: usize,
        on_toggle: impl Fn(bool, &mut Window, &mut App) + 'static) -> Self {
        use gpui_kit::component::{Icon, Sizable as _};
        let toggle = IconButton::new(a, (self.0.id.clone(), "filters"), self.1.clone(),
            Icon::default().path("reddb/icons/sliders-horizontal.svg").with_size(a.spatial().icon_size_sm()))
            .size(ControlSize::Sm).selected(open).badge(count)
            .on_click(move |_, w, cx| on_toggle(!open, w, cx));
        self.2 = Some(div().flex().items_center().gap(a.spatial().gap_sm())
            .children(self.2.take()).child(toggle).into_any_element());
        self.links(a, navigation, open, placement, count)
    }

    /// The same panel without a toggle beside the title, for one whose `tools` hold it.
    pub fn links(mut self, a: &Appearance, navigation: impl IntoElement, open: bool,
        placement: FilterPlacement, count: usize) -> Self {
        let title = if open && placement == FilterPlacement::Replace {
            self.1.clone()
        } else { self.0.label.clone() };
        let s = a.spatial();
        self.0 = self.0.header(div().flex().items_center().justify_between()
            .min_h(s.control_height_lg() + s.inset_sm()).pt(s.inset_sm()).px(s.inset_sm())
            .child(a.text(crate::TextRole::Heading).child(title)).children(self.2.take()));
        if !open {
            self.0.controls = None;
            self.0.body = div().px(s.inset_sm()).child(navigation).into_any_element();
        } else if placement == FilterPlacement::Below {
            self.0.controls = Some(div().flex().flex_col().gap(a.small_gap())
                .px(s.inset_sm()).child(navigation)
                .child(div().flex().items_center().justify_between().mt(s.gap_md()).pt(s.inset_sm())
                    .border_t_1().border_color(a.palette().border.gpui())
                    .child(a.text(crate::TextRole::Label).child(self.1.clone()))
                    .children((count > 0).then(|| a.text(crate::TextRole::Caption).child(count.to_string()))))
                .children(self.0.controls.take()).into_any_element());
            self.0.body = div().px(s.inset_sm()).child(self.0.body).into_any_element();
        }
        self
    }

    pub fn footer(mut self, footer: impl IntoElement) -> Self {
        self.0 = self.0.footer(footer);
        self
    }
    pub fn render(self, a: &Appearance) -> AnyElement {
        self.0.render(a)
    }
}

/// Wrap a SidebarPanel or FilterPanel and its workspace in a controlled resize boundary.
/// The owner keeps the last width when collapsed and a stable focus handle across redraws.
pub struct SidebarDock {
    id: ElementId,
    width: Pixels,
    collapsed: bool,
    focus: FocusHandle,
}
impl SidebarDock {
    pub fn new(
        id: impl Into<ElementId>,
        width: Pixels,
        collapsed: bool,
        focus: FocusHandle,
    ) -> Self {
        Self {
            id: id.into(),
            width: width.clamp(px(208.), px(400.)),
            collapsed,
            focus,
        }
    }
    pub fn render(
        self,
        a: &Appearance,
        menu: impl IntoElement,
        content: impl IntoElement,
        change: impl Fn(Pixels, bool, &mut Window, &mut App) + 'static,
    ) -> AnyElement {
        let change = Rc::new(change);
        let resize = change.clone();
        let width = self.width;
        let collapsed = self.collapsed;
        let area = if collapsed {
            content.into_any_element()
        } else {
            SplitView::new(
                (self.id.clone(), "resize"),
                "Resize menu",
                Axis::Horizontal,
                width,
                px(208.)..=px(400.),
                self.focus,
            )
            .reset_extent(px(272.))
            .render(menu, content, move |w, win, cx| resize(w, false, win, cx))
            .into_any_element()
        };
        let icon = if collapsed {
            IconName::ChevronRight
        } else {
            IconName::ChevronLeft
        };
        let toggle = IconButton::new(
            a,
            (self.id, "toggle"),
            if collapsed { "Show menu" } else { "Hide menu" },
            icon.render(a.spatial().icon_size_sm()),
        )
        .size(ControlSize::Sm)
        .on_click(move |_, win, cx| change(width, !collapsed, win, cx));
        let left = if collapsed {
            px(0.)
        } else {
            width - a.spatial().control_height_sm() * 0.5
        };
        div()
            .size_full()
            .relative()
            .child(area)
            .child(
                div()
                    .absolute()
                    .left(left)
                    .top(a.spatial().inset_sm())
                    .bg(a.palette().canvas.gpui())
                    .rounded(a.radius())
                    .child(toggle),
            )
            .into_any_element()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn settings_search_and_hidden_sections() {
        let hidden = SharedString::from("hidden");
        let shown = SharedString::from("shown");
        let next = SettingsOverview::toggle_sections(
            std::slice::from_ref(&hidden),
            std::slice::from_ref(&shown),
        );
        assert_eq!(next.len(), 2);
        assert_eq!(
            SettingsOverview::toggle_sections(&next, &[shown]),
            vec![hidden]
        );
        assert!(SettingsOverview::matches(" WEST ", &["eu-west"]));
        assert!(SettingsOverview::matches("", &[]));
        assert!(!SettingsOverview::matches("east", &["eu-west"]));
    }
}
