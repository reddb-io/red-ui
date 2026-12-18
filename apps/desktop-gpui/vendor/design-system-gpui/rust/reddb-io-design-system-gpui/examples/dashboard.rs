use gpui_kit::prelude::FluentBuilder as _;
use reddb_design_system_gpui::{
    Appearance, ButtonStyle, Density, Scheme, TextRole,
    data::{
        BarCategory, BarChart, ChartCurve, ChartSize, KpiCard, KpiPolarity, SeriesRole, Sparkline,
        SparklineVariant, TimeSeries, TimeSeriesDataset, TimeSeriesPoint,
    },
    gpui::{
        AppContext as _, Context, IntoElement, ParentElement as _, Render, Styled as _, Window,
        WindowBounds, WindowOptions, div, open_window, px, size,
    },
};

struct Dashboard {
    appearance: Appearance,
    curve: ChartCurve,
}

impl Dashboard {
    fn new(appearance: Appearance) -> Self {
        Self {
            appearance,
            curve: ChartCurve::default(),
        }
    }
}

impl Render for Dashboard {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        let p = a.palette();
        let spacing = a.spatial();
        let tiny = a.density() == Density::Tiny;
        let themes = Scheme::ALL.map(|scheme| {
            a.button(
                scheme.key(),
                scheme.label(),
                ButtonStyle::Segment {
                    selected: a.scheme() == scheme,
                },
                None,
            )
            .on_click(cx.listener(move |dashboard, _, _, cx| {
                dashboard.appearance.set_scheme(scheme, cx);
                cx.notify();
            }))
        });
        let densities = Density::ALL.map(|density| {
            a.button(
                density.key(),
                density.label(),
                ButtonStyle::Segment {
                    selected: a.density() == density,
                },
                None,
            )
            .on_click(cx.listener(move |dashboard, _, _, cx| {
                dashboard.appearance = dashboard.appearance.region(Some(density));
                cx.notify();
            }))
        });
        let curves = [
            ("smooth", "Suave", ChartCurve::Smooth),
            ("linear", "Linear", ChartCurve::Linear),
        ]
        .map(|(id, label, curve)| {
            a.button(
                id,
                label,
                ButtonStyle::Segment {
                    selected: self.curve == curve,
                },
                None,
            )
            .on_click(cx.listener(move |dashboard, _, _, cx| {
                dashboard.curve = curve;
                cx.notify();
            }))
        });
        let requests = [
            64., 72., 68., 86., 82., 96., 99., 112., 104., 118., 124., 120.,
        ];
        let latency = [82., 80., 90., 74., 70., 76., 62., 61., 57., 62., 55., 54.];
        let cards = [
            KpiCard::new(a, "requests", "Requisições", "24.860")
                .delta(12.4, "vs. período anterior")
                .sparkline(
                    Sparkline::new(a, "requests-trend", "Tendência de requisições", requests)
                        .curve(self.curve),
                ),
            KpiCard::new(a, "latency", "Latência p95", "54 ms")
                .delta(-8.1, "vs. período anterior")
                .polarity(KpiPolarity::LowerIsBetter)
                .sparkline(
                    Sparkline::new(a, "latency-trend", "Tendência de latência", latency)
                        .curve(self.curve)
                        .series(SeriesRole::Two),
                ),
            KpiCard::new(a, "error-rate", "Taxa de erros", "0,42%")
                .delta(0.08, "vs. período anterior")
                .delta_suffix(" pp")
                .polarity(KpiPolarity::LowerIsBetter)
                .sparkline(
                    Sparkline::new(
                        a,
                        "errors-trend",
                        "Tendência de erros",
                        [0.3, 0.28, 0.31, 0.34, 0.35, 0.3, 0.32, 0.41, 0.37, 0.42],
                    )
                    .variant(SparklineVariant::Bar)
                    .series(SeriesRole::Three),
                ),
        ];
        let request_series = |label, values: [f64; 12], role| {
            TimeSeriesDataset::new(
                label,
                values
                    .into_iter()
                    .enumerate()
                    .map(|(hour, value)| TimeSeriesPoint::new(hour as i64 * 3_600_000, value)),
            )
            .series(role)
        };
        let timeline = TimeSeries::new(
            a,
            "request-volume",
            "Volume de requisições",
            [
                request_series("Leituras", requests, SeriesRole::One),
                request_series(
                    "Escritas",
                    [26., 31., 24., 35., 32., 41., 38., 34., 40., 43., 42., 49.],
                    SeriesRole::Two,
                ),
            ],
        )
        .size(ChartSize::Small)
        .fill_height()
        .curve(self.curve)
        .format_time(|time| format!("{:02}:00", time / 3_600_000).into());
        let regions = BarChart::new(
            a,
            "net-throughput",
            "Variação por região",
            [
                BarCategory::new("Sul", 16.),
                BarCategory::new("Sudeste", 24.),
                BarCategory::new("Centro", -8.),
                BarCategory::new("Norte", None),
            ],
        )
        .size(ChartSize::Small)
        .fill_height()
        .series(SeriesRole::Three);
        let panel = |content: gpui_kit::AnyElement| {
            div()
                .flex_1()
                .min_w_0()
                .flex()
                .flex_col()
                .px(a.control_inset())
                .py(spacing.gap_md())
                .border_1()
                .border_color(p.border.gpui())
                .bg(p.raised.gpui())
                .rounded(a.panel_radius())
                .child(content)
        };
        a.canvas()
            .size_full()
            .flex()
            .flex_col()
            .gap(spacing.layout_gap_sm())
            .p(spacing.layout_gap_sm())
            .child(
                div()
                    .flex()
                    .items_center()
                    .justify_between()
                    .gap(spacing.layout_gap_sm())
                    .child(
                        div()
                            .flex()
                            .flex_col()
                            .gap(a.small_gap())
                            .when(tiny, |heading| {
                                heading.flex_row().items_baseline().gap(spacing.gap_md())
                            })
                            .child(a.text(TextRole::Title).child("Operações"))
                            .child(
                                a.text(TextRole::Caption)
                                    .text_color(p.muted.gpui())
                                    .child("Últimas 12 horas"),
                            ),
                    )
                    .child(
                        div()
                            .flex()
                            .flex_wrap()
                            .justify_end()
                            .gap(spacing.gap_md())
                            .child(a.segments().children(curves))
                            .child(a.segments().children(densities))
                            .child(a.segments().children(themes)),
                    ),
            )
            .child(
                div()
                    .flex()
                    .gap(spacing.layout_gap_sm())
                    .children(cards.map(|card| div().flex_1().min_w_0().child(card))),
            )
            .child(
                div()
                    .flex()
                    .flex_1()
                    .min_h_0()
                    .gap(spacing.layout_gap_sm())
                    .child(panel(timeline.into_any_element()))
                    .child(panel(regions.into_any_element())),
            )
    }
}

