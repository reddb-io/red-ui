use reddb_design_system_gpui::{
    Appearance, Density, Scheme, SeriesRole, TextRole,
    base::{ButtonStyle, ControlGroup, Field, SearchSelect, SelectOption},
    data::{
        BarCategory, BarChart, ChartSize, DashboardFilters, DashboardPeriod, DashboardPeriodFilter,
        DataColumn, DataTable, KpiCard, MetricStrip, PERIOD_PRESETS, TimeSeries, TimeSeriesDataset,
        TimeSeriesPoint, dashboard_leader, summarize_dashboard,
    },
    gpui::{
        AppContext as _, Context, Entity, InteractiveElement as _, IntoElement, ParentElement as _,
        Render, SharedString, StatefulInteractiveElement as _, Styled as _, TestSupportExt as _,
        Window, WindowBounds, WindowOptions, div, open_window, px, size,
    },
};
use serde::Deserialize;

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct Report {
    as_of: String,
    presets: Vec<String>,
    parks: Vec<String>,
    days: Vec<Day>,
    databases: Vec<Database>,
}
#[derive(Deserialize)]
struct Database {
    name: String,
    park: String,
    status: String,
}
#[derive(Deserialize)]
struct Day {
    date: String,
    parks: Vec<ParkActivity>,
}
#[derive(Deserialize)]
struct ParkActivity {
    park: String,
    created: u32,
    retired: u32,
}

#[derive(Clone, Default)]
struct Query {
    period: Option<DashboardPeriod>,
    parks: Vec<SharedString>,
    day: Option<jiff::civil::Date>,
}

impl Query {
    fn visible_period(&self) -> Option<DashboardPeriod> {
        self.day
            .map(|day| DashboardPeriod::Custom {
                start: day,
                end: day,
            })
            .or(self.period)
    }
    fn can_choose_park(&self, report: &Report) -> bool {
        if self.parks.is_empty() {
            report.parks.len() > 1
        } else {
            self.parks.len() > 1
        }
    }
}

impl Report {
    fn databases<'a>(&'a self, parks: &'a [SharedString]) -> impl Iterator<Item = &'a Database> {
        self.databases
            .iter()
            .filter(move |db| parks.is_empty() || parks.iter().any(|name| name.as_str() == db.park))
    }
    fn rows(&self, parks: &[SharedString]) -> Vec<Vec<SharedString>> {
        self.databases(parks)
            .map(|db| {
                vec![
                    db.name.clone().into(),
                    db.park.clone().into(),
                    db.status.clone().into(),
                ]
            })
            .collect()
    }
    fn daily_rows(&self, query: &Query) -> Vec<Vec<SharedString>> {
        self.days(query)
            .iter()
            .map(|day| {
                let (created, retired) = day.counts(&query.parks);
                vec![
                    day.date.clone().into(),
                    created.to_string().into(),
                    retired.to_string().into(),
                ]
            })
            .collect()
    }

    fn activity_by_park<'a>(&'a self, query: &Query) -> Vec<(&'a str, u32)> {
        let totals = summarize_dashboard(
            self.days(query)
                .into_iter()
                .flat_map(|day| day.samples(&query.parks))
                .map(|p| (p.park.as_str(), Some(p.created))),
        );
        self.parks
            .iter()
            .filter_map(|park| Some((park.as_str(), totals.group(park.as_str())?.total?)))
            .collect()
    }

    fn largest(&self, query: &Query) -> Option<&str> {
        if !query.can_choose_park(self) {
            return None;
        }
        let counts = summarize_dashboard(
            self.databases(&query.parks)
                .map(|db| (db.park.as_str(), Some(1usize))),
        );
        dashboard_leader(&self.parks, |park| {
            counts.group(park.as_str()).map(|g| g.count)
        })
        .map(String::as_str)
    }

    fn peak(&self, query: &Query) -> Option<&str> {
        dashboard_leader(&self.days(query), |day| {
            let created = day.counts(&query.parks).0;
            (created > 0).then_some(created)
        })
        .map(|day| day.date.as_str())
    }

    fn clock(&self) -> jiff::Timestamp {
        self.as_of
            .parse::<jiff::civil::Date>()
            .unwrap()
            .tomorrow()
            .unwrap()
            .in_tz("UTC")
            .unwrap()
            .timestamp()
    }
    fn days(&self, query: &Query) -> Vec<&Day> {
        self.period_days(query)
            .iter()
            .filter(|day| day.samples(&query.parks).next().is_some())
            .collect()
    }

    fn period_days(&self, query: &Query) -> &[Day] {
        let Some(period) = query.visible_period() else {
            return &self.days;
        };
        let (from, to) = period.resolve(self.clock(), "UTC").unwrap();
        let offset = |bound| {
            self.days.partition_point(|day| {
                day.date
                    .parse::<jiff::civil::Date>()
                    .unwrap()
                    .in_tz("UTC")
                    .unwrap()
                    .timestamp()
                    < bound
            })
        };
        &self.days[offset(from)..offset(to)]
    }
}
impl Day {
    fn samples<'a>(&'a self, parks: &'a [SharedString]) -> impl Iterator<Item = &'a ParkActivity> {
        self.parks
            .iter()
            .filter(move |p| parks.is_empty() || parks.iter().any(|name| name.as_str() == p.park))
    }

    fn counts(&self, parks: &[SharedString]) -> (u32, u32) {
        self.samples(parks)
            .fold((0, 0), |(created, retired), sample| {
                (created + sample.created, retired + sample.retired)
            })
    }
}

struct Dashboard {
    appearance: Appearance,
    filters: DashboardFilters<Query>,
    report: Report,
    table: DataTable,
    daily: DataTable,
    period: Entity<DashboardPeriodFilter>,
    park: SearchSelect,
    _subscriptions: [gpui_kit::Subscription; 2],
}

