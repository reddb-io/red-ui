//! What the charts paint. Each test renders a component and measures its marks,
//! so a length that does not follow its value fails here.

use gpui_kit::test::TestWindowExt;
use gpui_kit::{
    AnyElement, AppContext, Bounds, Context, HeadlessAppContext, IntoElement, ParentElement,
    Render, Styled, Window, WindowBounds, WindowOptions, div, point, px, size,
};
use reddb_design_system_gpui::gpui as gpui_kit;
use reddb_design_system_gpui::{
    DesignSystemBundle,
    base::{Appearance, AspectRatio, Scheme, Tone},
    data::{
        Candle, Candlestick, DumbbellChart, DumbbellItem, FlameGraph, FlameNode, FunnelChart,
        FunnelStage, Gantt, GanttTask, HorizonChart, HorizonSeries, MetricChart, StateTimeline,
        StateTimelineRow, StateTimelineSegment, Treemap, Waterfall,
    },
};
use std::sync::Arc;

struct Surface<F> {
    appearance: Appearance,
    build: F,
}

impl<F: Fn(&Appearance) -> AnyElement + 'static> Render for Surface<F> {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div()
            .size_full()
            .bg(self.appearance.palette().canvas.gpui())
            .child((self.build)(&self.appearance))
    }
}

#[derive(Clone, Copy, Debug, PartialEq)]
struct Mark {
    left: f32,
    top: f32,
    width: f32,
    height: f32,
}

impl Mark {
    fn right(self) -> f32 {
        self.left + self.width
    }
    fn bottom(self) -> f32 {
        self.top + self.height
    }
}

struct Painted {
    /// Every filled shape that is not a surface, in paint order.
    marks: Vec<Mark>,
    /// The sunken tracks the marks are drawn on.
    tracks: Vec<Mark>,
}

/// Paints one component in a 900 px wide window.
fn paint(build: impl Fn(&Appearance) -> AnyElement + 'static) -> Painted {
    let text = gpui_kit::platform::current_platform(true).text_system();
    let mut app =
        HeadlessAppContext::with_asset_source(text, Arc::new(reddb_design_system_gpui::Assets));
    let (handle, appearance) = app.update(|cx| {
        let appearance =
            Appearance::install(cx, Scheme::Dark, DesignSystemBundle::bundled()).unwrap();
        let options = WindowOptions {
            window_bounds: Some(WindowBounds::Windowed(Bounds {
                origin: point(px(0.), px(0.)),
                size: size(px(900.), px(700.)),
            })),
            focus: false,
            show: false,
            ..Default::default()
        };
        let surface = appearance.clone();
        let (handle, _) = gpui_kit::open_window(options, cx, |_, cx| {
            cx.new(|_| Surface {
                appearance: surface,
                build,
            })
        })
        .unwrap();
        (handle, appearance)
    });
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        let palette = appearance.palette();
        let sunken = palette.sunken.gpui();
        let surfaces = [palette.canvas.gpui(), palette.raised.gpui(), sunken];
        let scale = window.scale_factor();
        let mut painted = Painted {
            marks: Vec::new(),
            tracks: Vec::new(),
        };
        for quad in window.painted_quads() {
            let Some(fill) = quad.background.as_solid() else {
                continue;
            };
            let mark = Mark {
                left: quad.bounds.left().as_f32() / scale,
                top: quad.bounds.top().as_f32() / scale,
                width: quad.bounds.size.width.as_f32() / scale,
                height: quad.bounds.size.height.as_f32() / scale,
            };
            let shapes = if fill == sunken {
                &mut painted.tracks
            } else if fill.a > 0. && !surfaces.contains(&fill) {
                &mut painted.marks
            } else {
                continue;
            };
            // A rounded shape is painted in several pieces that report the same bounds.
            if shapes.last() != Some(&mark) {
                shapes.push(mark);
            }
        }
        painted
    })
    .unwrap()
}

#[track_caller]
fn near(got: f32, expected: f32) {
    assert!((got - expected).abs() <= 1.5, "{got} is not {expected}");
}

#[test]
fn a_funnel_stage_is_as_wide_as_its_share() {
    let stage = |id: &'static str, value: f64| FunnelStage {
        id: id.into(),
        label: id.into(),
        value,
    };
    let painted = paint(move |a| {
        FunnelChart::new(
            a,
            "funnel",
            vec![stage("visited", 10_000.), stage("paid", 100.)],
        )
        .into_any_element()
    });
    let [visited, paid] = painted.marks[..] else {
        panic!("{:?}", painted.marks)
    };
    let track = painted.tracks[0];
    near(visited.width, track.width);
    near(paid.width, track.width * 0.01);
}

#[test]
fn state_rows_share_one_time_axis() {
    let segment = |start: f64, end: f64, state: &'static str| StateTimelineSegment {
        start,
        end,
        state: state.into(),
    };
    let row = |id: &'static str, segments| StateTimelineRow {
        id: id.into(),
        label: id.into(),
        segments,
    };
    let painted = paint(move |a| {
        StateTimeline::new(
            a,
            "states",
            vec![
                row("a", vec![segment(0., 100., "healthy")]),
                row(
                    "b",
                    vec![
                        segment(50., 60., "unhealthy"),
                        segment(90., 100., "healthy"),
                    ],
                ),
            ],
        )
        .into_any_element()
    });
    let [whole, middle, last] = painted.marks[..] else {
        panic!("{:?}", painted.marks)
    };
    near(middle.left, whole.left + whole.width * 0.5);
    near(middle.width, whole.width * 0.1);
    near(last.right(), whole.right());
}