fn main() {
    reddb_design_system_gpui::run(Scheme::Light, |cx, appearance| {
        let extent = size(px(1080.), px(670.));
        open_window(
            WindowOptions {
                window_bounds: Some(WindowBounds::centered(None, extent, cx)),
                titlebar: Some(gpui_kit::TitlebarOptions {
                    title: Some("Design System · Dashboard GPUI".into()),
                    ..Default::default()
                }),
                window_min_size: Some(size(px(780.), px(620.))),
                ..Default::default()
            },
            cx,
            |_, cx| cx.new(|_| Dashboard::new(appearance)),
        )
        .expect("open the dashboard");
        cx.on_window_closed(|cx, _| {
            if cx.windows().is_empty() {
                cx.quit();
            }
        })
        .detach();
        cx.activate(true);
    });
}

#[cfg(test)]
mod tests {
    use super::*;
    use gpui_kit::{
        Bounds, HeadlessAppContext, Role,
        test::{TestQueryExt, TestWindowExt},
    };
    use std::sync::Arc;

    #[test]
    fn charts_and_kpis_compose_in_both_schemes_and_all_densities() {
        let text = gpui_kit::platform::current_platform(true).text_system();
        let mut app =
            HeadlessAppContext::with_asset_source(text, Arc::new(reddb_design_system_gpui::Assets));
        let (handle, view) = app.update(|cx| {
            let appearance = Appearance::initialize(cx, Scheme::Light);
            open_window(
                WindowOptions {
                    window_bounds: Some(WindowBounds::Windowed(Bounds {
                        origin: gpui_kit::point(px(0.), px(0.)),
                        size: size(px(1080.), px(670.)),
                    })),
                    show: false,
                    focus: false,
                    ..Default::default()
                },
                cx,
                |_, cx| cx.new(|_| Dashboard::new(appearance)),
            )
            .unwrap()
        });
        app.update_window(handle, |_, window, cx| {
            for scheme in Scheme::ALL {
                for density in Density::ALL {
                    view.update(cx, |view, cx| {
                        view.appearance = view.appearance.region(Some(density));
                        view.appearance.set_scheme(scheme, cx);
                        cx.notify();
                    });
                    window.render_frame(cx);
                    let a = &view.read(cx).appearance;
                    let reference = a.region(Some(Density::Comfortable));
                    // Density changes spatial tokens only.
                    assert_eq!(a.density(), density);
                    if density != Density::Comfortable {
                        assert_ne!(
                            a.spatial().control_height_md(),
                            reference.spatial().control_height_md()
                        );
                    }
                    assert_eq!(a.radius(), reference.radius());
                    // The deprecated shim must keep returning the Theme's typography.
                    #[allow(deprecated)]
                    let legacy = a.with_density_typography();
                    for role in [
                        TextRole::Title,
                        TextRole::Heading,
                        TextRole::Body,
                        TextRole::Caption,
                        TextRole::Code,
                    ] {
                        assert_eq!(a.text_size(role), reference.text_size(role));
                        assert_eq!(a.text_line_height(role), reference.text_line_height(role));
                        assert_eq!(legacy.text_size(role), a.text_size(role));
                        assert_eq!(legacy.text_line_height(role), a.text_line_height(role));
                    }
                    let cards =
                        ["requests", "latency", "error-rate"].map(|id| window.find(id).bounds());
                    assert!(
                        cards.iter().all(|card| card.top() == cards[0].top()
                            && card.bottom() == cards[0].bottom())
                    );
                    assert_eq!(window.find("requests-trend").role(), Some(Role::Image));
                    assert_eq!(window.find("requests").label(), Some("Requisições, 24.860"));
                    let sparkline = window.find("requests-trend").bounds();
                    assert_eq!(sparkline.size.height, a.spatial().control_height_md());
                    let right_inset = cards[0].right() - sparkline.right();
                    assert!((right_inset - a.control_inset() - px(1.)).as_f32().abs() <= 1.);
                    assert_eq!(
                        window.find_by_label("Norte, No sample").role(),
                        Some(Role::Group)
                    );
                    assert!(window.try_find_by_label("↓ -8.1%, Improvement").is_some());
                    assert!(window.try_find_by_label("↑ +0.08 pp, Regression").is_some());
                    let bar_color = a.series_color(SeriesRole::Three).gpui();
                    assert_ne!(bar_color, a.palette().ink.gpui());
                    let scale = window.scale_factor();
                    let timeline = window.find("request-volume").bounds();
                    let regions = window.find("net-throughput").bounds();
                    assert_eq!(timeline.bottom(), regions.bottom());
                    assert!(window.painted_quads().iter().any(|quad| {
                        quad.background.as_solid() == Some(bar_color)
                            && quad.bounds.size.height.as_f32()
                                > (a.spatial().control_height_md() * 3.).as_f32() * scale
                    }));
                }
            }
        })
        .unwrap();
    }
}
