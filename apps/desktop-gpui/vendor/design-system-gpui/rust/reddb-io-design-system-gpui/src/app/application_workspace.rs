use super::{SplitView, WorkspaceTab, WorkspaceTabEvent, WorkspaceTabs};
use crate::Appearance;
use gpui_kit::{
    AnyElement, App, Axis, ElementId, Entity, FocusHandle, InteractiveElement, IntoElement,
    ParentElement, Pixels, Render, Role, SharedString, StatefulInteractiveElement, StyleRefinement,
    Styled, TestSupportExt, Window, div, px,
};
use std::{ops::RangeInclusive, sync::Arc};

/// Embeds a persistent `Entity<V>` view with GPUI Fast's retained sub-view cache
/// (`AnyView::cached`) when `feature = "gpui-fast"` is enabled, providing Blink-style
/// layout/paint containment so unchanged panels skip `render()` during sibling updates.
/// Falls back transparently to a regular view element under default `gpui-pre`.
pub fn cached_view<V: Render + 'static>(view: Entity<V>) -> AnyElement {
    cached_view_with(view, StyleRefinement::default().size_full())
}

/// Same as [`cached_view`], with an explicit [`StyleRefinement`] for the cached container.
pub fn cached_view_with<V: Render + 'static>(
    view: Entity<V>,
    style: StyleRefinement,
) -> AnyElement {
    #[cfg(feature = "gpui-fast")]
    {
        gpui_kit::AnyView::from(view)
            .cached(style)
            .into_any_element()
    }
    #[cfg(not(feature = "gpui-fast"))]
    {
        let _ = style;
        view.into_any_element()
    }
}

/// A workspace shell with optional resource navigation and controlled document tabs.
///
/// Keep one per workspace. The host owns document contents, selection, closing
/// decisions and any persisted layout settings.
pub struct ApplicationWorkspace {
    id: ElementId,
    label: SharedString,
    landmarks: bool,
    tabs: WorkspaceTabs,
    navigation_focus: FocusHandle,
}

impl ApplicationWorkspace {
    pub fn new(
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        document_label: impl Into<SharedString>,
        cx: &App,
    ) -> Self {
        let id = id.into();
        Self {
            tabs: WorkspaceTabs::new(child_id(&id, "tabs"), document_label),
            id,
            label: label.into(),
            landmarks: true,
            navigation_focus: cx.focus_handle(),
        }
    }

    /// Use named groups inside a host that already owns the landmarks.
    pub fn embedded(mut self) -> Self {
        self.landmarks = false;
        self
    }

    pub fn frame<'a>(&'a mut self, appearance: &'a Appearance) -> WorkspaceFrame<'a> {
        WorkspaceFrame {
            workspace: self,
            appearance,
            rail: None,
            navigation: None,
            toolbar: None,
        }
    }

    /// Restores focus after the host accepts a close request.
    pub fn focus_document(&self, id: usize, window: &mut Window, cx: &mut App) {
        self.tabs.focus(id, window, cx);
    }

    pub fn navigation_divider_id(id: impl Into<ElementId>) -> ElementId {
        SplitView::divider_id(child_id(&id.into(), "navigation-split"))
    }
}

type TabHandler = Box<dyn Fn(WorkspaceTabEvent, &mut Window, &mut App)>;
type ResizeHandler = Box<dyn Fn(Pixels, &mut Window, &mut App)>;

/// Document data and content supplied for a single frame.
pub struct WorkspaceDocuments<'a> {
    items: &'a [WorkspaceTab],
    selected: Option<usize>,
    panel: Option<(usize, AnyElement)>,
    empty: AnyElement,
    tab_height: Option<Pixels>,
    on_event: TabHandler,
}

impl<'a> WorkspaceDocuments<'a> {
    pub fn new(
        items: &'a [WorkspaceTab],
        selected: Option<usize>,
        empty: impl IntoElement,
        on_event: impl Fn(WorkspaceTabEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        Self {
            items,
            selected,
            panel: None,
            empty: empty.into_any_element(),
            tab_height: None,
            on_event: Box::new(on_event),
        }
    }

    pub fn panel(mut self, id: usize, content: impl IntoElement) -> Self {
        self.panel = Some((id, content.into_any_element()));
        self
    }

    pub fn tab_height(mut self, height: Pixels) -> Self {
        self.tab_height = Some(height);
        self
    }
}

struct Navigation {
    label: SharedString,
    content: AnyElement,
    width: Pixels,
    resize: Option<NavigationResize>,
}

struct NavigationResize {
    label: SharedString,
    limits: RangeInclusive<Pixels>,
    on_resize: ResizeHandler,
}

/// Composes the frame's optional slots before rendering documents or custom content.
pub struct WorkspaceFrame<'a> {
    workspace: &'a mut ApplicationWorkspace,
    appearance: &'a Appearance,
    rail: Option<AnyElement>,
    navigation: Option<Navigation>,
    toolbar: Option<AnyElement>,
}

