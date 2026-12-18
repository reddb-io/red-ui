use reddb_design_system_gpui::{
    app::{Toolbar, ToolbarItem},
    base::{Appearance, ButtonStyle, Checkbox, CheckboxState, ControlGroup, Field, Scheme},
    data::{
        BarCategory, BarChart, ChartSize, DashboardFilters, DataColumn, DataTable, KpiCard,
        MetricStrip,
    },
    gpui::{
        AppContext as _, Context, Entity, InteractiveElement as _, IntoElement, ParentElement as _,
        Render, SharedString, StatefulInteractiveElement as _, Styled as _, TestSupportExt as _,
        Window, WindowBounds, WindowOptions,
        component::input::{InputEvent, InputState},
        div, open_window, px, size,
    },
};
#[path = "worktree_table/model.rs"]
mod model;
use model::{Inventory, Query, Results, reading};
use reddb_design_system_gpui::data::Sparkline;

fn table_rows(results: &Results) -> Vec<Vec<SharedString>> {
    results
        .rows
        .iter()
        .map(|row| row.iter().cloned().map(Into::into).collect())
        .collect()
}

struct Worktrees {
    appearance: Appearance,
    project: Entity<InputState>,
    actions: Toolbar,
    inventory: Inventory,
    filters: DashboardFilters<Query>,
    results: Results,
    table: DataTable,
}
impl Worktrees {
    fn new(appearance: Appearance, window: &mut Window, cx: &mut Context<Self>) -> Self {
        let project = cx.new(|cx| InputState::new(window, cx));
        cx.subscribe(
            &project,
            |view, input, event: &InputEvent, cx| match event {
                InputEvent::Change => {
                    let mut query = view.filters.draft().clone();
                    query.search(input.read(cx).value().as_ref());
                    view.filters.edit(query);
                }
                InputEvent::PressEnter { .. } => view.apply(cx),
                _ => {}
            },
        )
        .detach();
        let inventory: Inventory =
            serde_json::from_str(include_str!("fixtures/worktrees.json")).unwrap();
        let filters = DashboardFilters::new(Query::default());
        let results = inventory.results(filters.applied());
        let columns = ["Project", "Branch", "Scan date", "Storage", "Revision"]
            .into_iter()
            .enumerate()
            .map(|(i, name)| DataColumn::new(name).sortable(i < 3))
            .collect();
        let table = DataTable::new("worktrees", "Worktrees", columns, table_rows(&results), cx)
            .unwrap()
            .striped(true)
            .with_page_size(3);
        Self {
            appearance,
            project,
            actions: Toolbar::new("actions", "Filter actions"),
            inventory,
            filters,
            results,
            table,
        }
    }
    fn refresh(&mut self, cx: &mut Context<Self>) {
        self.results = self.inventory.results(self.filters.applied());
        self.table.set_page(1);
        self.table.replace_rows(table_rows(&self.results)).unwrap();
        cx.notify();
    }
    fn apply(&mut self, cx: &mut Context<Self>) {
        let mut query = self.filters.draft().clone();
        query.search(self.project.read(cx).value().as_ref());
        self.filters.edit(query);
        self.filters.apply();
        self.refresh(cx);
    }
    fn inspect(&mut self, project: &str, window: &mut Window, cx: &mut Context<Self>) {
        self.filters.refine(|query| query.focus(project));
        self.project.update(cx, |input, cx| {
            input.set_value(project.to_owned(), window, cx)
        });
        self.refresh(cx);
    }
}
impl Render for Worktrees {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        let apply = a
            .button("apply", "Apply filters", ButtonStyle::Primary, None)
            .on_click(cx.listener(|v, _, _, cx| v.apply(cx)));
        let clear = a
            .button("clear", "Clear filters", ButtonStyle::Outline, None)
            .on_click(cx.listener(|v, _, w, cx| {
                v.project.update(cx, |input, cx| input.set_value("", w, cx));
                v.filters.clear();
                v.refresh(cx);
            }));
        let period = Checkbox::new(
            a,
            "recent",
            format!("Last 7 days (through {})", self.inventory.as_of),
            if self.filters.draft().recent {
                CheckboxState::Checked
            } else {
                CheckboxState::Unchecked
            },
        )
        .on_change(cx.listener(|v, state, _, cx| {
            let mut query = v.filters.draft().clone();
            query.recent = *state == CheckboxState::Checked;
            v.filters.edit(query);
            cx.notify();
        }));
        let controls = ControlGroup::new(a, "filters", "Worktree filters")
            .child(
                div()
                    .flex_basis(a.spatial().control_height_md() * 7.)
                    .max_w_full()
                    .child(Field::new(a, "project", "Project").text_input(&self.project, cx)),
            )
            .child(period)
            .child(self.actions.render(
                a,
                vec![ToolbarItem::new(0, apply), ToolbarItem::new(1, clear)],
                cx,
            ));
        let mut measured = KpiCard::new(
            a,
            "measured",
            "Measured storage",
            reading(self.results.storage.total),
        );
        if self.results.trend.len() > 1 {
            measured = measured.sparkline(Sparkline::new(
                a,
                "storage-trend",
                "Measured storage trend",
                self.results.trend.iter().copied(),
            ));
        }
        if let Some(name) = self.results.largest() {
            let project = name.to_owned();
            measured = measured.action(
                a.button(
                    "inspect-largest",
                    format!("Inspect {name}"),
                    ButtonStyle::Outline,
                    None,
                )
                .on_click(cx.listener(move |v, _, w, cx| v.inspect(&project, w, cx))),
            );
        }
        let mut pending = KpiCard::new(
            a,
            "pending",
            "Awaiting measurement",
            self.results.storage.missing.to_string(),
        );
        if let Some(name) = self.results.waiting() {
            let project = name.to_owned();
            pending = pending.action(
                a.button(
                    "inspect-pending",
                    format!("Inspect {name}"),
                    ButtonStyle::Outline,
                    None,
                )
                .on_click(cx.listener(move |v, _, w, cx| v.inspect(&project, w, cx))),
            );
        }
        let metrics = MetricStrip::new(a, "metrics", "Worktree storage")
            .child(measured)
            .child(pending);
        let can_focus = self.results.storage.groups().len() > 1;
        let can_reset = !self.filters.applied().project.is_empty();
        let mut choices = ControlGroup::new(a, "project-choices", "Filter storage by project");
        if can_reset {
            choices = choices.child(
                a.button("all-projects", "All projects", ButtonStyle::Outline, None)
                    .on_click(cx.listener(|v, _, w, cx| v.inspect("", w, cx))),
            );
        }
        if can_focus {
            for (index, group) in self.results.storage.groups().iter().enumerate() {
                let project = group.key.clone();
                choices = choices.child(
                    a.button(
                        ("show-project", index),
                        format!("Show {project}"),
                        ButtonStyle::Outline,
                        None,
                    )
                    .on_click(cx.listener(move |v, _, w, cx| v.inspect(&project, w, cx))),
                );
            }
        }
        let owner = cx.weak_entity();
        let table = self
            .table
            .render(a, "No matching worktrees", window, move |event, w, cx| {
                let _ = owner.update(cx, |v, cx| {
                    let activated = v.table.handle_event_with_activation(event, &v.appearance);
                    if v.results.storage.groups().len() > 1
                        && let Some(row) = activated
                    {
                        let project = v.results.rows[row][0].clone();
                        v.inspect(&project, w, cx);
                    } else {
                        cx.notify();
                    }
                });
            });
        a.canvas()
            .id("worktree-dashboard")
            .size_full()
            .overflow_y_scroll()
            .flex()
            .flex_col()
            .gap(a.spatial().layout_gap_sm())
            .p(a.control_inset())
            .child(div().flex_none().child(controls))
            .child(div().flex_none().child(metrics))
            .children((!self.results.storage.groups().is_empty()).then(|| {
                div().flex_none().child(
                    BarChart::new(
                        a,
                        "storage-chart",
                        "Storage by project (MiB)",
                        self.results.storage.groups().iter().map(|group| {
                            BarCategory::new(
                                group.key.clone(),
                                group.total.map(|v| v as f64 / 100.),
                            )
                        }),
                    )
                    .size(ChartSize::Small),
                )
            }))
            .children((can_focus || can_reset).then(|| div().flex_none().child(choices)))
            .child(
                div()
                    .min_w_0()
                    .min_h(a.spatial().control_height_md() * 6.)
                    .flex_1()
                    .child(table),
            )
            .test_support()
    }
}
fn main() {
    reddb_design_system_gpui::run(Scheme::Dark, |cx, a| {
        open_window(
            WindowOptions {
                window_bounds: Some(WindowBounds::centered(None, size(px(880.), px(680.)), cx)),
                ..Default::default()
            },
            cx,
            |w, cx| cx.new(|cx| Worktrees::new(a, w, cx)),
        )
        .unwrap();
    });
}
#[cfg(test)]
mod tests {
    use super::*;
    use reddb_design_system_gpui::{
        Density,
        gpui::{self, HeadlessAppContext, test::TestWindowExt as _},
    };
    use std::sync::Arc;