impl Dashboard {
    fn new(appearance: Appearance, window: &mut Window, cx: &mut Context<Self>) -> Self {
        let report: Report =
            serde_json::from_str(include_str!("fixtures/admin-operations.json")).unwrap();
        let columns = ["Database", "Park", "Status"]
            .into_iter()
            .map(|label| DataColumn::new(label).sortable(true))
            .collect();
        let table = DataTable::new(
            "inventory",
            "Database inventory",
            columns,
            report.rows(&[]),
            cx,
        )
        .unwrap()
        .striped(true);
        let daily = DataTable::new(
            "daily",
            "Daily activity",
            vec![
                DataColumn::new("Day (UTC)").sortable(true),
                DataColumn::new("Created").sortable(true).numeric(),
                DataColumn::new("Retired").sortable(true).numeric(),
            ],
            report.daily_rows(&Query::default()),
            cx,
        )
        .unwrap()
        .striped(true);
        let period = cx.new(|cx| {
            DashboardPeriodFilter::new(
                &appearance,
                "period",
                "Period",
                PERIOD_PRESETS
                    .iter()
                    .filter(|(_, id, _)| report.presets.iter().any(|option| option == id))
                    .map(|(preset, _, label)| (*preset, (*label).into()))
                    .collect(),
                Some(report.as_of.parse().unwrap()),
                window,
                cx,
            )
            .report_clock(Some(report.clock()), "UTC")
        });
        let park = SearchSelect::new(
            &appearance,
            report
                .parks
                .iter()
                .map(|name| SelectOption::new(name.clone(), name.clone())),
            window,
            cx,
        );
        let subscriptions = [
            cx.subscribe_in(&period, window, |view, _, period, _, cx| {
                view.filters.refine(|q| {
                    q.period = *period;
                    q.day = None;
                });
                view.refresh_activity(cx);
            }),
            park.on_change(window, cx, |view, parks, _, cx| {
                view.change_parks(parks, cx)
            }),
        ];
        Self {
            appearance,
            filters: DashboardFilters::new(Query::default()),
            report,
            table,
            daily,
            period,
            park,
            _subscriptions: subscriptions,
        }
    }
    fn refresh_activity(&mut self, cx: &mut Context<Self>) {
        self.daily
            .replace_rows(self.report.daily_rows(self.filters.applied()))
            .unwrap();
        cx.notify();
    }
    fn change_parks(&mut self, parks: &[SharedString], cx: &mut Context<Self>) {
        self.filters.refine(|q| q.parks = parks.to_vec());
        self.table.replace_rows(self.report.rows(parks)).unwrap();
        self.refresh_activity(cx);
    }
    fn inspect_park(&mut self, park: SharedString, window: &mut Window, cx: &mut Context<Self>) {
        let values = [park];
        self.park.set_values(&values, window, cx);
        self.change_parks(&values, cx);
    }
    fn inspect_day(
        &mut self,
        day: Option<jiff::civil::Date>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        self.filters.refine(|q| q.day = day);
        let value = self.filters.applied().visible_period();
        self.period
            .update(cx, |picker, cx| picker.set_value(value, window, cx));
        self.refresh_activity(cx);
    }
}
impl Render for Dashboard {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        let mut controls =
            ControlGroup::new(a, "filters", "Dashboard filters")
                .child(
                    div()
                        .flex_basis(a.spatial().control_height_md() * 6.)
                        .max_w_full()
                        .child(self.period.clone()),
                )
                .child(
                    div().flex_basis(a.spatial().control_height_md() * 6.).max_w_full().child(
                        self.park
                            .in_field(Field::new(a, "park", "Parks"), "All parks", window, cx),
                    ),
                );
        let query = self.filters.applied();
        if query.day.is_some() {
            controls = controls.child(
                a.button(
                    "restore-period",
                    "Restore period",
                    ButtonStyle::Outline,
                    None,
                )
                .on_click(cx.listener(|v, _, w, cx| v.inspect_day(None, w, cx))),
            );
        }
        let park = match query.parks.as_slice() {
            [] => "All parks".to_owned(),
            [name] => format!("{name} park"),
            names => names
                .iter()
                .map(SharedString::as_str)
                .collect::<Vec<_>>()
                .join(", "),
        };
        let days = self.report.days(query);
        let history_scope = match (days.first(), days.last()) {
            (Some(first), Some(last)) if first.date == last.date => {
                format!("{park} · {} UTC", first.date)
            }
            (Some(first), Some(last)) => format!("{park} · {} – {} UTC", first.date, last.date),
            _ => format!("{park} · No recorded days in this period"),
        };
        let snapshot_scope = format!("{park} · snapshot on {}", self.report.as_of);
        let mut created = Vec::new();
        let mut retired = Vec::new();
        let mut total = 0;
        let mut retired_total = 0;
        for day in &days {
            let timestamp = format!("{}T00:00:00Z", day.date)
                .parse::<jiff::Timestamp>()
                .unwrap()
                .as_millisecond();
            let (c, r) = day.counts(&query.parks);
            total += c;
            retired_total += r;
            created.push(TimeSeriesPoint::new(timestamp, f64::from(c)));
            retired.push(TimeSeriesPoint::new(timestamp, f64::from(r)));
        }
        let mut created_metric = KpiCard::new(
            a,
            "created",
            "Databases created",
            if days.is_empty() {
                "—".to_owned()
            } else {
                total.to_string()
            },
        )
        .description(history_scope.clone());
        if let Some(date) = self.report.peak(query) {
            let day = date.parse().unwrap();
            created_metric = created_metric.action(
                a.button(
                    "peak",
                    format!("Peak day · {date}"),
                    ButtonStyle::Outline,
                    None,
                )
                .on_click(cx.listener(move |v, _, w, cx| v.inspect_day(Some(day), w, cx))),
            );
        }
        let mut current = KpiCard::new(
            a,
            "current",
            "Current databases",
            self.report.databases(&query.parks).count().to_string(),
        )
        .description(snapshot_scope.clone());
        if let Some(name) = self.report.largest(query) {
            let park: SharedString = name.to_owned().into();
            current = current.action(
                a.button(
                    "inspect-park",
                    format!("Inspect {name}"),
                    ButtonStyle::Outline,
                    None,
                )
                .on_click(cx.listener(move |v, _, w, cx| v.inspect_park(park.clone(), w, cx))),
            );
        }
        let metrics = MetricStrip::new(a, "metrics", "Operational indicators")
            .child(created_metric)
            .child(
                KpiCard::new(
                    a,
                    "retired",
                    "Databases retired",
                    if days.is_empty() {
                        "—".to_owned()
                    } else {
                        retired_total.to_string()
                    },
                )
                .description(history_scope.clone()),
            )
            .child(current)
            .child(
                KpiCard::new(
                    a,
                    "parks",
                    "Registered parks",
                    self.report.parks.len().to_string(),
                )
                .description("Fleet-wide · independent of filters"),
            );
        let mut chart = TimeSeries::new(
            a,
            "activity",
            "Daily creations and retirements",
            [
                TimeSeriesDataset::new("Created", created).series(SeriesRole::One),
                TimeSeriesDataset::new("Retired", retired).series(SeriesRole::Two),
            ],
        )
        .size(ChartSize::Small)
        .interactive(true)
        .format_time(|ms| {
            jiff::Timestamp::from_millisecond(ms)
                .unwrap()
                .strftime("%b %d")
                .to_string()
                .into()
        });
        if days.len() > 1 {
            let owner = cx.weak_entity();
            chart = chart.on_select(move |stamp, w, cx| {
                let _ = owner.update(cx, |v, cx| {
                    let day = jiff::Timestamp::from_millisecond(stamp)
                        .unwrap()
                        .in_tz("UTC")
                        .unwrap()
                        .date();
                    v.inspect_day(Some(day), w, cx);
                });
            });
        }
        let groups = self.report.activity_by_park(query);
        let bars = BarChart::new(
            a,
            "by-park",
            "Creations by park",
            groups
                .iter()
                .map(|(name, count)| BarCategory::new((*name).to_owned(), f64::from(*count))),
        )
        .size(ChartSize::Small);
        let choose_park = query.can_choose_park(&self.report);
        let mut choices = ControlGroup::new(a, "park-choices", "Filter by park");
        if choose_park {
            for (index, (name, _)) in groups.iter().enumerate() {
                let park: SharedString = (*name).to_owned().into();
                choices = choices.child(
                    a.button(
                        ("show-park", index),
                        format!("Show {name}"),
                        ButtonStyle::Outline,
                        None,
                    )
                    .on_click(cx.listener(move |v, _, w, cx| v.inspect_park(park.clone(), w, cx))),
                );
            }
        }
        let owner = cx.weak_entity();
        let daily = self.daily.render(
            a,
            "No recorded days in this period",
            window,
            move |event, w, cx| {
                let _ = owner.update(cx, |v, cx| {
                    let row = v.daily.handle_event_with_activation(event, &v.appearance);
                    let days = v.report.days(v.filters.applied());
                    if days.len() > 1
                        && let Some(i) = row
                    {
                        let day = days[i].date.parse().unwrap();
                        v.inspect_day(Some(day), w, cx);
                    } else {
                        cx.notify();
                    }
                });
            },
        );
        let owner = cx.weak_entity();
        let table = self.table.render(
            a,
            "No databases in this park",
            window,
            move |event, w, cx| {
                let _ = owner.update(cx, |v, cx| {
                    let row = v.table.handle_event_with_activation(event, &v.appearance);
                    let query = v.filters.applied();
                    if query.can_choose_park(&v.report)
                        && let Some(i) = row
                    {
                        let park = v
                            .report
                            .databases(&query.parks)
                            .nth(i)
                            .unwrap()
                            .park
                            .clone();
                        v.inspect_park(park.into(), w, cx);
                    } else {
                        cx.notify();
                    }
                });
            },
        );
        a.canvas()
            .id("admin-dashboard")
            .size_full()
            .overflow_y_scroll()
            .flex()
            .flex_col()
            .p(a.spatial().layout_gap_sm())
            .gap(a.spatial().layout_gap_sm())
            .child(a.text(TextRole::Title).child("Database operations"))
            .child(a.text(TextRole::Caption).child(format!(
                "Admin dashboard · Sample data through {} UTC",
                self.report.as_of
            )))
            .child(div().flex_none().child(controls))
            .child(div().flex_none().child(metrics))
            .child(a.text(TextRole::Heading).child("Database activity"))
            .child(a.text(TextRole::Caption).child(history_scope))
            .children((!days.is_empty()).then(|| div().flex_none().child(chart)))
            .children((!days.is_empty()).then(|| {
                div()
                    .flex_none()
                    .min_w_0()
                    .h(a.spatial().control_height_md() * (days.len().min(6) as f32 + 2.))
                    .child(daily)
            }))
            .children((!groups.is_empty()).then(|| div().flex_none().child(bars)))
            .children((choose_park && !groups.is_empty()).then(|| div().flex_none().child(choices)))
            .child(a.text(TextRole::Heading).child("Current inventory"))
            .child(a.text(TextRole::Caption).child(snapshot_scope))
            .child(
                div()
                    .min_w_0()
                    .flex()
                    .flex_col()
                    .flex_none()
                    .h(a.spatial().control_height_md() * 7.)
                    .child(table),
            )
            .test_support()
    }
}
fn main() {
    reddb_design_system_gpui::run(Scheme::Dark, |cx, appearance| {
        open_window(
            WindowOptions {
                titlebar: Some(gpui_kit::TitlebarOptions {
                    title: Some("Design System · Admin operations".into()),
                    ..Default::default()
                }),
                window_bounds: Some(WindowBounds::centered(None, size(px(920.), px(800.)), cx)),
                ..Default::default()
            },
            cx,
            |window, cx| {
                cx.new(|cx| Dashboard::new(appearance.region(Some(Density::Tiny)), window, cx))
            },
        )
        .unwrap();
    });
}