impl WorkspaceFrame<'_> {
    pub fn rail(mut self, rail: impl IntoElement) -> Self {
        self.rail = Some(rail.into_any_element());
        self
    }

    /// Mounts a persistent `Entity` rail wrapped in [`cached_view`] containment.
    pub fn rail_view<V: Render + 'static>(self, view: Entity<V>) -> Self {
        self.rail(cached_view_with(
            view,
            StyleRefinement::default().h_full().flex_none(),
        ))
    }

    pub fn navigation(
        mut self,
        label: impl Into<SharedString>,
        width: Pixels,
        content: impl IntoElement,
    ) -> Self {
        self.navigation = Some(Navigation {
            label: label.into(),
            content: content.into_any_element(),
            width,
            resize: None,
        });
        self
    }

    /// Mounts a persistent `Entity` navigation pane wrapped in [`cached_view`] containment.
    pub fn navigation_view<V: Render + 'static>(
        self,
        label: impl Into<SharedString>,
        width: Pixels,
        view: Entity<V>,
    ) -> Self {
        self.navigation(label, width, cached_view(view))
    }

    /// Installs the navigation region with a SplitView divider. The host
    /// supplies the current width and limits for the available space.
    pub fn resizable_navigation(
        mut self,
        label: impl Into<SharedString>,
        divider_label: impl Into<SharedString>,
        width: Pixels,
        limits: RangeInclusive<Pixels>,
        content: impl IntoElement,
        on_resize: impl Fn(Pixels, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.navigation = Some(Navigation {
            label: label.into(),
            content: content.into_any_element(),
            width,
            resize: Some(NavigationResize {
                label: divider_label.into(),
                limits,
                on_resize: Box::new(on_resize),
            }),
        });
        self
    }

    /// Mounts a resizable persistent `Entity` navigation pane wrapped in [`cached_view`] containment.
    pub fn resizable_navigation_view<V: Render + 'static>(
        self,
        label: impl Into<SharedString>,
        divider_label: impl Into<SharedString>,
        width: Pixels,
        limits: RangeInclusive<Pixels>,
        view: Entity<V>,
        on_resize: impl Fn(Pixels, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.resizable_navigation(
            label,
            divider_label,
            width,
            limits,
            cached_view(view),
            on_resize,
        )
    }

    pub fn toolbar(mut self, toolbar: impl IntoElement) -> Self {
        self.toolbar = Some(toolbar.into_any_element());
        self
    }

    /// Renders the host's active document with the shared tab strip.
    pub fn documents(
        self,
        docs: WorkspaceDocuments<'_>,
        tab_appearance: &Appearance,
        cx: &App,
    ) -> AnyElement {
        let active = docs
            .items
            .iter()
            .find(|item| Some(item.id) == docs.selected && !item.disabled);
        let height = docs
            .tab_height
            .unwrap_or_else(|| tab_appearance.spatial().control_height_md() + px(1.))
            .max(px(1.));
        let strip = self.workspace.tabs.render(
            tab_appearance,
            docs.items,
            active.map(|item| item.id),
            height - px(1.),
            docs.on_event,
            cx,
        );
        let palette = self.appearance.palette();
        let strip = div()
            .h(height)
            .w_full()
            .flex_none()
            .flex()
            .items_center()
            .border_b_1()
            .border_color(palette.border.gpui())
            .bg(palette.sunken.gpui())
            .child(strip)
            .into_any_element();
        let content = match (active, docs.panel) {
            (Some(item), Some((id, content))) if item.id == id => div()
                .id(("workspace-document", id))
                .test_support()
                .role(Role::TabPanel)
                .aria_label(item.label.clone())
                .size_full()
                .min_h_0()
                .min_w_0()
                .child(content)
                .into_any_element(),
            _ => docs.empty,
        };
        self.finish(Some(strip), content)
    }

    /// Renders caller-owned content without a tab strip.
    pub fn content(self, content: impl IntoElement) -> AnyElement {
        self.finish(None, content.into_any_element())
    }

    /// Renders a persistent `Entity` main content view wrapped in [`cached_view`] containment.
    pub fn content_view<V: Render + 'static>(self, view: Entity<V>) -> AnyElement {
        self.finish(None, cached_view(view))
    }

    fn finish(self, tabs: Option<AnyElement>, content: AnyElement) -> AnyElement {
        let workspace = self.workspace;
        let group = |role| {
            if workspace.landmarks {
                role
            } else {
                Role::Group
            }
        };
        let main = div()
            .id("workspace-content")
            .test_support()
            .role(group(Role::Main))
            .aria_label(workspace.label.clone())
            .size_full()
            .min_h_0()
            .min_w_0()
            .flex()
            .flex_col()
            .children(self.toolbar)
            .children(tabs)
            .child(
                div()
                    .flex_1()
                    .min_h_0()
                    .min_w_0()
                    .flex()
                    .flex_col()
                    .child(content),
            );
        let body = if let Some(navigation) = self.navigation {
            let palette = self.appearance.palette();
            let side = div()
                .id("workspace-navigation")
                .test_support()
                .role(group(Role::Complementary))
                .aria_label(navigation.label)
                .bg(palette.sunken.gpui())
                .size_full()
                .min_h_0()
                .min_w_0()
                .overflow_hidden()
                .child(navigation.content);
            if let Some(resize) = navigation.resize {
                SplitView::new(
                    child_id(&workspace.id, "navigation-split"),
                    resize.label,
                    Axis::Horizontal,
                    navigation.width,
                    resize.limits,
                    workspace.navigation_focus.clone(),
                )
                .render(side, main, resize.on_resize)
                .into_any_element()
            } else {
                div()
                    .size_full()
                    .flex()
                    .child(
                        side.w(navigation.width.max(px(0.)))
                            .flex_none()
                            .border_r_1()
                            .border_color(palette.border.gpui()),
                    )
                    .child(div().flex_1().min_w_0().h_full().child(main))
                    .into_any_element()
            }
        } else {
            main.into_any_element()
        };
        div()
            .id(workspace.id.clone())
            .test_support()
            .role(group(Role::Region))
            .aria_label(workspace.label.clone())
            .size_full()
            .min_h_0()
            .min_w_0()
            .flex()
            .children(self.rail)
            .child(div().flex_1().min_w_0().h_full().child(body))
            .into_any_element()
    }
}

fn child_id(parent: &ElementId, name: &'static str) -> ElementId {
    ElementId::NamedChild(Arc::new(parent.clone()), name.into())
}
