use crate::base::Pagination;
use crate::table::{
    GridGesture, GridNavigation, GridPosition, NUMBER_WIDTH, RowHoverListener, TableDividers,
    min_cell_width,
};
use crate::{Appearance, Table, TableCell, TableError, TextRole};
use gpui_kit::{
    App, Div, ElementId, FocusHandle, InteractiveElement, ParentElement, ScrollHandle,
    ScrollStrategy, SharedString, Stateful, Styled, UniformListScrollHandle, Window, div, point,
    px,
};
use std::{cmp::Ordering, rc::Rc};

/// A display column. Its position in the model remains stable while it is hidden.
pub struct DataColumn {
    pub label: SharedString,
    key: SharedString,
    numeric: bool,
    editable: bool,
    sortable: bool,
    filterable: bool,
    sort_field: Option<SharedString>,
    filter_field: Option<SharedString>,
}

impl DataColumn {
    pub fn new(label: impl Into<SharedString>) -> Self {
        let label = label.into();
        Self {
            key: label.clone(),
            sort_field: None,
            filter_field: None,
            editable: false,
            sortable: true,
            filterable: true,
            label,
            numeric: false,
        }
    }

    /// Stable local key used in lists and as the default API field. Defaults to the label.
    pub fn key(mut self, key: impl Into<SharedString>) -> Self {
        self.key = key.into();
        self
    }

    /// Enables edit requests when the view uses handle_event_with_edit.
    pub fn editable(mut self, enabled: bool) -> Self {
        self.editable = enabled;
        self
    }

    /// Enables sorting by clicking or activating the column header.
    pub fn sortable(mut self, enabled: bool) -> Self {
        self.sortable = enabled;
        self
    }

    /// Allows the owning view to apply a filter to this column.
    pub fn filterable(mut self, enabled: bool) -> Self {
        self.filterable = enabled;
        self
    }

    /// Stable field sent for remote sorting. Defaults to the column key.
    pub fn sort_field(mut self, field: impl Into<SharedString>) -> Self {
        self.sort_field = Some(field.into());
        self
    }

    /// Stable field sent for remote filters. Defaults to the column key.
    pub fn filter_field(mut self, field: impl Into<SharedString>) -> Self {
        self.filter_field = Some(field.into());
        self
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

/// Placement for the multi-select bulk action dock.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum TableBulkBarPosition {
    #[default]
    Inline,
    Floating,
}

/// Semantic tone for table and row menu actions.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum TableActionTone {
    #[default]
    Default,
    Danger,
}

/// Portable action item shared between table-level dropdown menus and per-row context menus.
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct TableActionItem {
    pub id: SharedString,
    pub label: SharedString,
    pub section: Option<SharedString>,
    pub shortcut: Option<SharedString>,
    pub tone: TableActionTone,
    pub href: Option<SharedString>,
    pub disabled: bool,
}

