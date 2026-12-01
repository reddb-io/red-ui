use gpui_kit::{App, Axis, FocusHandle, KeyDownEvent, Window};
use std::{cell::RefCell, collections::HashMap, hash::Hash, rc::Rc};

pub(crate) struct RovingFocus<K = usize> {
    handles: RefCell<HashMap<K, FocusHandle>>,
    current: Rc<RefCell<Option<K>>>,
}

pub(crate) struct FocusSet<K> {
    items: Vec<(K, FocusHandle)>,
    current: Rc<RefCell<Option<K>>>,
}

impl<K> Default for RovingFocus<K> {
    fn default() -> Self {
        Self {
            handles: RefCell::default(),
            current: Rc::default(),
        }
    }
}

impl<K: Clone + Eq + Hash> RovingFocus<K> {
    // Calendar navigation can focus a date before its destination month paints.
    pub(super) fn ensure_target(&self, id: K, cx: &App) -> FocusHandle {
        self.handles
            .borrow_mut()
            .entry(id)
            .or_insert_with(|| cx.focus_handle())
            .clone()
    }

    pub fn prepare(&self, enabled: Vec<K>, preferred: Option<K>, cx: &App) -> FocusSet<K> {
        let mut handles = self.handles.borrow_mut();
        handles.retain(|id, _| enabled.contains(id));
        let current = preferred
            .filter(|id| enabled.contains(id))
            .or_else(|| {
                self.current
                    .borrow()
                    .clone()
                    .filter(|id| enabled.contains(id))
            })
            .or_else(|| enabled.first().cloned());
        *self.current.borrow_mut() = current.clone();
        let items = enabled
            .into_iter()
            .map(|id| {
                (
                    id.clone(),
                    handles
                        .entry(id.clone())
                        .or_insert_with(|| cx.focus_handle())
                        .clone()
                        .tab_index(0)
                        .tab_stop(current == Some(id.clone())),
                )
            })
            .collect();
        FocusSet {
            items,
            current: self.current.clone(),
        }
    }
}

impl<K: Clone + Eq> FocusSet<K> {
    pub fn focused_id(&self, window: &Window) -> Option<K> {
        self.items
            .iter()
            .find(|(_, handle)| handle.is_focused(window))
            .map(|(id, _)| id.clone())
    }

    pub fn target(&self, id: K) -> Option<(&FocusHandle, bool)> {
        self.items
            .iter()
            .find(|(item, _)| item == &id)
            .map(|(_, handle)| (handle, self.current.borrow().as_ref() == Some(&id)))
    }

    pub fn move_focus(
        &self,
        axis: Axis,
        event: &KeyDownEvent,
        window: &mut Window,
        cx: &mut App,
    ) -> Option<K> {
        let focused = self.focused_id(window)?;
        let index = self.items.iter().position(|(id, _)| id == &focused)?;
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
            _ => return None,
        };
        let (id, focus) = &self.items[next];
        *self.current.borrow_mut() = Some(id.clone());
        focus.focus(window, cx);
        window.refresh();
        cx.stop_propagation();
        Some(id.clone())
    }
}
