//! Dense monitoring on the same canvas, cursor and keyboard model as TimeSeries.
use super::*;
use crate::{IconName, base::Button};
use gpui_kit::component::tooltip::Tooltip;

#[derive(Clone, Copy, Default, PartialEq, Eq)]
pub enum LegendOverflow {
    #[default]
    Scroll,
    Truncate,
}
use gpui_kit::{fill, point, size};
use std::{collections::BTreeMap, time::Duration};

#[derive(Clone, Copy, Default, PartialEq, Eq)]
pub enum MonitorView {
    #[default]
    Sparkline,
    Inspector,
    Activity,
}

#[derive(Clone, Copy, Default, PartialEq, Eq)]
pub enum CountPlacement {
    #[default]
    Overlay,
    Separate,
    Only,
    Off,
}

/// Sample timestamps and the optional replay clock are epoch milliseconds.
/// Counts are exact at their own timestamps. Missing measurements remain absent.
#[derive(Clone, Default)]
pub struct MonitorOptions {
    pub view: MonitorView,
    pub unit: SharedString,
    pub title_icon: Option<IconName>,
    pub count_icon: Option<IconName>,
    pub legend_overflow: LegendOverflow,
    pub counts: BTreeMap<i64, usize>,
    pub count_label: SharedString,
    pub placement: CountPlacement,
    pub window: Option<usize>,
    pub show_pause: bool,
    pub show_time: bool,
    pub show_age: bool,
    pub now: Option<i64>,
    pub pause_labels: Option<[SharedString; 2]>,
    pub value_domain: Option<(f64, f64)>,
}

#[derive(Clone)]
struct Frame {
    lines: Vec<TimeSeriesDataset>,
    counts: BTreeMap<i64, usize>,
    times: Vec<i64>,
}

impl Frame {
    fn new(mut lines: Vec<TimeSeriesDataset>, opts: &MonitorOptions) -> Self {
        let mut counts = if opts.placement == CountPlacement::Off {
            BTreeMap::new()
        } else {
            opts.counts.clone()
        };
        if opts.placement == CountPlacement::Only && !counts.is_empty() {
            lines.clear();
        }
        let mut times: Vec<_> = lines
            .iter()
            .flat_map(|line| line.points.iter().map(|p| p.timestamp))
            .chain(counts.keys().copied())
            .collect();
        times.sort_unstable();
        times.dedup();
        let limit = opts
            .window
            .unwrap_or(if opts.view == MonitorView::Sparkline {
                31
            } else {
                usize::MAX
            })
            .max(1);
        if times.len() > limit {
            times.drain(..times.len() - limit);
            counts = counts.split_off(&times[0]);
            for line in &mut lines {
                Rc::make_mut(&mut line.points).retain(|p| p.timestamp >= times[0]);
            }
        }
        Self {
            lines,
            counts,
            times,
        }
    }
}

#[derive(Default)]
struct Playback {
    paused: bool,
    snapshot: Option<Rc<Frame>>,
    ticking: bool,
}

fn age(now: i64, stamp: i64) -> i64 {
    now.saturating_sub(stamp).max(0) / 1000
}

fn matrix(
    a: &Appearance,
    frame: Rc<Frame>,
    selected: Option<i64>,
    overlay: bool,
) -> impl IntoElement + Styled + use<> {
    let color = a.palette().muted.gpui();
    canvas(
        |_, _, _| (),
        move |bounds, (), window, _| {
            let width = f32::from(bounds.size.width);
            let height = f32::from(bounds.size.height);
            if width <= 0. || height <= 0. {
                return;
            }
            let max_count = frame.counts.values().max().copied().unwrap_or(0);
            let first = frame.times[0];
            let last = *frame.times.last().unwrap();
            let target = (height / (max_count as f32 + 1.)).clamp(1., 7.);
            let n = ((width / target).ceil() as usize).clamp(1, 4096);
            let dx = width / n as f32;
            let pitch = dx.min(height / (max_count as f32 + 1.));
            let side = px(pitch * 0.78);
            for i in 0..n {
                let t = first as f64 + (last as f64 - first as f64) * (i as f64 + 0.5) / n as f64;
                let k = frame
                    .times
                    .partition_point(|&x| x as f64 <= t)
                    .saturating_sub(1);
                let stamp = if i + 1 == n { last } else { frame.times[k] };
                let Some(&count) = frame.counts.get(&stamp) else {
                    continue;
                };
                let ink = color.opacity(if Some(stamp) == selected {
                    1.
                } else if overlay {
                    0.23
                } else {
                    0.62
                });
                for row in 0..count.min(100_000 / n) {
                    let origin = point(
                        bounds.left() + px((i as f32 + 0.5) * dx) - side / 2.,
                        bounds.bottom() - px(row as f32 * pitch) - side,
                    );
                    window.paint_quad(fill(Bounds::new(origin, size(side, side)), ink));
                }
            }
        },
    )
    .w_full()
}

impl TimeSeries {
    /// Enables inspection, with optional pause, live age and a device count layer.
    pub fn monitor(mut self, options: MonitorOptions) -> Self {
        self.monitor = Some(options);
        self.interactive = true;
        self
    }

