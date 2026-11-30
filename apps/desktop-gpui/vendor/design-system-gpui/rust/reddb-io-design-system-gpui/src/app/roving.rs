use gpui_kit::{App, Axis, FocusHandle, KeyDownEvent, Window};
use std::{
    cell::{Cell, RefCell},
    collections::HashMap,
    rc::Rc,
};

#[derive(Default)]
pub(super) struct RovingFocus {
    handles: RefCell<HashMap<usize, FocusHandle>>,
    current: Rc<Cell<Option<usize>>>,
}

pub(super) struct FocusSet {
    items: Vec<(usize, FocusHandle)>,
    current: Rc<Cell<Option<usize>>>,
}

impl RovingFocus {
    pub fn prepare(&self, enabled: Vec<usize>, preferred: Option<usize>, cx: &App) -> FocusSet {
        let mut handles = self.handles.borrow_mut();
        handles.retain(|id, _| enabled.contains(id));
        let current = preferred
            .filter(|id| enabled.contains(id))
            .or_else(|| self.current.get().filter(|id| enabled.contains(id)))
            .or_else(|| enabled.first().copied());
        self.current.set(current);
        let items = enabled
            .into_iter()
            .map(|id| {
                (
                    id,
                    handles
                        .entry(id)
                        .or_insert_with(|| cx.focus_handle())
                        .clone()
                        .tab_index(0)
                        .tab_stop(current == Some(id)),
                )
            })
            .collect();
        FocusSet {
            items,
            current: self.current.clone(),
        }
    }
}

impl FocusSet {
    pub fn focused_id(&self, window: &Window) -> Option<usize> {
        self.items
            .iter()
            .find(|(_, handle)| handle.is_focused(window))
            .map(|(id, _)| *id)
    }

    pub fn target(&self, id: usize) -> Option<(&FocusHandle, bool)> {
        self.items
            .iter()
            .find(|(item, _)| *item == id)
            .map(|(_, handle)| (handle, self.current.get() == Some(id)))
    }

    pub fn move_focus(
        &self,
        axis: Axis,
        event: &KeyDownEvent,
        window: &mut Window,
        cx: &mut App,
    ) -> bool {
        let Some(index) = self
            .items
            .iter()
            .position(|(_, focus)| focus.is_focused(window))
        else {
            return false;
        };
        let last = self.items.len() - 1;
        let next = match (axis, event.keystroke.key.as_str()) {
            (Axis::Horizontal, "left") | (Axis::Vertical, "up") => {
                if index == 0 {
                    last
                } else {
                    index - 1
                }
            }
            (Axis::Horizontal, "right") | (Axis::Vertical, "down") => {
                if index == last {
                    0
                } else {
                    index + 1
                }
            }
            (_, "home") => 0,
            (_, "end") => last,
            _ => return false,
        };
        let (id, focus) = &self.items[next];
        self.current.set(Some(*id));
        focus.focus(window, cx);
        window.refresh();
        cx.stop_propagation();
        true
    }
}
