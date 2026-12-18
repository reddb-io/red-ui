use crate::base::{MenuAction, menu::populate};
use gpui_kit::{
    AnyElement, App, ElementId, InteractiveElement, IntoElement, ParentElement, RenderOnce, Window,
    component::menu::ContextMenuExt, div,
};

/// Attaches the same actions as DropdownMenu to a row or other pointer target.
#[derive(IntoElement)]
pub struct ContextMenu {
    id: ElementId,
    target: AnyElement,
    actions: Vec<MenuAction>,
}
impl ContextMenu {
    pub fn new(
        id: impl Into<ElementId>,
        target: impl IntoElement,
        actions: Vec<MenuAction>,
    ) -> Self {
        Self {
            id: id.into(),
            target: target.into_any_element(),
            actions,
        }
    }
}
impl RenderOnce for ContextMenu {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        div()
            .id(self.id)
            .child(self.target)
            .context_menu(move |menu, _, _| populate(menu, &self.actions))
    }
}
