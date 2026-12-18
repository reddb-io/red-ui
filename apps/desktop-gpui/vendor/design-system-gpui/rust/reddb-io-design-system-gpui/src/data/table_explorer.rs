use super::{DataTable, DataTableEvent};
use crate::{Appearance, ButtonStyle, TableError};
use gpui_kit::component::{Disableable as _, input::InputState};
use gpui_kit::{
    AnyElement, App, AppContext, ClickEvent, ElementId, Entity, IntoElement, ParentElement,
    SharedString, Styled, Window, div,
};
use std::{collections::HashSet, error::Error, fmt, sync::Arc};

#[derive(Debug, PartialEq, Eq)]
pub enum ExplorerError {
    Table(TableError),
    KeyCount { rows: usize, keys: usize },
    DuplicateKey(SharedString),
}

impl fmt::Display for ExplorerError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Table(error) => error.fmt(f),
            Self::KeyCount { rows, keys } => {
                write!(f, "{rows} rows require {rows} keys, got {keys}")
            }
            Self::DuplicateKey(key) => write!(f, "duplicate row key {key:?}"),
        }
    }
}

impl Error for ExplorerError {}

/// A caller-owned row, addressed by its key rather than its visible position.
pub struct ExplorerRecord<'a> {
    pub key: &'a SharedString,
    pub source_index: usize,
    pub values: &'a [SharedString],
}

/// A read-only result explorer over a DataTable. The caller owns rows,
/// data retrieval and the destination of the inspect action.
pub struct TableExplorer {
    id: ElementId,
    grid: DataTable,
    keys: Vec<SharedString>,
    search: Entity<InputState>,
}

impl TableExplorer {
    pub fn new(
        id: impl Into<ElementId>,
        grid: DataTable,
        keys: Vec<SharedString>,
        search_hint: impl Into<SharedString>,
        window: &mut Window,
        cx: &mut App,
    ) -> Result<Self, ExplorerError> {
        validate_keys(grid.source_rows().len(), &keys)?;
        let search = cx.new(|cx| InputState::new(window, cx).placeholder(search_hint));
        Ok(Self {
            id: id.into(),
            grid,
            keys,
            search,
        })
    }

    pub fn search_id(id: impl Into<ElementId>) -> ElementId {
        ElementId::NamedChild(Arc::new(id.into()), "search".into())
    }

    pub fn inspect_id(id: impl Into<ElementId>) -> ElementId {
        ElementId::NamedChild(Arc::new(id.into()), "inspect".into())
    }

    pub fn search_state(&self) -> &Entity<InputState> {
        &self.search
    }
    pub fn grid(&self) -> &DataTable {
        &self.grid
    }

    pub fn active_record(&self) -> Option<ExplorerRecord<'_>> {
        let index = self.grid.active_row()?;
        Some(ExplorerRecord {
            key: &self.keys[index],
            source_index: index,
            values: &self.grid.source_rows()[index],
        })
    }

    pub fn replace_rows(
        &mut self,
        rows: Vec<Vec<SharedString>>,
        keys: Vec<SharedString>,
    ) -> Result<(), ExplorerError> {
        validate_keys(rows.len(), &keys)?;
        let selected = self.active_record().map(|record| record.key.clone());
        self.grid.replace_rows(rows).map_err(ExplorerError::Table)?;
        self.keys = keys;
        if let Some(selected) = selected {
            self.select_key(selected.as_str());
        }
        Ok(())
    }

    /// Selects a visible row by its caller-supplied identity.
    pub fn select_key(&mut self, key: &str) -> bool {
        if let Some(index) = self.keys.iter().position(|entry| entry.as_str() == key) {
            return self.grid.select_source_row(index);
        }
        false
    }

    pub fn set_search(&mut self, search: &str) {
        self.grid.set_search(search);
    }

    pub fn set_filter(&mut self, column: usize, filter: &str) {
        self.grid.set_filter(column, filter);
    }

    pub fn set_column_visible(&mut self, column: usize, visible: bool) -> bool {
        self.grid.set_column_visible(column, visible)
    }

    pub fn handle_event(&mut self, event: DataTableEvent, a: &Appearance) {
        self.grid.handle_event(event, a);
    }

    pub fn render_controls(
        &self,
        a: &Appearance,
        search_label: impl Into<SharedString>,
        inspect_label: impl Into<SharedString>,
        on_inspect: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> AnyElement {
        div()
            .w_full()
            .flex()
            .items_center()
            .gap(a.spatial().gap_md())
            .child(div().flex_1().min_w_0().child(a.field(
                Self::search_id(self.id.clone()),
                &self.search,
                search_label,
            )))
            .child(
                a.button(
                    Self::inspect_id(self.id.clone()),
                    inspect_label,
                    ButtonStyle::Outline,
                    None,
                )
                .disabled(self.active_record().is_none())
                .on_click(on_inspect),
            )
            .into_any_element()
    }
}

fn validate_keys(rows: usize, keys: &[SharedString]) -> Result<(), ExplorerError> {
    if rows != keys.len() {
        return Err(ExplorerError::KeyCount {
            rows,
            keys: keys.len(),
        });
    }
    let mut unique = HashSet::with_capacity(keys.len());
    for key in keys {
        if !unique.insert(key.as_str()) {
            return Err(ExplorerError::DuplicateKey(key.clone()));
        }
    }
    Ok(())
}