#[test]
fn a_waterfall_step_starts_at_the_previous_balance() {
    let painted = paint(|a| {
        Waterfall::new(
            a,
            vec![
                ("sales".into(), 100.),
                ("refunds".into(), -40.),
                ("fees".into(), -20.),
            ],
        )
        .into_any_element()
    });
    let [sales, refunds, fees] = painted.marks[..] else {
        panic!("{:?}", painted.marks)
    };
    near(refunds.right(), sales.right());
    near(refunds.width, sales.width * 0.4);
    near(fees.right(), refunds.left);
    near(fees.width, sales.width * 0.2);
}

#[test]
fn a_column_below_zero_hangs_from_the_zero_line() {
    let painted =
        paint(|a| MetricChart::new(a, "Net", "-50", vec![100., 0., -50.]).into_any_element());
    let [high, low] = painted.marks[..] else {
        panic!("{:?}", painted.marks)
    };
    near(low.top, high.bottom());
    near(low.height, high.height * 0.5);
    assert!(low.left > high.right(), "zero keeps its empty slot");
}

#[test]
fn a_candle_sits_at_its_own_price() {
    let candle = |label: &'static str, open: f64, close: f64, low: f64, high: f64| Candle {
        label: label.into(),
        open,
        high,
        low,
        close,
    };
    let painted = paint(move |a| {
        Candlestick::new(
            a,
            "candles",
            vec![
                candle("mon", 100., 110., 90., 120.),
                candle("tue", 180., 190., 170., 190.),
            ],
        )
        .into_any_element()
    });
    let [wick_a, body_a, wick_b, body_b] = painted.marks[..] else {
        panic!("{:?}", painted.marks)
    };
    near(body_a.height, 10.);
    near(body_b.height, 10.);
    near(wick_a.height, 30.);
    near(wick_b.height, 20.);
    near(body_a.top - body_b.top, 80.);
    near(wick_a.left + 0.5, body_a.left + body_a.width / 2.);
}

#[test]
fn a_one_day_task_is_one_day_long() {
    let task = |label: &'static str, start_pct: f32, duration_pct: f32| GanttTask {
        label: label.into(),
        start_pct,
        duration_pct,
        tone: Tone::Success,
    };
    let painted = paint(move |a| {
        Gantt::new(a, vec![task("year", 0., 1.), task("day", 0.5, 1. / 100.)]).into_any_element()
    });
    let [year, day] = painted.marks[..] else {
        panic!("{:?}", painted.marks)
    };
    near(day.left, year.left + year.width * 0.5);
    near(day.width, year.width * 0.01);
}

#[test]
fn a_dumbbell_connector_is_as_long_as_the_change() {
    let item = |id: &'static str, before: f64, after: f64| DumbbellItem {
        id: id.into(),
        label: id.into(),
        before,
        after,
    };
    let painted = paint(move |a| {
        DumbbellChart::new(
            a,
            "change",
            vec![item("wide", 0., 100.), item("narrow", 50., 60.)],
        )
        .into_any_element()
    });
    let connectors: Vec<Mark> = painted
        .marks
        .iter()
        .copied()
        .filter(|mark| mark.height < 5.)
        .collect();
    let [wide, narrow] = connectors[..] else {
        panic!("{:?}", painted.marks)
    };
    near(narrow.width, wide.width * 0.1);
    near(narrow.left, wide.left + wide.width * 0.5);
}

#[test]
fn a_flame_frame_starts_under_its_parent() {
    let node = |id: &'static str, value: f64, children: Vec<FlameNode>| FlameNode {
        id: id.into(),
        name: id.into(),
        value,
        children,
    };
    let painted = paint(move |a| {
        let late = node("late", 60., vec![node("inner", 60., vec![])]);
        FlameGraph::new(
            a,
            "flame",
            node("root", 100., vec![node("early", 40., vec![]), late]),
        )
        .into_any_element()
    });
    let [root, early, late, inner] = painted.marks[..] else {
        panic!("{:?}", painted.marks)
    };
    near(early.width, root.width * 0.4);
    near(late.left, early.right());
    near(inner.left, late.left);
    near(inner.width, late.width);
}

#[test]
fn a_horizon_peak_fills_its_cell() {
    let painted = paint(|a| {
        let series = HorizonSeries {
            id: "cpu".into(),
            label: "cpu".into(),
            values: vec![50., 100.],
        };
        HorizonChart::new(a, "horizon", vec![series]).into_any_element()
    });
    let peak = painted.marks.last().copied().unwrap();
    let middle_base = painted.marks[0];
    near(peak.height, middle_base.height);
    assert!(peak.left > middle_base.left);
}

#[test]
fn a_small_treemap_tile_keeps_its_small_area() {
    let painted = paint(|a| {
        Treemap::new(
            a,
            vec![
                ("logs".into(), 99., Tone::Success),
                ("rest".into(), 1., Tone::Danger),
            ],
        )
        .into_any_element()
    });
    let [logs, rest] = painted.marks[..] else {
        panic!("{:?}", painted.marks)
    };
    near(rest.width, (logs.width + rest.width) * 0.01);
}

#[test]
fn an_aspect_ratio_box_keeps_its_ratio_without_a_width() {
    let painted = paint(|a| {
        let fill = a.palette().primary.gpui();
        div()
            .w(px(320.))
            .child(AspectRatio::new(2.).child(div().size_full().bg(fill)))
            .into_any_element()
    });
    let [frame] = painted.marks[..] else {
        panic!("{:?}", painted.marks)
    };
    near(frame.width, 320.);
    near(frame.height, 160.);
}
