use crate::table::{GridGesture, GridNavigation, GridPosition, NUMBER_WIDTH, min_cell_width};
use crate::{Appearance, Table, TableCell, TableError, TextRole};
use gpui_kit::{
    App, Div, ElementId, FocusHandle, ParentElement, ScrollHandle, ScrollStrategy, SharedString,
    Stateful, Styled, UniformListScrollHandle, Window, point, px,
};
use std::{cmp::Ordering, rc::Rc};

/// A display column. Its position in the model remains stable while it is hidden.
pub struct DataColumn {
    pub label: SharedString,
    numeric: bool,
}

impl DataColumn {
    pub fn new(label: impl Into<SharedString>) -> Self {
        Self {
            label: label.into(),
            numeric: false,
        }
    }

    /// Sorts values that parse as numbers by their numeric value.
    pub fn numeric(mut self) -> Self {
        self.numeric = true;
        self
    }
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum SortDirection {
    Ascending,
    Descending,
}

/// A keyboard or pointer interaction. Apply it to its originating table.
pub struct DataTableEvent(GridGesture);

/// A virtualized, read-only grid with column filtering, sorting, visibility
/// and an active cell. The caller owns data retrieval and filter field placement.
pub struct DataTable {
    id: ElementId,
    label: SharedString,
    columns: Vec<DataColumn>,
    rows: Vec<Vec<SharedString>>,
    filters: Vec<String>,
    search: String,
    visible_columns: Vec<usize>,
    visible_rows: Vec<usize>,
    sort: Option<(usize, SortDirection)>,
    cursor: Option<GridPosition>,
    numbered: bool,
    focus: FocusHandle,
    vertical: UniformListScrollHandle,
    horizontal: ScrollHandle,
    table: Table,
}

impl DataTable {
    pub fn new(
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        columns: Vec<DataColumn>,
        rows: Vec<Vec<SharedString>>,
        cx: &App,
    ) -> Result<Self, TableError> {
        validate_rows(&columns, &rows)?;
        let id = id.into();
        let label = label.into();
        let table = Table::new(
            id.clone(),
            label.clone(),
            columns.iter().map(|column| column.label.clone()),
            vec![],
        )?;
        let mut grid = Self {
            id,
            label,
            filters: vec![String::new(); columns.len()],
            search: String::new(),
            visible_columns: (0..columns.len()).collect(),
            columns,
            rows,
            visible_rows: Vec::new(),
            sort: None,
            cursor: None,
            numbered: false,
            focus: cx.focus_handle(),
            vertical: UniformListScrollHandle::new(),
            horizontal: ScrollHandle::new(),
            table,
        };
        grid.rebuild();
        Ok(grid)
    }

    pub fn with_row_numbers(mut self) -> Self {
        self.numbered = true;
        self.rebuild();
        self
    }

    pub fn columns(&self) -> &[DataColumn] {
        &self.columns
    }
    pub fn visible_columns(&self) -> &[usize] {
        &self.visible_columns
    }
    pub fn visible_rows(&self) -> &[usize] {
        &self.visible_rows
    }
    pub fn sort(&self) -> Option<(usize, SortDirection)> {
        self.sort
    }

    pub(super) fn source_rows(&self) -> &[Vec<SharedString>] {
        &self.rows
    }

    pub(super) fn active_row(&self) -> Option<usize> {
        self.visible_rows.get(self.cursor?.row?).copied()
    }

    pub(super) fn select_source_row(&mut self, source: usize) -> bool {
        let Some(row) = self.visible_rows.iter().position(|&index| index == source) else {
            return false;
        };
        let column = self
            .cursor
            .map_or(usize::from(self.numbered), |cursor| cursor.column);
        self.cursor = Some(GridPosition {
            row: Some(row),
            column,
        });
        self.reveal_row();
        true
    }

    pub(super) fn set_search(&mut self, search: &str) {
        let search = search.trim().to_lowercase();
        if self.search != search {
            self.search = search;
            self.rebuild();
            self.reveal_row();
        }
    }

    /// Returns the source row and source column of the active data cell.
    pub fn active_cell(&self) -> Option<(usize, usize)> {
        let cursor = self.cursor?;
        let column = cursor.column.checked_sub(usize::from(self.numbered))?;
        Some((
            *self.visible_rows.get(cursor.row?)?,
            *self.visible_columns.get(column)?,
        ))
    }

    pub fn replace_rows(&mut self, rows: Vec<Vec<SharedString>>) -> Result<(), TableError> {
        validate_rows(&self.columns, &rows)?;
        self.rows = rows;
        self.cursor = None;
        self.rebuild();
        self.vertical.scroll_to_item_strict(0, ScrollStrategy::Top);
        Ok(())
    }