#[cfg(test)]
mod tests {
    use super::*;
    use gpui_kit::test::TestQueryExt as _;
    use reddb_design_system_gpui::gpui::{self, HeadlessAppContext, test::TestWindowExt as _};
    use std::sync::Arc;

    #[test]
    fn minute_precision_edits_the_applied_interval() {
        let mut app = HeadlessAppContext::with_asset_source(
            gpui::platform::current_platform(true).text_system(),
            Arc::new(reddb_design_system_gpui::Assets),
        );
        let (handle, field) = app.update(|cx| {
            let a = Appearance::initialize(cx, Scheme::Dark).region(Some(Density::Tiny));
            open_window(WindowOptions::default(), cx, |window, cx| {
                cx.new(|cx| {
                    DashboardPeriodFilter::new(
                        &a,
                        "period",
                        "Period",
                        vec![],
                        Some("2026-11-01".parse().unwrap()),
                        window,
                        cx,
                    )
                    .with_time(true)
                })
            })
            .unwrap()
        });
        app.update_window(handle, |_, window, cx| {
            window.render_frame(cx);
            window.within("period").click("input", cx);
            let grid = gpui::ElementId::from((gpui::ElementId::from("period"), "calendar"));
            window.click((grid.clone(), "2026-11-28"), cx);
            window.click((grid, "2026-11-28"), cx);
            for (bound, time) in [("From", "Start time"), ("To", "End time")] {
                let date = window
                    .find((gpui::ElementId::from("period"), bound))
                    .bounds();
                let clock = window.find(time).bounds();
                assert!(date.right() <= clock.left());
                assert!(date.top() < clock.bottom() && clock.top() < date.bottom());
            }
            assert!(window.try_find("selection-mode").is_none());
            assert!(window.try_find("24h").is_some());
            window.within("Start time").click("hour", cx);
            for key in ["0", "9", "2", "7"] {
                window.press(key, cx);
            }
            window.within("End time").click("hour", cx);
            for key in ["1", "8", "3", "0"] {
                window.press(key, cx);
            }
        })
        .unwrap();
        app.run_until_parked();
        let before = Some(DashboardPeriod::Minutes {
            start: "2026-11-28T09:27".parse().unwrap(),
            end: "2026-11-28T18:30".parse().unwrap(),
        });
        app.update_window(handle, |_, window, cx| {
            assert_eq!(field.read(cx).value(), before);
            window.click("12h", cx);
            assert_eq!(field.read(cx).value(), before);
            window.within("End time").click("period", cx);
            window.press("a", cx);
        })
        .unwrap();
        app.run_until_parked();
        app.update_window(handle, |_, window, cx| {
            window.render_frame(cx);
            assert!(window.try_find("time-error").is_some());
            assert_eq!(field.read(cx).value(), before);
            window.press("p", cx);
        })
        .unwrap();
        app.run_until_parked();
        app.update_window(handle, |_, window, cx| {
            window.render_frame(cx);
            assert!(window.try_find("time-error").is_none());
            window.within("Start time").click("minute", cx);
            window.press("up", cx);
            window.click("24h", cx);
        })
        .unwrap();
        app.run_until_parked();
        app.update(|cx| {
            assert_eq!(
                field.read(cx).value(),
                Some(DashboardPeriod::Minutes {
                    start: "2026-11-28T09:28".parse().unwrap(),
                    end: "2026-11-28T18:30".parse().unwrap()
                })
            )
        });
    }

