use crate::{Appearance, TextRole};
use gpui_kit::{
    AnyElement, App, ClickEvent, ElementId, FontWeight, InteractiveElement as _, IntoElement,
    ParentElement, RenderOnce, Role, SharedString, StatefulInteractiveElement as _, Styled as _,
    TestSupportExt as _, Window, div, transparent_black,
};
use std::rc::Rc;

/// Item inside a Base `NavigationMenu`.
pub struct NavigationMenuItem {
    pub id: SharedString,
    pub label: SharedString,
    pub current: bool,
    pub on_select: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
}

impl NavigationMenuItem {
    pub fn new(id: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            current: false,
            on_select: None,
        }
    }

    pub fn current(mut self, current: bool) -> Self {
        self.current = current;
        self
    }

    pub fn on_select(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_select = Some(Rc::new(handler));
        self
    }
}

/// Horizontal or vertical navigation menu wearing the shared 2px ink selection bar (DESIGN.md).
#[derive(IntoElement)]
pub struct NavigationMenu {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    vertical: bool,
    items: Vec<NavigationMenuItem>,
}

impl NavigationMenu {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        items: Vec<NavigationMenuItem>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: label.into(),
            vertical: false,
            items,
        }
    }

    pub fn vertical(mut self, vertical: bool) -> Self {
        self.vertical = vertical;
        self
    }
}

impl RenderOnce for NavigationMenu {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let p = a.palette();
        let mut root = div()
            .id(self.id.clone())
            .test_support()
            .role(Role::Navigation)
            .aria_label(self.label)
            .flex()
            .gap(s.gap_sm());
        root = if self.vertical {
            root.flex_col()
        } else {
            root.flex_row().flex_wrap().items_center()
        };

        for item in self.items {
            let mut el = a
                .text(TextRole::Body)
                .id((self.id.clone(), item.id))
                .test_support()
                .role(Role::Link)
                .min_h(s.control_height_md())
                .px(s.inset_sm())
                .flex()
                .items_center()
                .font_weight(if item.current {
                    FontWeight::MEDIUM
                } else {
                    FontWeight::NORMAL
                })
                .text_color(if item.current {
                    p.ink.gpui()
                } else {
                    p.muted.gpui()
                })
                .bg(if item.current {
                    p.selected.gpui()
                } else {
                    transparent_black()
                })
                .child(item.label);
            el = if self.vertical {
                el.border_l_2().border_color(if item.current {
                    p.ink.gpui()
                } else {
                    transparent_black()
                })
            } else {
                el.border_b_2().border_color(if item.current {
                    p.ink.gpui()
                } else {
                    transparent_black()
                })
            };
            if let Some(handler) = item.on_select {
                el = el.on_click(move |ev, win, cx| handler(ev, win, cx));
            }
            root = root.child(el);
        }
        root
    }
}

/// Accessible named navigation landmark scoping a group of navigation controls.
#[derive(IntoElement)]
pub struct NavigationScope {
    id: ElementId,
    label: SharedString,
    children: crate::Children,
}

impl NavigationScope {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            children: crate::Children::new(),
        }
    }
}

impl ParentElement for NavigationScope {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for NavigationScope {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        div()
            .id(self.id)
            .test_support()
            .role(Role::Navigation)
            .aria_label(self.label)
            .min_w_0()
            .flex()
            .flex_col()
            .children(self.children)
    }
}

/// Keyboard-reachable skip-to-main-content action.
#[derive(IntoElement)]
pub struct SkipLink {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    on_activate: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
}

impl SkipLink {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: "Skip to main content".into(),
            on_activate: None,
        }
    }

    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = label.into();
        self
    }

    pub fn on_activate(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_activate = Some(Rc::new(handler));
        self
    }
}

impl RenderOnce for SkipLink {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let mut el = a
            .text(TextRole::Body)
            .id(self.id)
            .test_support()
            .role(Role::Link)
            .aria_label(self.label.clone())
            .px(a.spatial().inset_sm())
            .min_h(a.spatial().target_min())
            .flex()
            .items_center()
            .text_color(a.palette().ink.gpui())
            .child(self.label);
        if let Some(handler) = self.on_activate {
            el = el.on_click(move |ev, win, cx| handler(ev, win, cx));
        }
        el
    }
}

/// Two-face toggle container switching cleanly between `off` and `on` faces.
#[derive(IntoElement)]
pub struct Swap {
    id: ElementId,
    active: bool,
    off_face: AnyElement,
    on_face: AnyElement,
    on_toggle: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
}

impl Swap {
    pub fn new(
        id: impl Into<ElementId>,
        active: bool,
        off_face: impl IntoElement,
        on_face: impl IntoElement,
    ) -> Self {
        Self {
            id: id.into(),
            active,
            off_face: off_face.into_any_element(),
            on_face: on_face.into_any_element(),
            on_toggle: None,
        }
    }

    pub fn on_toggle(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_toggle = Some(Rc::new(handler));
        self
    }
}

impl RenderOnce for Swap {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let mut el = div()
            .id(self.id)
            .test_support()
            .role(Role::Button)
            .flex()
            .items_center()
            .justify_center()
            .child(if self.active { self.on_face } else { self.off_face });
        if let Some(handler) = self.on_toggle {
            el = el.on_click(move |ev, win, cx| handler(ev, win, cx));
        }
        el
    }
}
