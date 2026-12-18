//! Linked time series, regional filter, KPI strip and sortable readings.
use reddb_design_system_gpui::{
    Appearance, Density, Scheme,
    base::Tone,
    data::{
        ChartSize, ChartSlice, DataColumn, DataTable, DataTableEvent, DonutChart, KpiCard,
        MetricStrip, SeriesRole, TimeSeries, TimeSeriesDataset, TimeSeriesPoint, VizPinnedPoint,
        VizSyncAction, VizSyncGroup, VizSyncState, VizSyncStore, summarize_dashboard,
    },
    gpui::{
        AppContext as _, Context, Entity, InteractiveElement as _, IntoElement, ParentElement as _,
        Render, SharedString, StatefulInteractiveElement as _, Styled as _, Window, WindowBounds,
        WindowOptions, div, open_window, px, size,
    },
};
use serde::Deserialize;

#[derive(Deserialize)]
struct Reading {
    ms: i64,
    region: String,
    requests: u32,
    errors: u32,
}

#[derive(Deserialize)]
struct TrafficData {
    rows: Vec<Reading>,
    #[cfg(test)]
    cases: Vec<tests::Scenario>,
}

#[derive(Clone, Copy, Debug, PartialEq)]
struct Sample {
    ms: i64,
    requests: u32,
    errors: u32,
}

struct Report {
    samples: Vec<Sample>,
    requests: Option<u32>,
    errors: Option<u32>,
    by_region: Vec<ChartSlice>,
}

impl TrafficData {
    fn load() -> Self {
        serde_json::from_str(include_str!("fixtures/linked-series.json")).unwrap()
    }

    // The legend sees all regions in the time window so users can switch regions.
    // The table, totals and both plots use the same per-instant projection.
    fn report(&self, state: &VizSyncState) -> Report {
        let window = self
            .rows
            .iter()
            .filter(|row| state.includes_time(row.ms as f64));
        let regions = summarize_dashboard(
            window
                .clone()
                .map(|r| (r.region.as_str(), Some(r.requests))),
        );
        let visible = window.filter(|r| {
            state
                .selected_category
                .as_ref()
                .is_none_or(|key| key == &r.region)
        });
        let requests = summarize_dashboard(visible.clone().map(|r| (r.ms, Some(r.requests))));
        let errors = summarize_dashboard(visible.map(|r| (r.ms, Some(r.errors))));
        let samples = requests
            .groups()
            .iter()
            .map(|group| Sample {
                ms: group.key,
                requests: group.total.unwrap(),
                errors: errors.group(&group.key).unwrap().total.unwrap(),
            })
            .collect();
        let by_region = regions
            .groups()
            .iter()
            .map(|group| ChartSlice {
                label: group.key.to_owned().into(),
                value: f64::from(group.total.unwrap()),
                tone: if group.key == "East" {
                    Tone::Info
                } else {
                    Tone::Success
                },
            })
            .collect();
        Report {
            samples,
            requests: requests.total,
            errors: errors.total,
            by_region,
        }
    }
}

impl Report {
    fn rate(&self) -> Option<String> {
        let requests = self.requests.filter(|&total| total > 0)?;
        Some(format!(
            "{:.1}%",
            100. * f64::from(self.errors?) / f64::from(requests)
        ))
    }

    fn rows(&self) -> Vec<Vec<SharedString>> {
        self.samples
            .iter()
            .map(|s| {
                vec![
                    s.ms.to_string().into(),
                    s.requests.to_string().into(),
                    s.errors.to_string().into(),
                ]
            })
            .collect()
    }

    fn row_at(&self, x: f64) -> Option<usize> {
        self.samples.iter().position(|s| s.ms as f64 == x)
    }
}

struct Traffic {
    appearance: Appearance,
    data: TrafficData,
    store: Entity<VizSyncStore>,
    report: Report,
    table: DataTable,
    category: Option<String>,
    range: Option<(f64, f64)>,
}

impl Traffic {
    fn new(appearance: Appearance, cx: &mut Context<Self>) -> Self {
        let store = cx.new(|_| VizSyncStore::default());
        let data = TrafficData::load();
        let report = data.report(store.read(cx).snapshot());
        let columns = ["Time (ms)", "Requests", "Errors"]
            .into_iter()
            .map(|name| DataColumn::new(name).numeric())
            .collect();
        let owner = cx.weak_entity();
        let table = DataTable::new(
            "readings",
            "Samples in the visible interval",
            columns,
            report.rows(),
            cx,
        )
        .unwrap()
        .on_row_hover(move |index, over, _, cx| {
            let _ = owner.update(cx, |v, cx| v.inspect(index, over, cx));
        });
        cx.observe(&store, |_, _, cx| cx.notify()).detach();
        Self {
            appearance,
            data,
            store,
            report,
            table,
            category: None,
            range: None,
        }
    }

