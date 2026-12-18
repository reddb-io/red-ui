use crate::{
    Appearance,
    base::{CollectionQuery, Dialog, MenuAction},
};
use gpui_kit::{
    App, ElementId, IntoElement, KeyBinding, RenderOnce, SharedString, Window, actions,
    component::{
        Disableable as _,
        command::{Command, CommandItem, CommandState},
    },
};
use std::rc::Rc;

actions!(reddb_workspace, [OpenCommandPalette]);

/// A controlled command dialog. Handle OpenCommandPalette on the owning workspace.
#[derive(IntoElement)]
pub struct CommandPalette {
    a: Appearance,
    id: ElementId,
    title: SharedString,
    placeholder: SharedString,
    open: bool,
    actions: Vec<MenuAction>,
    change: Rc<dyn Fn(bool, &mut Window, &mut App)>,
}
impl CommandPalette {
    pub fn new(
        a: &Appearance,
        id: impl Into<ElementId>,
        title: impl Into<SharedString>,
        actions: Vec<MenuAction>,
        open: bool,
        change: impl Fn(bool, &mut Window, &mut App) + 'static,
    ) -> Self {
        Self {
            a: a.clone(),
            id: id.into(),
            title: title.into(),
            placeholder: "Search…".into(),
            actions,
            open,
            change: Rc::new(change),
        }
    }
    pub fn placeholder(mut self, label: impl Into<SharedString>) -> Self {
        self.placeholder = label.into();
        self
    }
    /// Install once for the workspace key context that handles the opening action.
    pub fn bind_shortcuts(context: &str, cx: &mut App) {
        cx.bind_keys(
            ["ctrl-k", "ctrl-p"].map(|key| KeyBinding::new(key, OpenCommandPalette, Some(context))),
        );
    }
}
impl RenderOnce for CommandPalette {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let change = self.change.clone();
        let dialog = Dialog::new(&self.a, self.id.clone(), self.title)
            .open(self.open)
            .on_open_change(move |open, w, cx| change(*open, w, cx));
        if self.open {
            dialog.content(PaletteBody {
                id: self.id,
                actions: self.actions,
                placeholder: self.placeholder,
                change: self.change,
            })
        } else {
            dialog
        }
    }
}
#[derive(IntoElement)]
struct PaletteBody {
    id: ElementId,
    actions: Vec<MenuAction>,
    placeholder: SharedString,
    change: Rc<dyn Fn(bool, &mut Window, &mut App)>,
}
impl RenderOnce for PaletteBody {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let state = window.use_keyed_state((self.id, "commands"), cx, |window, cx| {
            let weak: gpui_kit::WeakEntity<CommandState> = cx.entity().downgrade();
            window.defer(cx, move |window, cx| {
                if let Some(state) = weak.upgrade() {
                    state.update(cx, |state, cx| state.focus(window, cx));
                }
            });
            CommandState::new(window, cx)
        });
        let query = CollectionQuery::new(state.read(cx).query(cx).as_str());
        let mut matches: Vec<_> = self
            .actions
            .into_iter()
            .filter_map(|action| {
                let score = query.score(
                    std::iter::once(action.label.as_str())
                        .chain(action.keywords.iter().map(|word| word.as_str())),
                )?;
                Some((score, action))
            })
            .collect();
        matches.sort_by_key(|(score, _)| *score);
        let items = matches.iter().map(|(_, a)| {
            CommandItem::new()
                .label(a.label.clone())
                .disabled(a.disabled)
        });
        Command::new(&state)
            .filterable(false)
            .placeholder(self.placeholder)
            .items(items)
            .on_query(|_, window, _| window.refresh())
            .on_confirm(move |path, window, cx| {
                if let Some((_, action)) = matches.get(path.row).filter(|(_, a)| !a.disabled) {
                    (self.change)(false, window, cx);
                    (action.invoke)(window, cx);
                }
            })
    }
}
