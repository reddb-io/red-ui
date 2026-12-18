use crate::{Appearance, ButtonStyle};
use gpui_kit::{
    App, ElementId, IntoElement, RenderOnce, SharedString, Window,
    component::menu::{DropdownMenu as _, PopupMenu, PopupMenuItem},
};
use std::rc::Rc;

/// A menu or palette command. The app owns its behavior and availability.
#[derive(Clone)]
pub struct MenuAction {
    pub(crate) label: SharedString,
    pub(crate) keywords: Vec<SharedString>,
    pub(crate) disabled: bool,
    pub(crate) invoke: Rc<dyn Fn(&mut Window, &mut App)>,
}
impl MenuAction {
    pub fn new(
        label: impl Into<SharedString>,
        invoke: impl Fn(&mut Window, &mut App) + 'static,
    ) -> Self {
        Self {
            label: label.into(),
            invoke: Rc::new(invoke),
            disabled: false,
            keywords: Vec::new(),
        }
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    pub fn keywords(mut self, keywords: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        self.keywords = keywords.into_iter().map(Into::into).collect();
        self
    }
}
pub(crate) fn populate(mut menu: PopupMenu, actions: &[MenuAction]) -> PopupMenu {
    for action in actions {
        let invoke = action.invoke.clone();
        menu = menu.item(
            PopupMenuItem::new(action.label.clone())
                .disabled(action.disabled)
                .on_click(move |_, w, cx| invoke(w, cx)),
        );
    }
    menu
}

/// An action menu anchored to a named, keyboard-operable DS button.
#[derive(IntoElement)]
pub struct DropdownMenu {
    a: Appearance,
    id: ElementId,
    label: SharedString,
    actions: Vec<MenuAction>,
}
impl DropdownMenu {
    pub fn new(
        a: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        actions: Vec<MenuAction>,
    ) -> Self {
        Self {
            a: a.clone(),
            id: id.into(),
            label: label.into(),
            actions,
        }
    }
}
impl RenderOnce for DropdownMenu {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        self.a
            .button(self.id, self.label, ButtonStyle::Outline, None)
            .dropdown_menu(move |menu, _, _| populate(menu, &self.actions))
    }
}