    fn inspect(&self, index: usize, over: bool, cx: &mut Context<Self>) {
        let x = self
            .report
            .samples
            .get(index)
            .filter(|_| over)
            .map(|row| row.ms as f64);
        self.store.update(cx, |s, cx| {
            s.dispatch(VizSyncAction::Hover(("sample", index).into(), x), cx)
        });
    }

    fn table_event(&mut self, event: DataTableEvent, cx: &mut Context<Self>) {
        let previous = self.table.active_cell();
        let activated = self
            .table
            .handle_event_with_activation(event, &self.appearance);
        if let Some((index, _)) = self.table.active_cell() {
            self.inspect(index, true, cx);
        } else if let Some((index, _)) = previous {
            self.inspect(index, false, cx);
        }
        if let Some(index) = activated {
            let sample = self.report.samples[index];
            let x = sample.ms as f64;
            self.store.update(cx, |s, cx| {
                let pinned = s.snapshot().pinned_point.as_ref().is_some_and(|p| p.x == x);
                let pin = (!pinned).then(|| VizPinnedPoint {
                    x,
                    y: f64::from(sample.requests),
                    series_id: Some("Requests".to_owned()),
                    label: format!("T+{} ms", sample.ms),
                });
                s.dispatch(VizSyncAction::Pin(pin), cx);
            });
        }
        cx.notify();
    }

    fn apply(&mut self, state: &VizSyncState) {
        // Replacing rows for a cursor move would reset keyboard navigation and scroll.
        if self.category != state.selected_category || self.range != state.brush_range {
            self.category.clone_from(&state.selected_category);
            self.range = state.brush_range;
            self.report = self.data.report(state);
            self.table.replace_rows(self.report.rows()).unwrap();
        }
        self.table
            .set_inspected_row(state.hover_x.and_then(|x| self.report.row_at(x)));
        self.table.set_selected_row(
            state
                .pinned_point
                .as_ref()
                .and_then(|pin| self.report.row_at(pin.x)),
        );
    }
}

impl Render for Traffic {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let state = self.store.read(cx).snapshot();
        self.apply(state);
        let a = &self.appearance;
        let store = self.store.clone();
        let regions = DonutChart::new(a, self.report.by_region.clone())
            .title("Requests by region")
            .linked(
                "regions",
                state,
                |s| s.label.clone(),
                move |name, _, cx| {
                    let category = name.map(|value| value.to_string());
                    store.update(cx, |s, cx| {
                        s.dispatch(VizSyncAction::Category(category), cx)
                    });
                },
            );
        let count = |v: Option<u32>| v.map_or_else(|| "—".to_owned(), |n| n.to_string());
        let totals = MetricStrip::new(a, "totals", "Visible traffic")
            .child(KpiCard::new(
                a,
                "volume",
                "Requests",
                count(self.report.requests),
            ))
            .child(KpiCard::new(
                a,
                "failures",
                "Errors",
                count(self.report.errors),
            ))
            .child(KpiCard::new(
                a,
                "rate",
                "Error rate",
                self.report.rate().unwrap_or_else(|| "—".to_owned()),
            ));
        let series = |id: &'static str, label: &'static str, role, value: fn(&Sample) -> u32| {
            let points = self
                .report
                .samples
                .iter()
                .map(|s| TimeSeriesPoint::new(s.ms, f64::from(value(s))));
            TimeSeries::new(
                a,
                id,
                label,
                [TimeSeriesDataset::new(label, points).series(role)],
            )
            .linked(&self.store)
            .format_time(|t| format!("T+{t} ms").into())
            .size(ChartSize::Small)
        };
        let requests = series("requests", "Requests", SeriesRole::One, |v| v.requests);
        let errors = series("errors", "Errors", SeriesRole::Two, |v| v.errors);
        let owner = cx.weak_entity();
        let table = self.table.render(
            a,
            "No samples in this interval",
            window,
            move |event, _, cx| {
                let _ = owner.update(cx, |v, cx| v.table_event(event, cx));
            },
        );
        a.canvas()
            .id("traffic")
            .size_full()
            .overflow_y_scroll()
            .p(a.spatial().layout_gap_sm())
            .child(
                VizSyncGroup::new(a, "traffic-sync")
                    .label("Regional traffic")
                    .linked(&self.store)
                    .child(regions)
                    .child(totals)
                    .child(requests)
                    .child(errors)
                    .child(
                        div()
                            .flex()
                            .flex_col()
                            .h(a.spatial().control_height_md() * 7.)
                            .child(table),
                    ),
            )
    }
}

