use reddb_design_system_gpui::{
    automation::Runner,
    base::{
        Appearance, Calendar, CalendarLabels, CalendarOptions, Date, DatePicker, DateRange,
        Density, RangeCalendar, Scheme, Weekday,
    },
    gpui::{
        AppContext as _, Context, ElementId, InteractiveElement as _, IntoElement,
        ParentElement as _, Render, Styled as _, TestSupportExt as _, Window, WindowBounds,
        WindowOptions, div, open_window, px, size,
    },
};

fn date(month: i8, day: i8) -> Date {
    Date::new(2026, month, day).unwrap()
}

fn options() -> CalendarOptions {
    let mut options = CalendarOptions::default();
    options.labels = CalendarLabels::portuguese();
    options.first_weekday = Weekday::Monday;
    options.initial_month = Some(date(11, 1));
    options.min = Some(date(11, 1));
    options.max = Some(date(12, 31));
    options
}

fn control(id: &str, child: &str) -> ElementId {
    (ElementId::from(id.to_owned()), child).into()
}

fn picker_trigger() -> ElementId {
    (control("delivery", "picker"), "trigger").into()
}

fn picker_day(day: Date) -> ElementId {
    (control("delivery", "calendar"), day.to_string()).into()
}

struct Schedule {
    appearance: Appearance,
    single: Option<Date>,
    range: DateRange,
    delivery: Option<Date>,
}

impl Schedule {
    fn new(appearance: Appearance) -> Self {
        Self {
            appearance,
            single: Some(date(11, 17)),
            range: DateRange::default(),
            delivery: None,
        }
    }
}

impl Render for Schedule {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let appearance = &self.appearance;
        appearance.canvas().size_full().child(
            div()
                .id("schedule")
                .test_support()
                .size_full()
                .flex()
                .items_start()
                .gap(appearance.spatial().layout_gap_sm())
                .child(
                    Calendar::new(appearance, "single", "Data de início")
                        .options(options().disable_dates(|day| day == date(11, 18)))
                        .value(self.single)
                        .on_change(cx.listener(|view, value: &Option<Date>, _, cx| {
                            view.single = *value;
                            cx.notify();
                        })),
                )
                .child(
                    RangeCalendar::new(appearance, "range", "Período")
                        .options(options())
                        .value(self.range)
                        .on_change(cx.listener(|view, value: &DateRange, _, cx| {
                            view.range = *value;
                            cx.notify();
                        })),
                )
                .child(
                    DatePicker::new(
                        appearance,
                        "delivery",
                        "Entrega",
                        "Escolher entrega",
                        "Data de entrega",
                    )
                    .placeholder("Sem data")
                    .value(self.delivery)
                    .options(options())
                    .on_change(cx.listener(|view, value: &Date, _, cx| {
                        view.delivery = Some(*value);
                        cx.notify();
                    })),
                ),
        )
    }
}

fn main() -> std::process::ExitCode {
    let args = std::env::args().skip(1).collect::<Vec<_>>();
    let appearance = match args.as_slice() {
        [flag, surface, scheme, density] if flag == "--agent" && surface == "schedule" => {
            Scheme::ALL
                .into_iter()
                .find(|item| item.key() == scheme)
                .zip(Density::ALL.into_iter().find(|item| item.key() == density))
        }
        _ => None,
    };
    let Some((scheme, density)) = appearance else {
        eprintln!("usage: calendar_controls --agent schedule <light|dark> <density>");
        return std::process::ExitCode::from(2);
    };
    reddb_design_system_gpui::run(scheme, move |cx, appearance| {
        let extent = size(px(1140.), px(620.));
        let (handle, view) = open_window(
            WindowOptions {
                window_bounds: Some(WindowBounds::centered(None, extent, cx)),
                show: false,
                focus: false,
                ..Default::default()
            },
            cx,
            |window, cx| {
                window.resize(extent);
                cx.new(|_| Schedule::new(appearance.region(Some(density))))
            },
        )
        .expect("open calendar controls");
        Runner::new("schedule", "schedule")
            .allow_clicks([
                control("single", "2026-11-18"),
                control("single", "2026-11-19"),
                control("range", "2026-11-27"),
                control("range", "next"),
                control("range", "2026-12-02"),
                picker_trigger(),
                picker_day(date(11, 21)),
            ])
            .with_details(move |_, _, cx| {
                let view = view.read(cx);
                serde_json::json!({
                    "density": density.key(),
                    "single": view.single.map(|date| date.to_string()),
                    "start": view.range.start.map(|date| date.to_string()),
                    "end": view.range.end.map(|date| date.to_string()),
                    "delivery": view.delivery.map(|date| date.to_string()),
                })
            })
            .serve(handle, &appearance, cx);
    });
    std::process::ExitCode::SUCCESS
}

#[cfg(test)]
mod tests {
    use super::*;
    use reddb_design_system_gpui::{
        automation::{Action, Automation, Error},
        gpui::{
            self, Bounds, HeadlessAppContext, Role, point,
            test::{TestQueryExt as _, TestWindowExt as _},
        },
    };
    use std::sync::Arc;