    #[test]
    fn narrow_period_picker_expands_below_and_reopens_collapsed() {
        use reddb_design_system_gpui::data::PeriodPreset;
        let mut app = HeadlessAppContext::with_asset_source(
            gpui::platform::current_platform(true).text_system(),
            Arc::new(reddb_design_system_gpui::Assets),
        );
        let (handle, field) = app.update(|cx| {
            let a = Appearance::initialize(cx, Scheme::Dark).region(Some(Density::Tiny));
            open_window(
                WindowOptions {
                    window_bounds: Some(WindowBounds::centered(None, size(px(320.), px(720.)), cx)),
                    ..Default::default()
                },
                cx,
                |window, cx| {
                    cx.new(|cx| {
                        DashboardPeriodFilter::new(
                            &a,
                            "period",
                            "Period",
                            vec![(PeriodPreset::PreviousWeek, "Previous week".into())],
                            None,
                            window,
                            cx,
                        )
                    })
                },
            )
            .unwrap()
        });
        app.update_window(handle, |_, window, cx| {
            window.render_frame(cx);
            window.within("period").click("input", cx);
            window.click("more-periods", cx);
            let extras = window.find("extra-periods").bounds();
            assert!(extras.top() >= window.find("shortcuts").bounds().bottom());
            assert!(extras.right() <= window.viewport_size().width);
            window.click("last_week", cx);
            assert_eq!(
                field.read(cx).value(),
                Some(DashboardPeriod::Preset(PeriodPreset::PreviousWeek))
            );
            window.within("period").click("input", cx);
            assert!(window.try_find("more-periods").is_some());
            assert!(window.try_find("extra-periods").is_none());
        })
        .unwrap();
    }