    pub fn set_filter(&mut self, column: usize, filter: &str) {
        if let Some(current) = self.filters.get_mut(column) {
            let filter = filter.trim().to_lowercase();
            if *current != filter {
                *current = filter;
                self.rebuild();
                self.reveal_row();
            }
        }
    }

    /// Returns false when the column is absent or is the only visible one.
    pub fn set_column_visible(&mut self, column: usize, visible: bool) -> bool {
        if column >= self.columns.len() {
            return false;
        }
        let numbered = usize::from(self.numbered);
        let active = self
            .cursor
            .and_then(|cursor| cursor.column.checked_sub(numbered))
            .and_then(|index| self.visible_columns.get(index))
            .copied();
        match self.visible_columns.binary_search(&column) {
            Ok(index) if !visible && self.visible_columns.len() > 1 => {
                self.visible_columns.remove(index);
            }
            Ok(_) if !visible => return false,
            Err(index) if visible => self.visible_columns.insert(index, column),
            _ => return true,
        }
        if let (Some(active), Some(cursor)) = (active, &mut self.cursor) {
            let index = self
                .visible_columns
                .binary_search(&active)
                .unwrap_or_else(|position| position.min(self.visible_columns.len() - 1));
            cursor.column = index + numbered;
        }
        self.rebuild();
        self.reveal_row();
        true
    }

    pub fn render(
        &self,
        a: &Appearance,
        empty: impl Into<SharedString>,
        window: &Window,
        on_event: impl Fn(DataTableEvent, &mut Window, &mut App) + 'static,
    ) -> Stateful<Div> {
        let focused = self.focus.is_focused(window);
        self.table.render_grid(
            a,
            empty.into(),
            Some(GridNavigation {
                focus: self.focus.clone(),
                scroll: self.horizontal.clone(),
                cursor: Some(self.cursor.unwrap_or(GridPosition {
                    row: (!self.visible_rows.is_empty()).then_some(0),
                    column: usize::from(self.numbered),
                })),
                focused,
                on_gesture: Rc::new(move |gesture, window, cx| {
                    on_event(DataTableEvent(gesture), window, cx)
                }),
            }),
        )
    }

    /// Updates the local view and reveals the newly active cell.
    pub fn handle_event(&mut self, event: DataTableEvent, a: &Appearance) {
        let first = usize::from(self.numbered);
        let last_column = self.visible_columns.len() + first - 1;
        let last_row = self.visible_rows.len().checked_sub(1);
        let initial = GridPosition {
            row: last_row.map(|_| 0),
            column: first,
        };
        let mut cursor = self.cursor.unwrap_or(initial);
        let mut sort = false;
        match event.0 {
            GridGesture::Click(position) => {
                cursor = position;
                sort = position.row.is_none();
            }
            GridGesture::Key(key, control) => match key.as_str() {
                "left" => cursor.column = cursor.column.saturating_sub(1),
                "right" => cursor.column = (cursor.column + 1).min(last_column),
                "up" => cursor.row = cursor.row.and_then(|row| row.checked_sub(1)),
                "down" => {
                    cursor.row =
                        last_row.map(|last| cursor.row.map_or(0, |row| (row + 1).min(last)))
                }
                "home" => {
                    cursor.column = 0;
                    if control {
                        cursor.row = None;
                    }
                }
                "end" => {
                    cursor.column = last_column;
                    if control {
                        cursor.row = last_row;
                    }
                }
                "pageup" | "pagedown" => {
                    let body = self.vertical.0.borrow();
                    let height = body.base_handle.bounds().size.height;
                    let step = ((height / a.spacing().row()).floor() as usize).max(1);
                    cursor.row = last_row.map(|last| {
                        let row = cursor.row.unwrap_or(0);
                        if key.as_str() == "pageup" {
                            row.saturating_sub(step)
                        } else {
                            (row + step).min(last)
                        }
                    });
                }
                "enter" | "space" => sort = cursor.row.is_none(),
                _ => return,
            },
        }
        self.cursor = Some(cursor);
        if sort
            && let Some(column) = cursor
                .column
                .checked_sub(first)
                .and_then(|index| self.visible_columns.get(index))
                .copied()
        {
            self.sort = match self.sort {
                Some((current, SortDirection::Ascending)) if current == column => {
                    Some((column, SortDirection::Descending))
                }
                Some((current, SortDirection::Descending)) if current == column => None,
                _ => Some((column, SortDirection::Ascending)),
            };
            self.rebuild();
        }
        self.reveal(a);
    }