    #[test]
    fn activating_a_paged_row_keeps_the_draft_and_resets_pagination() {
        let mut app = HeadlessAppContext::with_asset_source(
            gpui::platform::current_platform(true).text_system(),
            Arc::new(reddb_design_system_gpui::Assets),
        );
        let (handle, view) = app.update(|cx| {
            let a = Appearance::initialize(cx, Scheme::Light).region(Some(Density::Compact));
            open_window(
                WindowOptions {
                    show: false,
                    focus: false,
                    window_bounds: Some(WindowBounds::centered(
                        None,
                        size(px(960.), px(1150.)),
                        cx,
                    )),
                    ..Default::default()
                },
                cx,
                |w, cx| cx.new(|cx| Worktrees::new(a, w, cx)),
            )
            .unwrap()
        });
        app.update_window(handle, |_, w, cx| {
            w.render_frame(cx);
            let pages: gpui::ElementId = (gpui::ElementId::from("worktrees"), "pages").into();
            w.click((pages, "next"), cx);
            w.render_frame(cx);
            assert_eq!(view.read(cx).table.visible_rows(), &[3]);
            assert_eq!(
                w.find("measured").label(),
                Some("Measured storage, 12,857.67 MiB")
            );
            assert_eq!(
                w.within(("result", 0usize)).find(("cell", 3usize)).label(),
                Some("0 MiB")
            );
            w.click("recent", cx);
            w.render_frame(cx);
            w.within(("result", 0usize)).click(("cell", 0usize), cx);
            w.render_frame(cx);
            let v = view.read(cx);
            assert!(v.filters.draft().recent);
            assert!(!v.filters.applied().recent);
            assert_eq!(v.filters.applied().project, "Design System");
            assert_eq!(v.table.visible_rows(), &[0, 1]);
            assert_eq!(
                w.find("measured").label(),
                Some("Measured storage, 512 MiB")
            );
            w.click("all-projects", cx);
            w.render_frame(cx);
            assert_eq!(view.read(cx).table.visible_rows(), &[0, 1, 2]);
            assert_eq!(
                w.find("measured").label(),
                Some("Measured storage, 12,857.67 MiB")
            );
            w.click((gpui::ElementId::from("project"), "label"), cx);
            w.input("red", cx);
            assert_eq!(view.read(cx).project.read(cx).value().as_ref(), "red");
        })
        .unwrap();
        app.run_until_parked();
        app.update_window(handle, |_, w, cx| {
            w.render_frame(cx);
            assert_eq!(view.read(cx).filters.draft().project, "red");
            assert_eq!(view.read(cx).results.rows.len(), 4);
            w.press("enter", cx);
        })
        .unwrap();
        app.run_until_parked();
        app.update_window(handle, |_, w, cx| {
            w.render_frame(cx);
            let v = view.read(cx);
            assert!(v.filters.applied().recent);
            assert_eq!(v.filters.applied().project, "red");
            assert_eq!(v.results.rows[0][0], "Red Dev");
            assert_eq!(v.table.visible_rows(), &[0]);
            assert_eq!(w.find("measured").label(), Some("Measured storage, —"));
            assert_eq!(w.find("pending").label(), Some("Awaiting measurement, 1"));
            assert_eq!(
                w.within("storage-chart").find(("category", 0usize)).label(),
                Some("Red Dev, No sample")
            );
            w.click("clear", cx);
            w.render_frame(cx);
            assert_eq!(view.read(cx).table.visible_rows(), &[0, 1, 2]);
            assert!(!view.read(cx).filters.draft().recent);
            assert_eq!(view.read(cx).project.read(cx).value().as_ref(), "");
        })
        .unwrap();
    }