impl TableActionItem {
    pub fn new(id: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            section: None,
            shortcut: None,
            tone: TableActionTone::Default,
            href: None,
            disabled: false,
        }
    }

    pub fn section(mut self, section: impl Into<SharedString>) -> Self {
        self.section = Some(section.into());
        self
    }

    pub fn shortcut(mut self, shortcut: impl Into<SharedString>) -> Self {
        self.shortcut = Some(shortcut.into());
        self
    }

    pub fn danger(mut self) -> Self {
        self.tone = TableActionTone::Danger;
        self
    }

    pub fn href(mut self, href: impl Into<SharedString>) -> Self {
        self.href = Some(href.into());
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

/// A keyboard or pointer interaction. Apply it to its originating table.
pub struct DataTableEvent(GridGesture);

/// Complete query the owning view can translate to its API and cache key.
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct DataTableQuery {
    /// One-based requested page.
    pub page: usize,
    pub page_size: usize,
    pub sort: Option<(SharedString, SortDirection)>,
    pub filters: Vec<(SharedString, String)>,
}

/// A requested edit, addressed within the rows supplied by the application.
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct DataTableEdit {
    pub row: usize,
    pub column: usize,
}

/// A virtualized grid with column filtering, sorting, visibility
/// and an active cell. The caller owns data retrieval and filter field placement.
pub struct DataTable {
    id: ElementId,
    label: SharedString,
    columns: Vec<DataColumn>,
    rows: Vec<Vec<SharedString>>,
    filters: Vec<String>,
    facets: Vec<(usize, Vec<String>)>,
    search: String,
    column_order: Vec<usize>,
    visible_columns: Vec<usize>,
    // Event handlers share a projection until the next sort, filter or page change.
    visible_rows: Rc<Vec<usize>>,
    row_hover: Option<RowHoverListener>,
    inspected_row: Option<usize>,
    sort: Option<(usize, SortDirection)>,
    group_by: Option<usize>,
    cursor: Option<GridPosition>,
    selected_row: Option<usize>,
    selected_rows: Vec<usize>,
    expanded_rows: Vec<usize>,
    numbered: bool,
    striped: bool,
    dividers: TableDividers,
    bulk_bar_position: TableBulkBarPosition,
    table_actions: Vec<TableActionItem>,
    row_href: Option<Rc<dyn Fn(usize) -> Option<SharedString>>>,
    page: usize,
    page_size: Option<usize>,
    server_total: Option<usize>,
    total: usize,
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
            facets: Vec::new(),
            search: String::new(),
            column_order: (0..columns.len()).collect(),
            visible_columns: (0..columns.len()).collect(),
            columns,
            rows,
            visible_rows: Rc::default(),
            row_hover: None,
            inspected_row: None,
            sort: None,
            group_by: None,
            cursor: None,
            selected_row: None,
            selected_rows: Vec::new(),
            expanded_rows: Vec::new(),
            numbered: false,
            striped: false,
            dividers: TableDividers::Horizontal,
            bulk_bar_position: TableBulkBarPosition::Inline,
            table_actions: Vec::new(),
            row_href: None,
            page: 1,
            page_size: None,
            server_total: None,
            total: 0,
            focus: cx.focus_handle(),
            vertical: UniformListScrollHandle::new(),
            horizontal: ScrollHandle::new(),
            table,
        };
        grid.rebuild();
        Ok(grid)
    }

    /// Alternate the background of displayed body rows with a subtle tint. Disabled by default.
    pub fn striped(mut self, striped: bool) -> Self {
        self.striped = striped;
        self.table = self.table.striped(striped);
        self
    }

    /// Controls horizontal/vertical divider visibility (`None`, `Horizontal`, `Grid`).
    pub fn dividers(mut self, dividers: TableDividers) -> Self {
        self.dividers = dividers;
        self.table = self.table.dividers(dividers);
        self
    }

    /// Configures inline vs floating bulk action dock placement.
    pub fn bulk_bar_position(mut self, position: TableBulkBarPosition) -> Self {
        self.bulk_bar_position = position;
        self
    }

    /// Returns the configured bulk action bar position.
    pub fn bulk_bar_placement(&self) -> TableBulkBarPosition {
        self.bulk_bar_position
    }

    /// Attaches table-level dropdown menu actions.
    pub fn with_table_actions(mut self, actions: Vec<TableActionItem>) -> Self {
        self.table_actions = actions;
        self
    }

    /// Returns table-level dropdown actions.
    pub fn table_actions(&self) -> &[TableActionItem] {
        &self.table_actions
    }

    /// Attaches a detail-page URL resolver for each source row index.
    pub fn with_row_href(
        mut self,
        resolver: impl Fn(usize) -> Option<SharedString> + 'static,
    ) -> Self {
        self.row_href = Some(Rc::new(resolver));
        self
    }

    /// Resolves the dedicated page URL for `source_row`, when configured.
    pub fn row_href(&self, source_row: usize) -> Option<SharedString> {
        self.row_href.as_ref().and_then(|f| f(source_row))
    }

    /// Groups rows by a source column index.
    pub fn with_group_by(mut self, column: Option<usize>) -> Self {
        self.set_group_by(column);
        self
    }

    /// Updates the active grouping column.
    pub fn set_group_by(&mut self, column: Option<usize>) {
        self.group_by = column.filter(|&col| col < self.columns.len());
        self.rebuild();
    }

    /// Applies multi-value facet filtering on a column (AND across facets, OR within one facet).
    pub fn set_facet_filter(&mut self, column: usize, values: Vec<String>) {
        if column >= self.columns.len() {
            return;
        }
        self.facets.retain(|(col, _)| *col != column);
        if !values.is_empty() {
            self.facets.push((column, values));
        }
        self.page = 1;
        self.refresh_query();
    }

    /// Clears all active faceted filters.
    pub fn clear_facets(&mut self) {
        if !self.facets.is_empty() {
            self.facets.clear();
            self.page = 1;
            self.refresh_query();
        }
    }

    /// Toggles multi-row selection for a source row index.
    pub fn toggle_row_selected(&mut self, source_row: usize) {
        if source_row >= self.rows.len() {
            return;
        }
        if let Some(pos) = self.selected_rows.iter().position(|&r| r == source_row) {
            self.selected_rows.remove(pos);
        } else {
            self.selected_rows.push(source_row);
        }
    }

    /// Returns currently checked source row indices.
    pub fn selected_rows(&self) -> &[usize] {
        &self.selected_rows
    }

    /// Clears all checked rows.
    pub fn clear_selected_rows(&mut self) {
        self.selected_rows.clear();
    }

    /// Toggles inline expansion for a source row index.
    pub fn toggle_row_expanded(&mut self, source_row: usize) {
        if source_row >= self.rows.len() {
            return;
        }
        if let Some(pos) = self.expanded_rows.iter().position(|&r| r == source_row) {
            self.expanded_rows.remove(pos);
        } else {
            self.expanded_rows.push(source_row);
        }
    }

    /// Returns currently expanded source row indices.
    pub fn expanded_rows(&self) -> &[usize] {
        &self.expanded_rows
    }

    /// Allows interactive sorting only on these local column keys.
    pub fn with_sortable_fields(mut self, keys: &[&str]) -> Self {
        for column in &mut self.columns {
            column.sortable = keys.contains(&column.key.as_str());
        }
        if self.sort.is_some_and(|(i, _)| !self.columns[i].sortable) {
            self.sort = None;
            self.page = 1;
            self.refresh_query();
        }
        self
    }

    /// Allows filters only on these local column keys.
    pub fn with_filterable_fields(mut self, keys: &[&str]) -> Self {
        let mut changed = false;
        for (column, filter) in self.columns.iter_mut().zip(&mut self.filters) {
            column.filterable = keys.contains(&column.key.as_str());
            if !column.filterable && !filter.is_empty() {
                filter.clear();
                changed = true;
            }
        }
        if changed {
            self.page = 1;
            self.refresh_query();
        }
        self
    }

    /// Displays the named columns first, then the remaining columns in source order.
    pub fn with_column_order(mut self, keys: &[&str]) -> Self {
        let active = self.active_column();
        let rank = |i: &usize| {
            keys.iter()
                .position(|&key| key == self.columns[*i].key.as_str())
                .map_or((keys.len(), *i), |rank| (rank, *i))
        };
        self.column_order.sort_by_key(rank);
        self.visible_columns.sort_by_key(rank);
        self.restore_active_column(active);
        self.rebuild();
        self
    }

    /// Seeds the sort by local key. Server callers supply the matching first page.
    pub fn with_initial_sort(mut self, key: &str, direction: SortDirection) -> Self {
        if let Some(i) = self
            .columns
            .iter()
            .position(|column| column.key.as_str() == key && column.sortable)
        {
            self.sort = Some((i, direction));
            self.page = 1;
            self.rebuild();
        }
        self
    }

    /// Paginates after local filtering and sorting.
    pub fn with_page_size(mut self, size: usize) -> Self {
        self.page_size = Some(size.max(1));
        self.server_total = None;
        self.page = 1;
        self.rebuild();
        self
    }

    /// Treats the supplied rows as one page of an externally ordered result.
    pub fn with_server_pagination(mut self, size: usize, total: usize) -> Self {
        self.page_size = Some(size.max(1));
        self.server_total = Some(total);
        self.page = 1;
        self.rebuild();
        self
    }

    /// Returns the requested state when pagination is enabled.
    pub fn query(&self) -> Option<DataTableQuery> {
        Some(DataTableQuery {
            page: self.page,
            page_size: self.page_size?,
            sort: self.sort.map(|(i, dir)| {
                let column = &self.columns[i];
                (
                    column.sort_field.as_ref().unwrap_or(&column.key).clone(),
                    dir,
                )
            }),
            filters: self
                .columns
                .iter()
                .zip(&self.filters)
                .filter(|(_, value)| !value.is_empty())
                .map(|(column, value)| {
                    (
                        column.filter_field.as_ref().unwrap_or(&column.key).clone(),
                        value.clone(),
                    )
                })
                .collect(),
        })
    }

    fn page_count(&self) -> usize {
        self.page_size
            .map_or(1, |size| self.total.div_ceil(size).max(1))
    }

    /// Requests a page within the known result count.
    pub fn set_page(&mut self, page: usize) {
        let page = page.clamp(1, self.page_count());
        if page != self.page {
            self.page = page;
            self.cursor = None;
            self.refresh_query();
        }
    }

    fn refresh_query(&mut self) {
        if self.server_total.is_some() {
            self.rows.clear();
            self.selected_row = None;
            self.inspected_row = None;
        }
        self.rebuild();
        self.vertical.scroll_to_item_strict(0, ScrollStrategy::Top);
    }

    /// Applies only responses matching the current query. If the total shrinks past
    /// the requested page, returns false and exposes the corrected page via query().
    pub fn apply_server_page(
        &mut self,
        query: &DataTableQuery,
        rows: Vec<Vec<SharedString>>,
        total: usize,
    ) -> Result<bool, TableError> {
        if self.server_total.is_none() || self.query().as_ref() != Some(query) {
            return Ok(false);
        }
        validate_rows(&self.columns, &rows)?;
        self.server_total = Some(total);
        self.total = total;
        if self.page > self.page_count() {
            self.set_page(self.page_count());
            return Ok(false);
        }
        self.replace_rows(rows)?;
        Ok(true)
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

    /// Report pointer entry and exit by source row, regardless of visual order or page.
    /// This does not activate a row, select it or change the keyboard cursor.
    pub fn on_row_hover(
        mut self,
        listener: impl Fn(usize, bool, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.row_hover = Some(Rc::new(listener));
        self
    }

    /// Mirror a transient reading from another view, separately from persistent selection.
    /// Reapply by stable record identity after replacing the rows.
    pub fn set_inspected_row(&mut self, row: Option<usize>) {
        self.inspected_row = row.filter(|&index| index < self.rows.len());
    }

    /// Highlights a source row, preserving its selection through local sorting and paging.
    /// Applications with stable record IDs can reapply selection after replacing rows.
    pub fn set_selected_row(&mut self, row: Option<usize>) {
        self.selected_row = row.filter(|&index| index < self.rows.len());
        self.table
            .set_selected_row(self.selected_row.and_then(|index| {
                self.visible_rows
                    .iter()
                    .position(|&visible| visible == index)
            }));
    }

    pub fn replace_rows(&mut self, rows: Vec<Vec<SharedString>>) -> Result<(), TableError> {
        validate_rows(&self.columns, &rows)?;
        self.selected_row = None;
        self.inspected_row = None;
        self.rows = rows;
        self.cursor = None;
        self.rebuild();
        self.vertical.scroll_to_item_strict(0, ScrollStrategy::Top);
        Ok(())
    }

    pub fn set_filter(&mut self, column: usize, filter: &str) {
        if !self
            .columns
            .get(column)
            .is_some_and(|column| column.filterable)
        {
            return;
        }
        if let Some(current) = self.filters.get_mut(column) {
            let filter = if self.server_total.is_some() {
                filter.trim().to_owned()
            } else {
                filter.trim().to_lowercase()
            };
            if *current != filter {
                *current = filter;
                self.page = 1;
                self.refresh_query();
                self.reveal_row();
            }
        }
    }

    /// Returns false when the column is absent or is the only visible one.
    pub fn set_column_visible(&mut self, column: usize, visible: bool) -> bool {
        if column >= self.columns.len() {
            return false;
        }
        let active = self.active_column();
        match self
            .visible_columns
            .iter()
            .position(|&visible| visible == column)
        {
            Some(index) if !visible && self.visible_columns.len() > 1 => {
                self.visible_columns.remove(index);
            }
            Some(_) if !visible => return false,
            None if visible => {
                let index = self
                    .column_order
                    .iter()
                    .take_while(|&&i| i != column)
                    .filter(|i| self.visible_columns.contains(i))
                    .count();
                self.visible_columns.insert(index, column);
            }
            _ => return true,
        }
        self.restore_active_column(active);
        self.rebuild();
        self.reveal_row();
        true
    }

    fn active_column(&self) -> Option<usize> {
        let index = self
            .cursor?
            .column
            .checked_sub(usize::from(self.numbered))?;
        self.visible_columns.get(index).copied()
    }

    fn restore_active_column(&mut self, active: Option<usize>) {
        if let (Some(active), Some(cursor)) = (active, &mut self.cursor) {
            let numbered = usize::from(self.numbered);
            let fallback = (cursor.column - numbered).min(self.visible_columns.len() - 1);
            cursor.column = numbered
                + self
                    .visible_columns
                    .iter()
                    .position(|&i| i == active)
                    .unwrap_or(fallback);
        }
    }

    pub fn render(
        &self,
        a: &Appearance,
        empty: impl Into<SharedString>,
        window: &Window,
        on_event: impl Fn(DataTableEvent, &mut Window, &mut App) + 'static,
    ) -> Stateful<Div> {
        let focused = self.focus.is_focused(window);
        let on_event = Rc::new(on_event);
        let grid_event = on_event.clone();
        let grid = self.table.render_grid(
            a,
            empty.into(),
            Some(GridNavigation {
                inspected_row: self
                    .inspected_row
                    .and_then(|source| self.visible_rows.iter().position(|&row| row == source)),
                on_row_hover: self.row_hover.as_ref().map(|listener| {
                    let listener = listener.clone();
                    let rows = self.visible_rows.clone();
                    Rc::new(
                        move |index: usize, over: bool, window: &mut Window, cx: &mut App| {
                            listener(rows[index], over, window, cx);
                        },
                    ) as RowHoverListener
                }),
                focus: self.focus.clone(),
                scroll: self.horizontal.clone(),
                cursor: Some(self.cursor.unwrap_or(GridPosition {
                    row: (!self.visible_rows.is_empty()).then_some(0),
                    column: usize::from(self.numbered),
                })),
                focused,
                on_gesture: Rc::new(move |gesture, window, cx| {
                    grid_event(DataTableEvent(gesture), window, cx)
                }),
            }),
        );
        if self.page_size.is_none() || self.page_count() == 1 {
            return grid;
        }
        let pager = Pagination::new(
            a,
            (self.id.clone(), "pages"),
            format!("{} pages", self.label),
            self.page,
            self.page_count(),
        )
        .on_change(move |page, window, cx| {
            on_event(DataTableEvent(GridGesture::Page(page)), window, cx)
        });
        div()
            .id((self.id.clone(), "paged"))
            .size_full()
            .flex()
            .flex_col()
            .min_h_0()
            .child(grid)
            .child(pager)
    }

    /// Applies navigation and returns an edit request on Enter or double click when
    /// the source column is editable. The owning view supplies the editor and saves changes.
    pub fn handle_event_with_edit(
        &mut self,
        event: DataTableEvent,
        a: &Appearance,
    ) -> Option<DataTableEdit> {
        let edit = match &event.0 {
            GridGesture::Click(_, 2) => true,
            GridGesture::Key(key, _) => key.as_str() == "enter",
            _ => false,
        };
        self.handle_event(event, a);
        let (row, column) = self.active_cell()?;
        (edit && self.columns[column].editable).then_some(DataTableEdit { row, column })
    }

    /// Handles navigation and returns the activated source row for a read-only
    /// table. Paging, sorting and cursor movement alone never activate a row.
    pub fn handle_event_with_activation(
        &mut self,
        event: DataTableEvent,
        a: &Appearance,
    ) -> Option<usize> {
        let activate = match &event.0 {
            GridGesture::Click(position, 1) => position.row.is_some(),
            GridGesture::Key(key, _) => matches!(key.as_str(), "enter" | "space"),
            _ => false,
        };
        self.handle_event(event, a);
        if activate {
            self.active_cell().map(|(row, _)| row)
        } else {
            None
        }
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
            GridGesture::Page(page) => {
                self.set_page(page);
                return;
            }
            GridGesture::Click(position, _) => {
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
                    let step = ((height / crate::table::table_row_height(a)).floor() as usize).max(1);
                    cursor.row = last_row.map(|last| {
                        let row = cursor.row.unwrap_or(0);
                        if key.as_str() == "pageup" {
                            row.saturating_sub(step)
                        } else {
                            (row + step).min(last)
                        }
                    });
                }
                "x" => {
                    if let Some(source) = cursor
                        .row
                        .and_then(|row| self.visible_rows.get(row))
                        .copied()
                    {
                        self.toggle_row_selected(source);
                    }
                    return;
                }
                "e" => {
                    if let Some(source) = cursor
                        .row
                        .and_then(|row| self.visible_rows.get(row))
                        .copied()
                    {
                        self.toggle_row_expanded(source);
                    }
                    return;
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
            && self.columns[column].sortable
        {
            self.sort = match self.sort {
                Some((current, SortDirection::Ascending)) if current == column => {
                    Some((column, SortDirection::Descending))
                }
                Some((current, SortDirection::Descending)) if current == column => None,
                _ => Some((column, SortDirection::Ascending)),
            };
            self.page = 1;
            self.refresh_query();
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
        let mut visible_rows: Vec<usize> = self
            .rows
            .iter()
            .enumerate()
            .filter(|(_, row)| {
                self.server_total.is_some()
                    || (self.search.is_empty()
                        || row
                            .iter()
                            .any(|value| value.to_lowercase().contains(&self.search)))
                        && row.iter().zip(&self.filters).all(|(value, filter)| {
                            filter.is_empty() || value.to_lowercase().contains(filter)
                        })
                        && self.facets.iter().all(|(col, allowed)| {
                            row.get(*col)
                                .is_some_and(|val| allowed.iter().any(|item| item == val.as_str()))
                        })
            })
            .map(|(index, _)| index)
            .collect();
        if self.server_total.is_none()
            && let Some(group_col) = self.group_by
        {
            let rows = &self.rows;
            visible_rows
                .sort_by(|&left, &right| rows[left][group_col].cmp(&rows[right][group_col]));
        }
        if self.server_total.is_none()
            && let Some((column, direction)) = self.sort
        {
            let rows = &self.rows;
            let numeric = self.columns[column].numeric;
            visible_rows.sort_by(|&left, &right| {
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
        self.total = self.server_total.unwrap_or(visible_rows.len());
        self.page = self.page.min(self.page_count());
        let offset = (self.page - 1) * self.page_size.unwrap_or(0);
        if self.server_total.is_none()
            && let Some(size) = self.page_size
        {
            visible_rows = visible_rows.drain(offset..).take(size).collect();
        }
        self.visible_rows = Rc::new(visible_rows);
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
                            a.text(TextRole::Body)
                                .truncate()
                                .child(value.clone())
                        })
                    })
                    .collect()
            })
            .collect();
        let table = Table::new(self.id.clone(), self.label.clone(), columns, rows)
            .expect("projected rows match the visible columns")
            .striped(self.striped)
            .dividers(self.dividers)
            .with_page_range(offset, self.total)
            .track_scroll(&self.vertical);
        self.table = if self.numbered {
            table.with_row_numbers()
        } else {
            table
        };
        self.set_selected_row(self.selected_row);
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
