use super::{Appearance, TextRole, TypeRole as _};
use gpui_kit::prelude::FluentBuilder as _;
use gpui_kit::{
    AnyElement, App, Div, ElementId, FocusHandle, FontWeight, InteractiveElement, IntoElement,
    ParentElement, Role, ScrollHandle, SharedString, Stateful, StatefulInteractiveElement, Styled,
    TestSupportExt, UniformListScrollHandle, Window, div, px, uniform_list,
};
use std::{error::Error, fmt, rc::Rc};

type CellContent = Box<dyn Fn(&Appearance) -> AnyElement>;

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub(crate) struct GridPosition {
    pub row: Option<usize>,
    pub column: usize,
}

pub(crate) enum GridGesture {
    Click(GridPosition, usize),
    Page(usize),
    Key(SharedString, bool),
}

pub(crate) type GridListener = Rc<dyn Fn(GridGesture, &mut Window, &mut App)>;

pub(crate) type RowHoverListener = Rc<dyn Fn(usize, bool, &mut Window, &mut App)>;

pub(crate) struct GridNavigation {
    pub inspected_row: Option<usize>,
    pub on_row_hover: Option<RowHoverListener>,
    pub focus: FocusHandle,
    pub scroll: ScrollHandle,
    pub cursor: Option<GridPosition>,
    pub focused: bool,
    pub on_gesture: GridListener,
}

pub(crate) const NUMBER_WIDTH: f32 = 56.;

pub(crate) fn min_cell_width(appearance: &Appearance) -> gpui_kit::Pixels {
    px(100.) + appearance.spatial().inset_md() * 2.
}

/// Accessible name and view factory for a data cell.
pub struct TableCell {
    label: SharedString,
    content: CellContent,
}

impl TableCell {
    /// The factory may be called again when GPUI measures a row or redraws it.
    /// Keep interaction state in the owning view or in a GPUI entity.
    pub fn new<E: IntoElement>(
        label: impl Into<SharedString>,
        render: impl Fn(&Appearance) -> E + 'static,
    ) -> Self {
        Self {
            label: label.into(),
            content: Box::new(move |appearance| render(appearance).into_any_element()),
        }
    }
}

/// Invalid table input. Row numbers in errors are one-based.
#[derive(Debug, PartialEq, Eq)]
pub enum TableError {
    NoColumns,
    ColumnCount {
        row: usize,
        expected: usize,
        actual: usize,
    },
}

impl fmt::Display for TableError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::NoColumns => f.write_str("a data table requires at least one column"),
            Self::ColumnCount {
                row,
                expected,
                actual,
            } => write!(f, "table row {row} has {actual} cells, expected {expected}"),
        }
    }
}

impl Error for TableError {}

/// A scrollable data table with a fixed header and virtualized rows.
///
/// Keep a table and its rows in the view when its data is stable. Use a colocated
/// [UniformListScrollHandle] when the caller needs to control vertical scrolling.
/// Row and column divider treatment mirroring Web `TableDividers`.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum TableDividers {
    /// Negative-space rows with no visible horizontal or vertical hairlines.
    None,
    /// Clean horizontal row hairlines with no vertical column dividers.
    #[default]
    Horizontal,
    /// Full horizontal and vertical cell gridlines for dense SQL/spreadsheet views.
    Grid,
}

pub struct Table {
    id: ElementId,
    label: SharedString,
    columns: Vec<SharedString>,
    rows: Rc<[Vec<TableCell>]>,
    numbered: bool,
    striped: bool,
    dividers: TableDividers,
    selected_row: Option<usize>,
    offset: usize,
    total: usize,
    scroll: Option<UniformListScrollHandle>,
}

impl Table {
    /// Validate the shape once, before constructing a table for rendering.
    pub fn new(
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        columns: impl IntoIterator<Item = impl Into<SharedString>>,
        rows: Vec<Vec<TableCell>>,
    ) -> Result<Self, TableError> {
        let columns: Vec<_> = columns.into_iter().map(Into::into).collect();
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
        Ok(Self {
            id: id.into(),
            label: label.into(),
            columns,
            selected_row: None,
            offset: 0,
            total: rows.len(),
            rows: rows.into(),
            numbered: false,
            striped: false,
            dividers: TableDividers::Horizontal,
            scroll: None,
        })
    }