    #[test]
    fn staged_filters_update_the_whole_dashboard() {
        let mut app = HeadlessAppContext::with_asset_source(
            gpui::platform::current_platform(true).text_system(),
            Arc::new(reddb_design_system_gpui::Assets),
        );
        for width in [300., 880.] {
            let (handle, view) = app.update(|cx| {
                let a = Appearance::initialize(cx, Scheme::Dark);
                open_window(
                    WindowOptions {
                        show: false,
                        focus: false,
                        window_bounds: Some(WindowBounds::centered(
                            None,
                            size(px(width), px(900.)),
                            cx,
                        )),
                        ..Default::default()
                    },
                    cx,
                    |w, cx| cx.new(|cx| Worktrees::new(a, w, cx)),
                )
                .unwrap()
            });
            for density in Density::ALL {
                app.update_window(handle, |_, w, cx| {
                    view.update(cx, |v, cx| {
                        v.appearance = v.appearance.region(Some(density));
                        cx.notify();
                    });
                    w.render_frame(cx);
                    w.click("recent", cx);
                    w.render_frame(cx);
                    assert_eq!(
                        w.find("measured").label(),
                        Some("Measured storage, 12,857.67 MiB")
                    );
                    w.click("inspect-largest", cx);
                    w.render_frame(cx);
                    assert!(view.read(cx).filters.draft().recent);
                    assert!(!view.read(cx).filters.applied().recent);
                    assert_eq!(view.read(cx).results.storage.total, Some(1234567));
                    w.click("all-projects", cx);
                    w.render_frame(cx);
                    assert_eq!(view.read(cx).results.rows.len(), 4);
                    w.click("apply", cx);
                    w.render_frame(cx);
                    assert_eq!(
                        w.find("measured").label(),
                        Some("Measured storage, 512 MiB")
                    );
                    assert_eq!(view.read(cx).table.visible_rows().len(), 3);
                    assert_eq!(
                        w.within("storage-chart").find(("category", 0usize)).label(),
                        Some("Design System, 512")
                    );
                    assert_eq!(view.read(cx).results.largest(), Some("Design System"));
                    w.click(("show-project", 0usize), cx);
                    w.render_frame(cx);
                    assert_eq!(view.read(cx).results.rows.len(), 2);
                    assert_eq!(view.read(cx).results.trend, [512., 0.]);
                    assert!(w.try_find("inspect-pending").is_none());
                    w.click("all-projects", cx);
                    w.render_frame(cx);
                    assert_eq!(view.read(cx).results.rows.len(), 3);
                    w.click("inspect-pending", cx);
                    w.render_frame(cx);
                    assert_eq!(w.find("measured").label(), Some("Measured storage, —"));
                    assert_eq!(w.find("pending").label(), Some("Awaiting measurement, 1"));
                    assert_eq!(
                        w.within("storage-chart").find(("category", 0usize)).label(),
                        Some("Red Dev, No sample")
                    );
                    assert_eq!(view.read(cx).table.visible_rows().len(), 1);
                    view.read(cx)
                        .project
                        .clone()
                        .update(cx, |input, cx| input.set_value("absent", w, cx));
                    w.render_frame(cx);
                    w.click((gpui::ElementId::from("project"), "label"), cx);
                    w.press("enter", cx);
                })
                .unwrap();
                app.run_until_parked();
                app.update_window(handle, |_, w, cx| {
                    w.render_frame(cx);
                    assert!(view.read(cx).table.visible_rows().is_empty());
                    assert!(w.try_find("storage-chart").is_none());
                    w.click("clear", cx);
                    w.render_frame(cx);
                    assert_eq!(view.read(cx).results.rows.len(), 4);
                    assert_eq!(
                        w.find("measured").label(),
                        Some("Measured storage, 12,857.67 MiB")
                    );
                    assert!(!view.read(cx).filters.draft().recent);
                    // At narrow widths the wrapping controls can put the grid below the fold.
                    let scroll = |dy| gpui::ScrollDelta::Pixels(gpui::point(px(0.), px(dy)));
                    w.scroll("worktree-dashboard", scroll(-900.), cx);
                    w.render_frame(cx);
                    w.within("column-headings").click(("cell", 0usize), cx);
                    w.render_frame(cx);
                    assert_eq!(view.read(cx).results.storage.total, Some(1285767));
                    w.press("down", cx);
                    w.press("enter", cx);
                    w.render_frame(cx);
                    assert_eq!(view.read(cx).filters.applied().project, "Design System");
                    assert_eq!(view.read(cx).results.rows.len(), 2);
                    w.click("all-projects", cx);
                    w.render_frame(cx);
                    w.scroll("worktree-dashboard", scroll(-900.), cx);
                    w.render_frame(cx);
                    w.within("column-headings").click(("cell", 0usize), cx);
                    w.render_frame(cx);
                    assert_eq!(view.read(cx).table.visible_rows()[0], 0);
                    w.within("column-headings").click(("cell", 0usize), cx);
                    w.render_frame(cx);
                    w.scroll("worktree-dashboard", scroll(900.), cx);
                    w.render_frame(cx);
                })
                .unwrap();
            }
        }
    }
}