    #[test]
    fn an_absent_park_reading_is_not_a_recorded_zero() {
        let mut report: Report =
            serde_json::from_str(include_str!("fixtures/admin-operations.json")).unwrap();
        let query = Query {
            parks: vec!["red-na-east-oci-01".into()],
            ..Query::default()
        };
        report.days.truncate(1);
        report.days[0].parks.retain(|p| p.park != "red-na-east-oci-01");
        assert!(report.daily_rows(&query).is_empty());
        assert!(report.activity_by_park(&query).is_empty());
        assert_eq!(report.rows(&query.parks).len(), 3);
        report.days[0].parks.push(ParkActivity {
            park: "red-na-east-oci-01".into(),
            created: 0,
            retired: 0,
        });
        assert_eq!(report.daily_rows(&query).len(), 1);
        assert_eq!(report.activity_by_park(&query), vec![("red-na-east-oci-01", 0)]);
    }

    #[derive(Deserialize)]
    struct Case {
        name: String,
        park: String,
        period: Option<serde_json::Value>,
        day: Option<String>,
        created: Option<u32>,
        retired: Option<u32>,
        current: usize,
        bars: Vec<u32>,
        days: usize,
        peak: Option<String>,
        largest: Option<String>,
    }

    impl Case {
        fn query(&self) -> Query {
            let period = self.period.as_ref().map(|value| match value.as_str() {
                Some(id) => DashboardPeriod::Preset(
                    PERIOD_PRESETS
                        .iter()
                        .find(|(_, name, _)| *name == id)
                        .unwrap()
                        .0,
                ),
                None => DashboardPeriod::Custom {
                    start: value["start"].as_str().unwrap().parse().unwrap(),
                    end: value["end"].as_str().unwrap().parse().unwrap(),
                },
            });
            Query {
                parks: if self.park.is_empty() {
                    vec![]
                } else {
                    vec![self.park.clone().into()]
                },
                period,
                day: self.day.as_ref().map(|date| date.parse().unwrap()),
            }
        }
    }

    fn scenarios() -> Vec<Case> {
        serde_json::from_str(include_str!("fixtures/admin-composition.json")).unwrap()
    }

    #[test]
    fn dashboard_matches_the_shared_activity_and_inventory_scenarios() {
        let report: Report =
            serde_json::from_str(include_str!("fixtures/admin-operations.json")).unwrap();
        for case in scenarios() {
            let query = case.query();
            let days = report.days(&query);
            let total = (!days.is_empty())
                .then(|| days.iter().map(|d| d.counts(&query.parks).0).sum::<u32>());
            assert_eq!(total, case.created, "{}", case.name);
            let retired = (!days.is_empty())
                .then(|| days.iter().map(|d| d.counts(&query.parks).1).sum::<u32>());
            assert_eq!(retired, case.retired, "{}", case.name);
            assert_eq!(report.daily_rows(&query).len(), case.days);
            assert_eq!(report.rows(&query.parks).len(), case.current);
            assert_eq!(report.peak(&query), case.peak.as_deref());
            assert_eq!(report.largest(&query), case.largest.as_deref());
            let bars: Vec<_> = report
                .activity_by_park(&query)
                .iter()
                .map(|(_, n)| *n)
                .collect();
            assert_eq!(bars, case.bars);
            assert_eq!(bars.iter().sum::<u32>(), total.unwrap_or(0));
        }
    }

    fn focus_series(w: &mut Window, cx: &mut gpui::App) {
        for _ in 0..16 {
            if w.find("time-samples").focused() == Some(true) {
                break;
            }
            w.focus_next(cx);
            w.render_frame(cx);
        }
        assert_eq!(w.find("time-samples").focused(), Some(true));
    }