fn main() {
    reddb_design_system_gpui::run(Scheme::Light, |cx, a| {
        open_window(
            WindowOptions {
                window_bounds: Some(WindowBounds::centered(None, size(px(920.), px(780.)), cx)),
                ..Default::default()
            },
            cx,
            |_, cx| cx.new(|cx| Traffic::new(a.region(Some(Density::Compact)), cx)),
        )
        .unwrap();
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use reddb_design_system_gpui::gpui::{self, HeadlessAppContext, point, test::TestWindowExt};
    use std::sync::Arc;

    #[derive(Deserialize)]
    pub(super) struct Scenario {
        name: String,
        region: Option<String>,
        range: Option<(f64, f64)>,
        times: Vec<i64>,
        requests: Option<u32>,
        errors: Option<u32>,
        percent: Option<String>,
    }

    #[test]
    fn matches_web_rows_totals_and_error_rates() {
        let data = TrafficData::load();
        for case in &data.cases {
            let mut state = VizSyncState::default();
            state.set_category(case.region.as_deref());
            state.set_brush_range(case.range);
            assert!(!state.includes_time(f64::NAN));
            let report = data.report(&state);
            let times: Vec<_> = report.samples.iter().map(|row| row.ms).collect();
            assert_eq!(times, case.times, "{}", case.name);
            assert_eq!(report.requests, case.requests, "{}", case.name);
            assert_eq!(report.errors, case.errors, "{}", case.name);
            assert_eq!(report.rate(), case.percent, "{}", case.name);
        }
    }

    fn with_panel(
        page_size: Option<usize>,
        run: impl FnOnce(Entity<Traffic>, &mut Window, &mut gpui::App),
    ) {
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
                        size(px(1050.), px(1320.)),
                        cx,
                    )),
                    ..Default::default()
                },
                cx,
                |_, cx| {
                    cx.new(|cx| {
                        let mut panel = Traffic::new(a, cx);
                        if let Some(size) = page_size {
                            panel.table = panel.table.with_page_size(size);
                        }
                        panel
                    })
                },
            )
            .unwrap()
        });
        app.update_window(handle, |_, w, cx| run(view, w, cx))
            .unwrap();
    }

    #[test]
    fn shares_hover_zoom_category_and_pin_without_leaking_between_groups() {
        with_panel(None, |view, w, cx| {
            let store = view.read(cx).store.clone();
            let other = cx.new(|_| VizSyncStore::default());
            let control = |key: &'static str| (gpui::ElementId::from("traffic-sync"), key);
            let read = |w: &mut Window, label: &'static str| {
                w.within(label)
                    .find("time-samples")
                    .value()
                    .unwrap()
                    .to_owned()
            };
            w.render_frame(cx);
            assert_eq!(w.find("volume").label(), Some("Requests, 240"));
            assert_eq!(w.find("failures").label(), Some("Errors, 14"));
            assert_eq!(w.find("rate").label(), Some("Error rate, 5.8%"));
            assert!(w.try_find(control("sync-bar")).is_none());
            w.within("requests").hover("time-samples", cx);
            w.render_frame(cx);
            assert_eq!(store.read(cx).snapshot().hover_x, Some(200.));
            assert_eq!(read(w, "errors"), "T+200 ms, Errors: 3");
            w.within("regions").click(("slice-legend", 0usize), cx);
            w.render_frame(cx);
            assert_eq!(
                store.read(cx).snapshot().selected_category.as_deref(),
                Some("East")
            );
            assert_eq!(read(w, "requests"), "T+400 ms, Requests: 50");
            assert_eq!(read(w, "errors"), "T+400 ms, Errors: 4");
            assert_eq!(w.find("volume").label(), Some("Requests, 150"));
            assert_eq!(w.find("failures").label(), Some("Errors, 10"));

            let rect = w.within("requests").find("time-samples").bounds();
            let at = |x| point(rect.left() + rect.size.width * x, rect.center().y);
            w.drag(at(0.85), at(0.15), cx);
            w.render_frame(cx);
            let state = store.read(cx).snapshot();
            let (start, end) = state.brush_range.expect("backwards drag zooms");
            assert!(0. < start && start < 100. && 300. < end && end < 400.);
            assert!(state.pinned_point.is_none());
            assert_eq!(w.find("volume").label(), Some("Requests, 90"));
            assert_eq!(w.find("failures").label(), Some("Errors, 6"));
            assert_eq!(w.find("rate").label(), Some("Error rate, 6.7%"));
            assert_eq!(view.read(cx).table.visible_rows(), &[0, 1, 2]);
            w.press("home", cx);
            w.render_frame(cx);
            assert_eq!(read(w, "errors"), "T+100 ms, Errors: 2");
            w.press("enter", cx);
            w.render_frame(cx);
            assert_eq!(read(w, "errors"), "T+100 ms, Errors: 2, Pinned A");
            w.press("right", cx);
            w.render_frame(cx);
            assert_eq!(
                read(w, "requests"),
                "T+200 ms, Requests: 40, vs A: +10 (+33.3%)"
            );
            assert_eq!(read(w, "errors"), "T+200 ms, Errors: 3, vs A: +1 (+50.0%)");
            w.press("left", cx);
            w.press("space", cx);
            w.render_frame(cx);
            assert!(store.read(cx).snapshot().pinned_point.is_none());
            w.press("end", cx);
            w.render_frame(cx);
            assert_eq!(read(w, "errors"), "T+300 ms, Errors: 1");
            w.within("errors").click("time-samples", cx);
            w.render_frame(cx);
            assert_eq!(read(w, "requests"), "T+200 ms, Requests: 40, Pinned A");
            let pin = store.read(cx).snapshot().pinned_point.as_ref().unwrap();
            assert_eq!((pin.x, pin.y), (200., 3.));
            assert_eq!(w.find(("result", 1usize)).selected(), Some(true));
            store.update(cx, |s, cx| {
                s.dispatch(VizSyncAction::Brush(Some((250., 350.))), cx)
            });
            w.render_frame(cx);
            assert_ne!(w.find(("result", 0usize)).selected(), Some(true));
            assert_eq!(read(w, "errors"), "T+300 ms, Errors: 1");
            assert_eq!(
                store.read(cx).snapshot().pinned_point.as_ref().unwrap().x,
                200.
            );
            store.update(cx, |s, cx| {
                s.dispatch(VizSyncAction::Hover("requests".into(), None), cx)
            });
            assert_eq!(store.read(cx).snapshot().hover_x, Some(200.));
            w.click(control("clear-zoom"), cx);
            w.render_frame(cx);
            assert!(store.read(cx).snapshot().brush_range.is_none());
            assert!(store.read(cx).snapshot().selected_category.is_some());
            assert_eq!(w.find(("result", 2usize)).selected(), Some(true));
            assert_eq!(w.find("volume").label(), Some("Requests, 150"));
            w.click(control("clear-category"), cx);
            w.render_frame(cx);
            assert!(store.read(cx).snapshot().selected_category.is_none());
            assert!(store.read(cx).snapshot().pinned_point.is_some());
            w.click(control("unpin"), cx);
            w.render_frame(cx);
            assert!(store.read(cx).snapshot().pinned_point.is_none());
            assert!(w.try_find(control("sync-bar")).is_none());

            store.update(cx, |s, cx| {
                s.dispatch(VizSyncAction::Brush(Some((120., 140.))), cx)
            });
            w.render_frame(cx);
            assert!(w.within("requests").try_find("time-samples").is_none());
            assert!(w.within("errors").try_find("time-samples").is_none());
            assert!(view.read(cx).table.visible_rows().is_empty());
            assert_eq!(w.find("volume").label(), Some("Requests, —"));
            assert_eq!(w.find("rate").label(), Some("Error rate, —"));
            assert_eq!(other.read(cx).snapshot(), &Default::default());
            w.click(control("reset"), cx);
            w.render_frame(cx);
            assert_eq!(store.read(cx).snapshot(), &Default::default());
            assert_eq!(read(w, "requests"), "T+400 ms, Requests: 70");
            assert_eq!(read(w, "errors"), "T+400 ms, Errors: 6");
            assert_eq!(view.read(cx).table.visible_rows().len(), 5);
            assert_eq!(w.find("volume").label(), Some("Requests, 240"));
        });
    }

    #[test]
    fn sorted_rows_drive_both_plots_and_preserve_selection_during_inspection() {
        with_panel(None, |view, w, cx| {
            let store = view.read(cx).store.clone();
            store.update(cx, |s, cx| {
                s.dispatch(VizSyncAction::Category(Some("East".into())), cx);
                s.dispatch(VizSyncAction::Brush(Some((100., 300.))), cx);
            });
            w.render_frame(cx);
            w.within("column-headings").click(("cell", 1usize), cx);
            w.render_frame(cx);
            assert_eq!(view.read(cx).table.visible_rows(), &[2, 0, 1]);
            let first = ("result", 0usize);
            assert_eq!(w.within(first).find(("cell", 0usize)).label(), Some("300"));
            w.hover(first, cx);
            w.render_frame(cx);
            assert_eq!(store.read(cx).snapshot().hover_x, Some(300.));
            assert_eq!(
                w.within("requests").find("time-samples").value(),
                Some("T+300 ms, Requests: 20")
            );
            assert_eq!(
                w.within("errors").find("time-samples").value(),
                Some("T+300 ms, Errors: 1")
            );
            assert!(store.read(cx).snapshot().pinned_point.is_none());
            w.within(first).click(("cell", 1usize), cx);
            w.render_frame(cx);
            assert_eq!(
                store.read(cx).snapshot().pinned_point.as_ref().unwrap().x,
                300.
            );
            assert_eq!(w.find(first).selected(), Some(true));
            w.press("down", cx);
            w.render_frame(cx);
            assert_eq!(store.read(cx).snapshot().hover_x, Some(100.));
            assert_eq!(
                w.within("errors").find("time-samples").value(),
                Some("T+100 ms, Errors: 2, vs A: +1 (+100.0%)")
            );
            assert_eq!(w.find(first).selected(), Some(true));
            w.press("space", cx);
            w.render_frame(cx);
            assert_eq!(w.find(("result", 1usize)).selected(), Some(true));
            assert_eq!(
                store.read(cx).snapshot().pinned_point.as_ref().unwrap().x,
                100.
            );
            w.press("enter", cx);
            w.render_frame(cx);
            assert!(store.read(cx).snapshot().pinned_point.is_none());
            w.press("up", cx);
            w.press("up", cx);
            w.render_frame(cx);
            assert!(view.read(cx).table.active_cell().is_none());
            assert!(
                store.read(cx).snapshot().hover_x.is_none(),
                "header has no timestamp"
            );
            assert_eq!(w.find("volume").label(), Some("Requests, 90"));
            assert_eq!(w.find("failures").label(), Some("Errors, 6"));
            assert_eq!(view.read(cx).table.visible_rows(), &[2, 0, 1]);
        });
    }

    #[test]
    fn paging_changes_only_the_rows_and_uses_source_indices() {
        with_panel(Some(2), |view, w, cx| {
            let store = view.read(cx).store.clone();
            w.render_frame(cx);
            let pages: gpui::ElementId = (gpui::ElementId::from("readings"), "pages").into();
            w.click((pages, "next"), cx);
            w.render_frame(cx);
            assert_eq!(view.read(cx).table.visible_rows(), &[2, 3]);
            w.hover(("result", 0usize), cx);
            w.render_frame(cx);
            assert_eq!(store.read(cx).snapshot().hover_x, Some(200.));
            w.within(("result", 1usize)).click(("cell", 0usize), cx);
            w.render_frame(cx);
            assert_eq!(
                store.read(cx).snapshot().pinned_point.as_ref().unwrap().x,
                300.
            );
            assert_eq!(w.find(("result", 1usize)).selected(), Some(true));
            assert_eq!(w.find("volume").label(), Some("Requests, 240"));
            assert_eq!(w.find("rate").label(), Some("Error rate, 5.8%"));
        });
    }

    #[test]
    fn kpis_keep_their_baseline_and_measured_zero_across_appearances() {
        with_panel(None, |view, w, cx| {
            view.read(cx).store.clone().update(cx, |s, cx| {
                s.dispatch(VizSyncAction::Category(Some("West".into())), cx);
                s.dispatch(VizSyncAction::Brush(Some((100.5, 300.))), cx);
            });
            for scheme in [Scheme::Light, Scheme::Dark] {
                for density in Density::ALL {
                    view.update(cx, |v, cx| {
                        v.appearance.set_scheme(scheme, cx);
                        v.appearance = v.appearance.region(Some(density));
                        cx.notify();
                    });
                    w.render_frame(cx);
                    assert_eq!(w.find("volume").label(), Some("Requests, 20"));
                    assert_eq!(w.find("failures").label(), Some("Errors, 0"));
                    assert_eq!(w.find("rate").label(), Some("Error rate, 0.0%"));
                    assert_eq!(view.read(cx).table.visible_rows(), &[0, 1]);
                    let top = w.within("volume").find("kpi-value").bounds().top();
                    for id in ["failures", "rate"] {
                        assert_eq!(w.within(id).find("kpi-value").bounds().top(), top);
                    }
                }
            }
        });
    }
}