    fn reveal_row(&self) {
        if let Some(row) = self.cursor.and_then(|cursor| cursor.row) {
            self.vertical.scroll_to_item(row, ScrollStrategy::Nearest);
        }
    }

    fn reveal(&self, a: &Appearance) {
        self.reveal_row();
        let Some(cursor) = self.cursor else {
            return;
        };
        let numbered = usize::from(self.numbered);
        let viewport = self.horizontal.bounds().size.width;
        let max = self.horizontal.max_offset().x;
        let width = min_cell_width(a);
        let (left, right) = if let Some(column) = cursor.column.checked_sub(numbered) {
            let left = px(NUMBER_WIDTH) * numbered as f32 + width * column as f32;
            (left, left + width)
        } else {
            (px(0.), px(NUMBER_WIDTH))
        };
        let offset = self.horizontal.offset();
        let target = (-offset.x).clamp((right - viewport).min(left).max(px(0.)), left);
        self.horizontal
            .set_offset(point(-target.min(max), offset.y));
    }

    fn rebuild(&mut self) {
        let active_row = self
            .cursor
            .and_then(|position| position.row)
            .and_then(|row| self.visible_rows.get(row).copied());
        self.visible_rows = self
            .rows
            .iter()
            .enumerate()
            .filter(|(_, row)| {
                (self.search.is_empty()
                    || row
                        .iter()
                        .any(|value| value.to_lowercase().contains(&self.search)))
                    && row.iter().zip(&self.filters).all(|(value, filter)| {
                        filter.is_empty() || value.to_lowercase().contains(filter)
                    })
            })
            .map(|(index, _)| index)
            .collect();
        if let Some((column, direction)) = self.sort {
            let rows = &self.rows;
            let numeric = self.columns[column].numeric;
            self.visible_rows.sort_by(|&left, &right| {
                let lhs = rows[left][column].as_str();
                let rhs = rows[right][column].as_str();
                let order = if numeric {
                    compare_numbers(lhs, rhs)
                } else {
                    lhs.cmp(rhs)
                };
                if direction == SortDirection::Ascending {
                    order
                } else {
                    order.reverse()
                }
            });
        }
        if let Some(cursor) = &mut self.cursor {
            cursor.column = cursor
                .column
                .min(self.visible_columns.len() + usize::from(self.numbered) - 1);
            if cursor.row.is_some() {
                cursor.row = self
                    .visible_rows
                    .iter()
                    .position(|index| Some(*index) == active_row)
                    .or_else(|| (!self.visible_rows.is_empty()).then_some(0));
            }
        }
        let columns = self.visible_columns.iter().map(|&column| {
            let label = &self.columns[column].label;
            match self.sort {
                Some((current, direction)) if current == column => {
                    let indicator = if direction == SortDirection::Ascending {
                        "↑"
                    } else {
                        "↓"
                    };
                    format!("{label} {indicator}").into()
                }
                _ => label.clone(),
            }
        });
        let rows = self
            .visible_rows
            .iter()
            .map(|&row| {
                self.visible_columns
                    .iter()
                    .map(|&column| {
                        let value = self.rows[row][column].clone();
                        TableCell::new(value.clone(), move |a| {
                            a.text(TextRole::Caption)
                                .font_family(a.mono_family())
                                .truncate()
                                .child(value.clone())
                        })
                    })
                    .collect()
            })
            .collect();
        let table = Table::new(self.id.clone(), self.label.clone(), columns, rows)
            .expect("projected rows match the visible columns")
            .track_scroll(&self.vertical);
        self.table = if self.numbered {
            table.with_row_numbers()
        } else {
            table
        };
    }
}

fn validate_rows(columns: &[DataColumn], rows: &[Vec<SharedString>]) -> Result<(), TableError> {
    if columns.is_empty() {
        return Err(TableError::NoColumns);
    }
    for (index, row) in rows.iter().enumerate() {
        if row.len() != columns.len() {
            return Err(TableError::ColumnCount {
                row: index + 1,
                expected: columns.len(),
                actual: row.len(),
            });
        }
    }
    Ok(())
}

fn compare_numbers(lhs: &str, rhs: &str) -> Ordering {
    match (lhs.parse::<f64>(), rhs.parse::<f64>()) {
        (Ok(lhs), Ok(rhs)) => lhs.total_cmp(&rhs),
        (Ok(_), Err(_)) => Ordering::Less,
        (Err(_), Ok(_)) => Ordering::Greater,
        (Err(_), Err(_)) => lhs.cmp(rhs),
    }
}