    /// Alternate the background of displayed body rows with a subtle tint. Disabled by default.
    pub fn striped(mut self, striped: bool) -> Self {
        self.striped = striped;
        self
    }

    /// Controls horizontal/vertical divider visibility (`None`, `Horizontal`, `Grid`).
    pub fn dividers(mut self, dividers: TableDividers) -> Self {
        self.dividers = dividers;
        self
    }

    pub(crate) fn set_selected_row(&mut self, selected: Option<usize>) {
        self.selected_row = selected;
    }

    pub(crate) fn with_page_range(mut self, offset: usize, total: usize) -> Self {
        self.offset = offset;
        self.total = total;
        self
    }

    /// Adds the leading row-number column. Its values count the displayed rows.
    pub fn with_row_numbers(mut self) -> Self {
        self.numbered = true;
        self
    }

    /// Sets the handle used to track vertical scrolling between frames.
    pub fn track_scroll(mut self, handle: &UniformListScrollHandle) -> Self {
        self.scroll = Some(handle.clone());
        self
    }

    /// Render in a height-constrained parent, using the density of this region.
    pub fn render(
        &self,
        appearance: &Appearance,
        empty_message: impl Into<SharedString>,
    ) -> Stateful<Div> {
        self.render_grid(appearance, empty_message.into(), None)
    }