    #[test]
    fn follows_the_shared_browser_journey_through_the_rendered_dashboard() {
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
                        size(px(960.), px(1700.)),
                        cx,
                    )),
                    ..Default::default()
                },
                cx,
                |window, cx| cx.new(|cx| Dashboard::new(a, window, cx)),
            )
            .unwrap()
        });
        let cases = scenarios();
        let mut step = |name: &str, action: fn(&mut Window, &mut gpui::App)| {
            let case = cases.iter().find(|c| c.name == name).unwrap();
            app.update_window(handle, |_, w, cx| {
                w.render_frame(cx);
                action(w, cx);
            })
            .unwrap();
            app.run_until_parked();
            app.update_window(handle, |_, w, cx| {
                w.render_frame(cx);
                let dashboard = view.read(cx);
                let applied = dashboard.filters.applied();
                let query = case.query();
                assert_eq!(applied.period, query.period, "{name}");
                assert_eq!(applied.day, query.day, "{name}");
                assert_eq!(applied.parks, query.parks, "{name}");
                assert_eq!(
                    dashboard.period.read(cx).value(),
                    query.visible_period(),
                    "{name}"
                );
                assert_eq!(w.try_find("restore-period").is_some(), query.day.is_some());
                assert_eq!(dashboard.table.visible_rows().len(), case.current, "{name}");
                assert_eq!(dashboard.daily.visible_rows().len(), case.days, "{name}");
                let count = |n: Option<u32>| n.map_or_else(|| "—".to_owned(), |n| n.to_string());
                for (id, label, value) in [
                    ("created", "Databases created", count(case.created)),
                    ("retired", "Databases retired", count(case.retired)),
                    ("current", "Current databases", case.current.to_string()),
                    ("parks", "Registered parks", "2".to_owned()),
                ] {
                    assert_eq!(
                        w.find(id).label(),
                        Some(format!("{label}, {value}").as_str()),
                        "{name}"
                    );
                }
                if case.days == 0 {
                    for id in ["activity", "daily", "time-samples", "by-park", "peak"] {
                        assert!(w.try_find(id).is_none(), "{name}: stale {id}");
                    }
                    return;
                }
                let names = if query.parks.is_empty() {
                    &dashboard.report.parks[..]
                } else {
                    std::slice::from_ref(&case.park)
                };
                assert_eq!(names.len(), case.bars.len());
                for (i, (park, total)) in names.iter().zip(&case.bars).enumerate() {
                    assert_eq!(
                        w.within("by-park").find(("category", i)).label(),
                        Some(format!("{park}, {total}").as_str()),
                        "{name}"
                    );
                }
                assert!(
                    w.within("by-park")
                        .try_find(("category", case.bars.len()))
                        .is_none()
                );
                assert_eq!(
                    w.find("time-samples").label(),
                    Some("Explore Daily creations and retirements")
                );
            })
            .unwrap();
        };
        step("all", |_, _| {});
        step("recent", |w, cx| {
            w.within("period").click("input", cx);
            w.render_frame(cx);
            w.click((gpui::ElementId::from("last_3d"), "trigger"), cx);
        });
        step("recent", |w, cx| {
            focus_series(w, cx);
            w.press("home", cx);
            w.press("right", cx);
            w.render_frame(cx);
            assert_eq!(
                w.find("time-samples").value(),
                Some("Nov 29, Created: 8, Retired: 1")
            );
            w.press("left", cx);
        });
        step("first day", |w, cx| {
            assert_eq!(
                w.find("time-samples").value(),
                Some("Nov 28, Created: 6, Retired: 1")
            );
            w.press("enter", cx);
        });
        step("eastern park in one day", |w, cx| {
            assert_eq!(w.find("time-samples").focused(), Some(true));
            w.press("space", cx);
            w.render_frame(cx);
            w.click(("show-park", 0usize), cx);
        });
        step("restored period", |w, cx| w.click("restore-period", cx));
        step("eastern peak", |w, cx| w.click("peak", cx));
        step("peak across parks", |w, cx| {
            w.within("park").within("choices").click("red-na-east-oci-01", cx)
        });
        step("other park on peak day", |w, cx| {
            let mut inventory = w.within("inventory");
            let mut events = inventory.within(("result", 1usize));
            assert_eq!(events.find(("cell", 0usize)).label(), Some("events"));
            events.click(("cell", 0usize), cx);
        });
        step("western park", |w, cx| w.click("restore-period", cx));
        step("latest western day", |w, cx| {
            for _ in 0..2 {
                w.within("daily")
                    .within("column-headings")
                    .click(("cell", 0usize), cx);
                w.render_frame(cx);
            }
            w.press("down", cx);
            w.press("enter", cx);
        });
        step("western history", |w, cx| {
            w.within("period").click("clean", cx)
        });
        step("all", |w, cx| {
            w.within("park").within("choices").click("red-sa-east-oci-01", cx)
        });
        step("eastern history", |w, cx| w.click("inspect-park", cx));
        step("only inventory", |w, cx| {
            let grid: gpui::ElementId = (gpui::ElementId::from("period"), "calendar").into();
            w.within("period").click("input", cx);
            w.render_frame(cx);
            w.click((grid.clone(), "next"), cx);
            w.render_frame(cx);
            w.click((grid.clone(), "2026-12-01"), cx);
            w.render_frame(cx);
            w.click((grid, "2026-12-04"), cx);
        });
        step("eastern history", |w, cx| {
            w.within("period").click("clean", cx)
        });
    }

    #[test]
    fn chart_tables_and_metrics_refine_only_their_dimension() {
        let mut app = HeadlessAppContext::with_asset_source(
            gpui::platform::current_platform(true).text_system(),
            Arc::new(reddb_design_system_gpui::Assets),
        );
        let (handle, view) = app.update(|cx| {
            let a = Appearance::initialize(cx, Scheme::Dark).region(Some(Density::Tiny));
            open_window(
                WindowOptions {
                    show: false,
                    focus: false,
                    window_bounds: Some(WindowBounds::centered(
                        None,
                        size(px(920.), px(1450.)),
                        cx,
                    )),
                    ..Default::default()
                },
                cx,
                |window, cx| cx.new(|cx| Dashboard::new(a, window, cx)),
            )
            .unwrap()
        });
        app.update_window(handle, |_, w, cx| {
            w.render_frame(cx);
            w.within("period").click("input", cx);
            w.render_frame(cx);
            w.click((gpui::ElementId::from("last_3d"), "trigger"), cx);
        })
        .unwrap();
        app.run_until_parked();
        app.update_window(handle, |_, w, cx| {
            w.render_frame(cx);
            assert_eq!(view.read(cx).daily.visible_rows().len(), 3);
            let sample = w.find("time-samples").bounds();
            let header = w
                .within("daily")
                .within("column-headings")
                .find(("cell", 0usize))
                .bounds();
            assert!(
                sample.bottom() <= header.top(),
                "the chart must not intercept table events"
            );
            w.click("time-samples", cx);
            w.render_frame(cx);
            assert_eq!(
                view.read(cx).filters.applied().day,
                Some("2026-11-29".parse().unwrap())
            );
            w.click(("show-park", 0usize), cx);
            w.render_frame(cx);
            assert_eq!(w.find("created").label(), Some("Databases created, 7"));
            assert_eq!(w.find("retired").label(), Some("Databases retired, 0"));
            assert_eq!(view.read(cx).table.visible_rows().len(), 3);
            w.click("restore-period", cx);
            w.render_frame(cx);
            assert_eq!(w.find("created").label(), Some("Databases created, 12"));
            assert_eq!(view.read(cx).daily.visible_rows().len(), 3);
            focus_series(w, cx);
            w.press("home", cx);
            w.render_frame(cx);
            assert!(view.read(cx).filters.applied().day.is_none());
            w.press("enter", cx);
            w.render_frame(cx);
            assert_eq!(
                view.read(cx).filters.applied().day,
                Some("2026-11-28".parse().unwrap())
            );
            w.click("restore-period", cx);
            w.render_frame(cx);
            w.click("peak", cx);
            w.render_frame(cx);
            assert_eq!(view.read(cx).daily.visible_rows().len(), 1);
            w.click("restore-period", cx);
            w.render_frame(cx);
            w.within("daily")
                .within("column-headings")
                .click(("cell", 0usize), cx);
            w.render_frame(cx);
            w.within("daily")
                .within("column-headings")
                .click(("cell", 0usize), cx);
            w.render_frame(cx);
            assert_eq!(
                view.read(cx).daily.visible_rows(),
                &[2, 1, 0],
                "descending day column"
            );
            w.press("down", cx);
            w.render_frame(cx);
            assert_eq!(
                view.read(cx).daily.active_cell(),
                Some((2, 0)),
                "focus tracks the sorted day"
            );
            w.press("enter", cx);
            w.render_frame(cx);
            assert_eq!(
                view.read(cx).filters.applied().day,
                Some("2026-11-30".parse().unwrap())
            );
            assert_eq!(w.find("created").label(), Some("Databases created, 3"));
            assert_eq!(view.read(cx).table.visible_rows().len(), 3);
            assert_eq!(w.find("parks").label(), Some("Registered parks, 2"));
        })
        .unwrap();
    }

    #[test]
    fn choosing_and_clearing_update_only_the_supported_reports() {
        let mut app = HeadlessAppContext::with_asset_source(
            gpui::platform::current_platform(true).text_system(),
            Arc::new(reddb_design_system_gpui::Assets),
        );
        let (handle, view) = app.update(|cx| {
            let a = Appearance::initialize(cx, Scheme::Dark).region(Some(Density::Tiny));
            open_window(
                WindowOptions {
                    show: false,
                    focus: false,
                    window_bounds: Some(WindowBounds::centered(None, size(px(920.), px(850.)), cx)),
                    ..Default::default()
                },
                cx,
                |window, cx| cx.new(|cx| Dashboard::new(a, window, cx)),
            )
            .unwrap()
        });
        for (action, total, rows, days, first) in [
            (None, 48, 5, 6, (8, 1)),
            (Some(("period", "last_3d")), 23, 5, 3, (6, 1)),
            (Some(("park", "red-na-east-oci-01")), 12, 3, 3, (2, 1)),
            (Some(("period", "clean")), 27, 3, 6, (6, 1)),
            (Some(("park", "red-sa-east-oci-01")), 48, 5, 6, (8, 1)),
            (Some(("park", "remove red-na-east-oci-01")), 21, 2, 6, (2, 0)),
            (Some(("park", "remove red-sa-east-oci-01")), 48, 5, 6, (8, 1)),
        ] {
            app.update_window(handle, |_, window, cx| {
                window.render_frame(cx);
                if let Some((field, target)) = action {
                    match target {
                        remove if remove.starts_with("remove ") => {
                            window
                                .within(field)
                                .within("choices")
                                .click(remove.trim_start_matches("remove ").to_owned(), cx);
                        }
                        "red-na-east-oci-01" | "red-sa-east-oci-01" => {
                            window.within(field).click("open", cx);
                            window.render_frame(cx);
                            window.press("ctrl-a", cx);
                            window.input(target, cx);
                        }
                        "clean" => window.within(field).click("clean", cx),
                        "last_3d" => {
                            window.within(field).click("input", cx);
                            window.render_frame(cx);
                            window.click((gpui::ElementId::from("last_3d"), "trigger"), cx);
                        }
                        _ => panic!("unexpected test action: {target}"),
                    }
                }
            })
            .unwrap();
            app.run_until_parked();
            if matches!(action, Some(("park", "red-na-east-oci-01" | "red-sa-east-oci-01"))) {
                app.advance_clock(std::time::Duration::from_secs(1));
                app.update_window(handle, |_, window, cx| {
                    window.render_frame(cx);
                    window.press("down", cx);
                    window.press("enter", cx);
                })
                .unwrap();
                app.run_until_parked();
                app.update_window(handle, |_, window, cx| window.press("escape", cx))
                    .unwrap();
                app.run_until_parked();
            }
            app.update_window(handle, |_, window, cx| {
                window.render_frame(cx);
                assert_eq!(
                    window.find("created").label(),
                    Some(format!("Databases created, {total}").as_str())
                );
                assert_eq!(
                    window.find("current").label(),
                    Some(format!("Current databases, {rows}").as_str())
                );
                assert_eq!(window.find("parks").label(), Some("Registered parks, 2"));
                let v = view.read(cx);
                assert_eq!(v.table.visible_rows().len(), rows);
                assert_eq!(window.try_find_by_label("billing").is_some(), rows != 2);
                assert_eq!(window.try_find_by_label("events").is_some(), rows != 3);
                let applied = v.filters.applied();
                for name in ["red-na-east-oci-01", "red-sa-east-oci-01"] {
                    assert_eq!(
                        window
                            .within("park")
                            .within("choices")
                            .try_find(name)
                            .is_some(),
                        applied.parks.iter().any(|park| park.as_str() == name)
                    );
                }
                let activity = v.report.days(applied);
                assert_eq!(activity.len(), days);
                assert_eq!(activity[0].counts(&applied.parks), first);
                assert!(window.try_find("activity").is_some());
            })
            .unwrap();
        }
        app.update_window(handle, |_, window, cx| {
            window.within("period").click("input", cx);
            window.render_frame(cx);
        })
        .unwrap();
        app.run_until_parked();
        for (day, total) in [("2026-11-28", 48), ("2026-11-29", 14)] {
            app.update_window(handle, |_, window, cx| {
                window.render_frame(cx);
                let grid: gpui::ElementId = (gpui::ElementId::from("period"), "calendar").into();
                window.click((grid, day), cx);
            })
            .unwrap();
            app.run_until_parked();
            app.update_window(handle, |_, window, cx| {
                window.render_frame(cx);
                assert_eq!(
                    window.find("created").label(),
                    Some(format!("Databases created, {total}").as_str())
                );
                assert_eq!(window.find("current").label(), Some("Current databases, 5"));
            })
            .unwrap();
        }
        for (mode, day, start, end) in [
            ("Week", "2026-12-01", "2026-11-30", "2026-12-06"),
            ("Day", "2026-11-28", "2026-11-28", "2026-11-28"),
        ] {
            app.update_window(handle, |_, window, cx| {
                window.render_frame(cx);
                window.within("period").click("input", cx);
                window.render_frame(cx);
                assert!(window.try_find("selection-mode").is_none());
                window.render_frame(cx);
                let grid: gpui::ElementId = (gpui::ElementId::from("period"), "calendar").into();
                if mode == "Week" {
                    window.click((grid.clone(), "next"), cx);
                    window.render_frame(cx);
                }
                window.click((grid, day), cx);
                window.render_frame(cx);
                let action = if mode == "Week" {
                    "whole-week"
                } else {
                    "only-day"
                };
                window.click((gpui::ElementId::from(action), "trigger"), cx);
            })
            .unwrap();
            app.run_until_parked();
            app.update(|cx| {
                assert_eq!(
                    view.read(cx).filters.applied().period,
                    Some(DashboardPeriod::Custom {
                        start: start.parse().unwrap(),
                        end: end.parse().unwrap(),
                    })
                );
            });
        }
        app.update_window(handle, |_, window, cx| {
            let field = gpui::ElementId::from("period");
            let grid = gpui::ElementId::from((field.clone(), "calendar"));
            let bounds = gpui::ElementId::from((field.clone(), "bounds"));
            let panel = gpui::ElementId::from((gpui::ElementId::from((field, "popup")), "panel"));
            window.within("period").click("input", cx);
            window.render_frame(cx);
            let size = window.find(panel.clone()).bounds().size;
            let calendar_width = window.find(grid.clone()).bounds().size.width;
            let a = &view.read(cx).appearance;
            let inset = a.spatial().gap_md() + a.small_gap();
            // Both sides should contain only the panel inset and its border.
            assert!((size.width - calendar_width - inset * 2.).abs() <= px(2.));
            let first = window.find((grid.clone(), "grid")).bounds();
            let second = window.find((grid.clone(), "next-grid")).bounds();
            assert_eq!(first.origin.y, second.origin.y);
            assert!(first.right() <= second.origin.x);
            assert!(first.size.width < px(384.));
            assert!(window.find("shortcuts").bounds().origin.y >= second.bottom());
            let label = window
                .find((gpui::ElementId::from("Last"), "label"))
                .bounds();
            // Daily aggregates cannot support sub-day time windows.
            assert!(
                window
                    .try_find((gpui::ElementId::from("last_15min"), "trigger"))
                    .is_none()
            );
            for id in ["last_24h", "last_30d"] {
                let button = window.find((gpui::ElementId::from(id), "trigger")).bounds();
                assert_eq!(label.origin.y, button.origin.y);
                assert_eq!(label.size.height, button.size.height);
            }
            let last_quick = window
                .find((gpui::ElementId::from("last_12m"), "trigger"))
                .bounds();
            let more = window.find_by_label("More periods").bounds();
            assert_eq!(last_quick.origin.y, more.origin.y);
            assert!(more.origin.x >= last_quick.right());
            window.click((grid.clone(), "2026-11-28"), cx);
            window.click((grid.clone(), "next"), cx);
            window.render_frame(cx);
            assert_eq!(window.find(bounds.clone()).label(), Some("2026-11-28 → …"));
            assert_eq!(window.find(panel.clone()).bounds().size, size);
            window.click((grid.clone(), "2027-01-15"), cx);
            window.render_frame(cx);
            window.within("period").click("input", cx);
            window.click((grid.clone(), "next"), cx);
            window.render_frame(cx);
            assert_eq!(
                window.find(bounds.clone()).label(),
                Some("2026-11-28 → 2027-01-15")
            );
            assert_eq!(window.find(panel.clone()).bounds().size, size);
            window.click("more-periods", cx);
            window.render_frame(cx);
            let calendar = window.find(grid.clone()).bounds();
            let extras = window.find("extra-periods").bounds();
            assert!(extras.left() >= calendar.right());
            assert_eq!(calendar.size.width, calendar_width);
            let expanded = window.find(panel.clone()).bounds().size;
            assert!(expanded.width > size.width);
            assert_eq!(expanded.height, size.height);
            let last_day = window.find((grid.clone(), "2027-01-31")).bounds();
            let remaining = window.find("shortcuts").bounds().top() - last_day.bottom();
            assert!(
                remaining >= px(0.)
                    && remaining <= view.read(cx).appearance.spatial().gap_md() + px(1.)
            );
            assert_eq!(
                window.find((grid.clone(), "month")).label(),
                Some("December 2026")
            );
            assert_eq!(window.find(bounds).label(), Some("2026-11-28 → 2027-01-15"));
            window.click("more-periods", cx);
            assert!(window.try_find("extra-periods").is_none());
            assert_eq!(window.find(panel).bounds().size, size);
            window.click("more-periods", cx);
            let previous = window.find_by_label("Previous quarter");
            let item = previous.path().last().unwrap().clone();
            window.click(item, cx);
        })
        .unwrap();
        app.run_until_parked();
        app.update(|cx| {
            assert_eq!(
                view.read(cx).filters.applied().period,
                Some(DashboardPeriod::Preset(
                    reddb_design_system_gpui::data::PeriodPreset::PreviousQuarter
                ))
            );
        });
    }
}
