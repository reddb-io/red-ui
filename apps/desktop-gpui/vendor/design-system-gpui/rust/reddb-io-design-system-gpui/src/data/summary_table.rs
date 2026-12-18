//! Column priority projection over a persistent DataTable.
use super::{DataTable, DataTableEvent};
use crate::Appearance;
use gpui_kit::{App, Div, Pixels, SharedString, Stateful, Styled as _, Window, px};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum SummaryPriority {
    Always,
    Medium,
    Wide,
}

impl SummaryPriority {
    pub fn visible(self, width: Pixels) -> bool {
        match self {
            Self::Always => true,
            Self::Medium => width >= px(576.),
            Self::Wide => width >= px(896.),
        }
    }
}

/// Keep the existing grid, selection, keyboard cursor and source IDs as the pane changes width.
pub struct SummaryTable {
    pub grid: DataTable,
    priorities: Vec<SummaryPriority>,
}

impl SummaryTable {
    pub fn new(grid: DataTable, mut priorities: Vec<SummaryPriority>) -> Self {
        priorities.resize(grid.columns().len(), SummaryPriority::Always);
        if !priorities.contains(&SummaryPriority::Always) && !priorities.is_empty() {
            priorities[0] = SummaryPriority::Always;
        }
        Self { grid, priorities }
    }
    pub fn resize(&mut self, width: Pixels) {
        for (index, priority) in self.priorities.iter().enumerate() {
            self.grid.set_column_visible(index, priority.visible(width));
        }
    }
    pub fn render(
        &self,
        a: &Appearance,
        empty: impl Into<SharedString>,
        window: &Window,
        event: impl Fn(DataTableEvent, &mut Window, &mut App) + 'static,
    ) -> Stateful<Div> {
        let height =
            crate::table::table_row_height(a) * (1 + self.grid.visible_rows().len().max(1)) as f32;
        self.grid.render(a, empty, window, event).h(height + px(2.))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn summary_column_tiers() {
        assert!(SummaryPriority::Always.visible(px(320.)));
        assert!(!SummaryPriority::Medium.visible(px(390.)));
        assert!(SummaryPriority::Medium.visible(px(576.)));
        assert!(!SummaryPriority::Wide.visible(px(895.)));
        assert!(SummaryPriority::Wide.visible(px(896.)));
    }
}