    pub(crate) fn render_grid(
        &self,
        appearance: &Appearance,
        empty_message: SharedString,
        navigation: Option<GridNavigation>,
    ) -> Stateful<Div> {
        let palette = appearance.palette();
        let spacing = appearance.spatial();
        let row_height = table_row_height(appearance);
        let min_cell_width = min_cell_width(appearance);
        let numbered = self.numbered;
        let number_width = px(NUMBER_WIDTH);
        let column_count = self.columns.len() + usize::from(numbered);
        let border = palette.border.gpui();
        let navigation = navigation.map(Rc::new);
        let grid = navigation.clone();
        let focus_color = appearance.workspace_colors().focus.gpui();
        let cell = move |index: usize,
                         row: Option<usize>,
                         role: Role,
                         label: SharedString,
                         content: AnyElement| {
            let position = GridPosition { row, column: index };
            div()
                .id(("cell", index))
                .test_support()
                .role(role)
                .aria_column_index(index)
                .aria_label(label)
                .flex()
                .when(numbered && index == 0, |cell| {
                    cell.w(number_width).flex_none()
                })
                .when(!numbered || index != 0, |cell| {
                    cell.flex_1().min_w(min_cell_width)
                })
                .when(index + 1 < column_count, |cell| {
                    cell.border_r_1().border_color(border)
                })
                .h_full()
                .items_center()
                .px(spacing.inset_md())
                .overflow_hidden()
                .child(
                    div()
                        .id("cell-content")
                        .test_support()
                        .min_w_0()
                        .max_w_full()
                        .child(content),
                )
                .when_some(grid.clone(), |cell, grid| {
                    let active = grid.cursor == Some(position);
                    cell.when(active, |cell| cell.aria_active_descendant())
                        .when(active && grid.focused, |cell| {
                            cell.bg(focus_color.opacity(0.15))
                                .border_color(focus_color)
                                .border_b_2()
                        })
                        .cursor_pointer()
                        .on_click(move |event, window, cx| {
                            grid.focus.focus(window, cx);
                            (grid.on_gesture)(
                                GridGesture::Click(position, event.click_count()),
                                window,
                                cx,
                            );
                        })
                })
        };
        let row = move |id: ElementId, index| {
            div()
                .id(id)
                .test_support()
                .role(Role::Row)
                .aria_row_index(index)
                .flex()
                .flex_none()
                .w_full()
                .h(row_height)
                .items_center()
        };
        let header = row("column-headings".into(), 0)
            .border_b_1()
            .border_color(border)
            .bg(palette.sunken.gpui())
            .text_color(palette.ink.gpui())
            .font_family(appearance.sans_family())
            .type_role(appearance, TextRole::Caption)
            .font_weight(FontWeight::MEDIUM)
            .children(
                numbered
                    .then(|| SharedString::from("#"))
                    .into_iter()
                    .chain(self.columns.iter().cloned())
                    .enumerate()
                    .map(|(index, name)| {
                        let text = div().truncate().child(name.clone()).into_any_element();
                        cell(index, None, Role::ColumnHeader, name, text)
                    }),
            );
        let minimum_width = min_cell_width * self.columns.len() as f32
            + if numbered { number_width } else { px(0.) };
        let canvas = palette.canvas.gpui();
        let stripe = appearance
            .system
            .tokens
            .measure_colors(appearance.scheme())
            .muted_surface
            .gpui()
            .opacity(0.22);
        let striped = self.striped;
        let dividers = self.dividers;
        let offset = self.offset;
        let hover = palette.hover.gpui();
        let selection = palette.selected.gpui();
        let selected_row = self.selected_row;
        let inspected = navigation.as_ref().and_then(|nav| nav.inspected_row);
        let row_hover = navigation.as_ref().and_then(|nav| nav.on_row_hover.clone());
        let muted = palette.muted.gpui();
        let row_count = self.rows.len();
        let rows = self.rows.clone();
        let row_appearance = appearance.with_control_size(crate::ControlSize::Sm);
        let body = uniform_list("table-rows", row_count, move |range, _, _| {
            range
                .map(|index| {
                    let number_cell = numbered.then(|| {
                        let number = SharedString::from((offset + index + 1).to_string());
                        let content = row_appearance
                            .text(TextRole::Caption)
                            .font_family(row_appearance.mono_family())
                            .child(number.clone())
                            .into_any_element();
                        cell(0, Some(index), Role::Cell, number, content)
                    });
                    let data_cells = rows[index].iter().enumerate().map(|(column, data)| {
                        cell(
                            column + usize::from(numbered),
                            Some(index),
                            Role::Cell,
                            data.label.clone(),
                            (data.content)(&row_appearance),
                        )
                    });
                    row(("result", index).into(), offset + index + 1)
                        .bg(if striped && (offset + index) % 2 == 1 {
                            stripe
                        } else {
                            canvas
                        })
                        .when(dividers != TableDividers::None, |r| {
                            r.border_b_1().border_color(border)
                        })
                        .when(selected_row == Some(index), |row| {
                            row.bg(selection).aria_selected(true)
                        })
                        .when(selected_row != Some(index), |row| {
                            row.when(inspected == Some(index), |row| row.bg(hover))
                                .hover(|style| style.bg(hover))
                        })
                        .when_some(row_hover.clone(), |row, listener| {
                            row.on_hover(move |over, window, cx| listener(index, *over, window, cx))
                        })
                        .children(number_cell.into_iter().chain(data_cells))
                })
                .collect()
        })
        .flex_1()
        .min_h_0()
        .w_full()
        .when_some(self.scroll.as_ref(), |list, handle| {
            list.track_scroll(handle)
        });
        let content = div()
            .flex()
            .flex_col()
            .min_w(minimum_width)
            .h_full()
            .min_h_0()
            .w_full()
            .child(header)
            .child(body)
            .when(row_count == 0, |view| {
                view.child(
                    div()
                        .px(spacing.inset_md())
                        .py(spacing.layout_gap_sm())
                        .text_color(muted)
                        .child(empty_message),
                )
            });
        div()
            .id(self.id.clone())
            .role(if navigation.is_some() {
                Role::Grid
            } else {
                Role::Table
            })
            .aria_label(self.label.clone())
            .aria_row_count(self.total + 1)
            .aria_column_count(column_count)
            .flex_1()
            .min_h_0()
            .min_w_0()
            .overflow_x_scroll()
            .rounded(appearance.radius())
            .border_1()
            .border_color(border)
            .child(content)
            .when_some(navigation, |table, nav| {
                table
                    .track_focus(&nav.focus.clone().tab_index(0).tab_stop(true))
                    .track_scroll(&nav.scroll)
                    .focus_visible(|style| style.border_color(focus_color))
                    .on_key_down(move |event, window, cx| {
                        let key = event.keystroke.key.as_str();
                        if matches!(
                            key,
                            "left"
                                | "right"
                                | "up"
                                | "down"
                                | "home"
                                | "end"
                                | "enter"
                                | "space"
                                | "pageup"
                                | "pagedown"
                        ) {
                            cx.stop_propagation();
                            (nav.on_gesture)(
                                GridGesture::Key(
                                    key.to_owned().into(),
                                    event.keystroke.modifiers.control,
                                ),
                                window,
                                cx,
                            );
                        }
                    })
            })
    }
}

/// One row height per Density stop, the same one the web table uses.
pub fn table_row_height(a: &Appearance) -> gpui_kit::Pixels {
    a.spatial().table_row()
}