    pub(super) fn render_monitor(
        mut self,
        opts: MonitorOptions,
        window: &mut Window,
        cx: &mut App,
    ) -> ObservedElement<Stateful<Div>> {
        let a = &self.appearance;
        let state = window.use_keyed_state((self.id.clone(), "monitor-playback"), cx, |_, _| {
            Playback::default()
        });
        let cursor = self.cursor_state(window, cx);
        let active = shared_cursor(self.store.as_ref(), cursor.read(cx).1, cx);
        let paused = opts.show_pause && state.read(cx).paused;
        let frame = state.update(cx, |playback, _| {
            playback.paused = paused;
            if !paused && active.is_none() {
                playback.snapshot = None;
            }
            playback
                .snapshot
                .get_or_insert_with(|| {
                    Rc::new(Frame::new(std::mem::take(&mut self.datasets), &opts))
                })
                .clone()
        });
        let title = div()
            .id("monitor-title")
            .test_support()
            .flex()
            .items_center()
            .flex_none()
            .max_w(relative(0.6))
            .min_w_0()
            .gap(a.small_gap())
            .children(
                opts.title_icon
                    .map(|icon| icon.render(a.spatial().icon_size_sm())),
            )
            .child(
                a.text(TextRole::Body)
                    .min_w_0()
                    .truncate()
                    .child(self.label.clone()),
            );
        let range = Range::from_values(
            frame
                .lines
                .iter()
                .flat_map(|line| line.points.iter().filter_map(|p| p.value)),
        );
        let chart = figure(
            a,
            self.id.clone(),
            self.label.clone(),
            range.or_else(|| Range::from_values(frame.counts.values().map(|&n| n as f64))),
            false,
        );
        let Some(&start) = frame.times.first() else {
            return chart.child(title).child(empty(a));
        };
        let end = *frame.times.last().unwrap();
        let current = frame.times[cursor_index(&frame.times, active)];
        let card = opts.view == MonitorView::Sparkline;
        let height = self.height.unwrap_or_else(|| match opts.view {
            MonitorView::Sparkline => ChartSize::Small.height(a),
            MonitorView::Inspector => ChartSize::Medium.height(a),
            MonitorView::Activity => ChartSize::Large.height(a),
        });
        let range = match opts.value_domain {
            Some((min, max)) if max > min && min.is_finite() && max.is_finite() => {
                Range { min, max }
            }
            _ => {
                let r = range.unwrap_or(Range { min: 0., max: 1. }).include_zero();
                Range {
                    min: r.min,
                    max: r.max.max(1.),
                }
            }
        };
        let scroll = opts.legend_overflow == LegendOverflow::Scroll;
        let header = div()
            .id("monitor-header")
            .test_support()
            .h(a.spatial().control_height_md())
            .flex_none()
            .flex()
            .min_w_0()
            .w_full()
            .items_center()
            .gap(a.small_gap())
            .child(title);
        let mut legend = div()
            .id("monitor-legend")
            .test_support()
            .flex()
            .flex_1()
            .min_w_0()
            .items_center()
            .gap(a.small_gap())
            .when(scroll, |el| el.overflow_x_scroll())
            .when(!scroll, |el| el.overflow_hidden());
        let reading = |id: usize, icon: Option<IconName>, text: String, value: String| {
            let name = text.clone();
            div()
                .id(("reading", id))
                .min_w_0()
                .flex()
                .items_center()
                .gap(a.small_gap())
                .when(scroll, |el| el.flex_none())
                .when(!scroll, |el| el.overflow_hidden())
                .children(icon.map(|glyph| glyph.render(a.spatial().icon_size_sm())))
                .child(
                    a.text(TextRole::Caption)
                        .min_w_0()
                        .truncate()
                        .child(if icon.is_some() { value } else { text }),
                )
                .tooltip(move |window, cx| Tooltip::new(name.clone()).build(window, cx))
        };
        let mut traces = Vec::new();
        for (idx, line) in frame.lines.iter().enumerate() {
            let roles = SeriesRole::CATEGORICAL;
            let color = a
                .series_color(line.series.unwrap_or(roles[idx % roles.len()]))
                .gpui();
            let value = time_value_at(&line.points, current)
                .map_or_else(|| "—".into(), super::super::plot::number);
            let suffix = if card && frame.lines.len() <= 2 {
                opts.unit.as_ref()
            } else {
                ""
            };
            let label = format!("{} {} {}", line.label, value, suffix);
            legend = legend.child(
                reading(idx, line.icon, label, format!("{} {}", value, suffix)).text_color(color),
            );
            traces.push(Trace {
                color,
                shape: line.shape,
                dashed: line.dashed,
                points: line
                    .points
                    .iter()
                    .map(|p| {
                        p.value
                            .map(|y| (time_fraction(p.timestamp, start, end), range.fraction(y)))
                    })
                    .collect(),
            });
        }
        self.datasets = frame.lines.clone();
        let mut plot = div().w_full().relative().h(height);
        let separate = !frame.counts.is_empty() && opts.placement == CountPlacement::Separate;
        let only = !frame.counts.is_empty() && opts.placement == CountPlacement::Only;
        if !frame.counts.is_empty() {
            let value = frame
                .counts
                .get(&current)
                .map_or_else(|| "—".into(), usize::to_string);
            legend = legend.child(reading(
                frame.lines.len(),
                opts.count_icon,
                format!("{} {}", value, opts.count_label),
                value,
            ));
            self.datasets.push(TimeSeriesDataset::new(
                opts.count_label.clone(),
                frame
                    .counts
                    .iter()
                    .map(|(&x, &n)| TimeSeriesPoint::new(x, n as f64)),
            ));
            if !separate {
                plot = plot.child(
                    matrix(a, frame.clone(), active, !only)
                        .absolute()
                        .top_0()
                        .left_0()
                        .h_full(),
                );
            }
        }
        if !only {
            plot = plot.child(
                drawing(
                    a,
                    !card,
                    Marks::Traces {
                        traces,
                        curve: self.curve,
                        area_baseline: None,
                    },
                )
                .h_full(),
            );
        }
        self.monitor = Some(opts.clone());
        let interaction = self
            .sample_cursor(a, start, end, window, cx, Some(cursor))
            .map(|p| p.0);
        let mut body = div()
            .relative()
            .flex_1()
            .min_w_0()
            .flex()
            .flex_col()
            .gap(a.small_gap())
            .child(plot);
        if separate {
            body = body
                .child(a.text(TextRole::Caption).child(opts.count_label.clone()))
                .child(matrix(a, frame.clone(), active, false).h(height * 0.65));
        }
        body = body.children(interaction);
        if card && frame.lines.len() > 2 {
            legend = legend.child(
                a.text(TextRole::Caption)
                    .flex_none()
                    .child(opts.unit.clone()),
            );
        }
        let mut chart = chart.child(header.child(legend));
        if !card && !only {
            chart = chart
                .child(a.text(TextRole::Caption).child(opts.unit))
                .child(
                    div()
                        .flex()
                        .gap(a.small_gap())
                        .child(axis(a, range).h(height))
                        .child(body),
                );
        } else {
            chart = chart.child(div().flex().child(body));
        }
        if !card {
            chart = chart.child(
                div()
                    .flex()
                    .justify_between()
                    .child(a.text(TextRole::Caption).child((self.format_time)(start)))
                    .child(a.text(TextRole::Caption).child((self.format_time)(end))),
            );
        }
        if opts.show_time || opts.show_age || opts.show_pause {
            let mut footer = div()
                .flex()
                .gap(a.small_gap())
                .items_center()
                .justify_between();
            if opts.show_time {
                footer = footer.child(a.text(TextRole::Caption).child((self.format_time)(current)));
            }
            if opts.show_age {
                let now = opts
                    .now
                    .unwrap_or_else(|| jiff::Timestamp::now().as_millisecond());
                footer = footer.child(
                    a.text(TextRole::Caption)
                        .child(format!("{}s ago", age(now, current))),
                );
                if opts.now.is_none() && !state.read(cx).ticking {
                    state.update(cx, |s, _| s.ticking = true);
                    let weak = state.downgrade();
                    let timer = cx.background_executor().timer(Duration::from_secs(1));
                    window
                        .spawn(cx, async move |cx| {
                            timer.await;
                            let _ = cx.update(|window, cx| {
                                if let Some(state) = weak.upgrade() {
                                    state.update(cx, |s, _| s.ticking = false);
                                    window.refresh();
                                }
                            });
                        })
                        .detach();
                }
            }
            if opts.show_pause {
                let labels = opts
                    .pause_labels
                    .unwrap_or(["Pause".into(), "Resume".into()]);
                footer = footer.child(
                    Button::new(a, (self.id, "pause"), labels[paused as usize].clone()).on_click(
                        move |_, window, cx| {
                            state.update(cx, |s, _| {
                                s.paused = !s.paused;
                                if !s.paused {
                                    s.snapshot = None;
                                }
                            });
                            window.refresh();
                        },
                    ),
                );
            }
            chart = chart.child(footer);
        }
        chart
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn window_limits_the_union_of_lines_and_counts() {
        let lines = || {
            vec![TimeSeriesDataset::new(
                "Mbps",
                (0..60).map(|x| TimeSeriesPoint::new(x, 1.)),
            )]
        };
        let mut opts = MonitorOptions {
            counts: [(2, 3), (60, 5)].into(),
            ..Default::default()
        };
        let frame = Frame::new(lines(), &opts);
        assert_eq!(frame.times, (30..61).collect::<Vec<_>>());
        assert_eq!(frame.counts.len(), 1);
        assert_eq!(time_value_at(&frame.lines[0].points, 60), None);
        opts.placement = CountPlacement::Only;
        assert_eq!(Frame::new(lines(), &opts).times, vec![2, 60]);
        opts.placement = CountPlacement::Off;
        assert_eq!(*Frame::new(lines(), &opts).times.last().unwrap(), 59);
        assert_eq!(age(62_500, 2_000), 60);
        assert_eq!(age(1_000, 2_000), 0);
    }
}