    #[test]
    fn synced_calendars_support_keyboard_range_and_picker_in_every_appearance() {
        let text = gpui::platform::current_platform(true).text_system();
        let mut app = HeadlessAppContext::with_asset_source(text, Arc::new(reddb_design_system_gpui::Assets));
        let (handle, view) = app.update(|cx| {
            let appearance = Appearance::initialize(cx, Scheme::Light);
            open_window(
                WindowOptions {
                    window_bounds: Some(WindowBounds::Windowed(Bounds {
                        origin: point(px(0.), px(0.)),
                        size: size(px(1140.), px(620.)),
                    })),
                    focus: false,
                    show: false,
                    ..Default::default()
                },
                cx,
                |_, cx| cx.new(|_| Schedule::new(appearance)),
            )
            .unwrap()
        });
        app.update_window(handle, |_, window, cx| {
            for scheme in Scheme::ALL {
                for density in Density::ALL {
                    view.update(cx, |view, cx| {
                        view.appearance.set_scheme(scheme, cx);
                        *view = Schedule::new(view.appearance.region(Some(density)));
                        cx.notify();
                    });
                    // Reset the browsed month from the previous iteration without resetting user selection in the product.
                    window.render_frame(cx);
                    if window.find(control("single", "month")).label() == Some("dezembro de 2026") {
                        window.click(control("single", "previous"), cx);
                    }
                    if window.find(control("range", "month")).label() == Some("dezembro de 2026") {
                        window.click(control("range", "previous"), cx);
                    }
                    let row = view.read(cx).appearance.spatial().control_height_md();
                    let accent = view.read(cx).appearance.palette().primary.gpui();
                    let mut agent = Automation::new(window, "schedule").allow_clicks([
                        control("single", "2026-11-18"),
                        picker_trigger(),
                        picker_day(date(11, 21)),
                    ]);
                    let snapshot = agent.observe(window, cx).unwrap();
                    let blocked = snapshot
                        .controls
                        .iter()
                        .find(|item| item.id == "single-2026-11-18")
                        .unwrap();
                    assert_eq!(blocked.label.as_deref(), Some("18 de novembro de 2026"));
                    assert_eq!(blocked.disabled, Some(true));
                    assert_eq!(
                        agent.act(Action::Click(blocked.target), window, cx),
                        Err(Error::NotActionable)
                    );
                    let initial = window.find(control("single", "2026-11-17"));
                    assert_eq!(initial.selected(), Some(true));
                    assert_eq!(initial.bounds().size.height, row);
                    assert!(
                        window
                            .painted_quads()
                            .iter()
                            .any(|quad| quad.background.as_solid() == Some(accent))
                    );
                    window.click(control("single", "2026-11-17"), cx);
                    assert_eq!(view.read(cx).single, None);
                    window.press("right", cx);
                    window.render_frame(cx);
                    assert_eq!(
                        window.find(control("single", "2026-11-19")).focused(),
                        Some(true)
                    );
                    window.press("enter", cx);
                    assert_eq!(view.read(cx).single, Some(date(11, 19)));
                    window.press("pagedown", cx);
                    window.render_frame(cx);
                    assert_eq!(
                        window.find(control("single", "month")).label(),
                        Some("dezembro de 2026")
                    );
                    assert_eq!(
                        window.find(control("single", "2026-12-19")).focused(),
                        Some(true)
                    );

                    window.click(control("range", "2026-11-27"), cx);
                    assert_eq!(
                        view.read(cx).range,
                        DateRange {
                            start: Some(date(11, 27)),
                            end: None
                        }
                    );
                    window.hover(control("range", "2026-11-24"), cx);
                    window.render_frame(cx);
                    assert_eq!(view.read(cx).range.end, None);
                    assert_eq!(
                        window.find(control("range", "2026-11-25")).selected(),
                        Some(false)
                    );
                    let hover = view.read(cx).appearance.palette().hover.gpui();
                    assert!(
                        window
                            .painted_quads()
                            .iter()
                            .filter(|quad| quad.background.as_solid() == Some(hover))
                            .count()
                            >= 2
                    );
                    window.click(control("range", "next"), cx);
                    window.click(control("range", "2026-12-02"), cx);
                    assert_eq!(
                        view.read(cx).range,
                        DateRange::between(date(11, 27), date(12, 2))
                    );
                    assert_eq!(
                        window.find(control("range", "2026-12-01")).selected(),
                        Some(true)
                    );

                    let snapshot = agent.observe(window, cx).unwrap();
                    let trigger = snapshot
                        .controls
                        .iter()
                        .find(|item| item.label.as_deref() == Some("Escolher entrega"))
                        .unwrap();
                    agent
                        .act(Action::Click(trigger.target), window, cx)
                        .unwrap();
                    assert_eq!(
                        window.find_by_label("Data de entrega").role(),
                        Some(Role::Dialog)
                    );
                    let snapshot = agent.observe(window, cx).unwrap();
                    let day = snapshot
                        .controls
                        .iter()
                        .find(|item| item.id == "delivery-calendar-2026-11-21")
                        .unwrap();
                    agent.act(Action::Click(day.target), window, cx).unwrap();
                    assert_eq!(view.read(cx).delivery, Some(date(11, 21)));
                    assert_eq!(
                        window.find(control("delivery", "value")).value(),
                        Some("2026-11-21")
                    );
                    assert_eq!(window.find(picker_trigger()).expanded(), Some(false));
                    assert_eq!(window.find(picker_trigger()).focused(), Some(true));
                }
            }
        })
        .unwrap();
    }
}
