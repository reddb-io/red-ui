use gpui_kit::{App, SharedString, TextAlign, TextRun, Window};
use gpui_kit::{
    Bounds, Context, InteractiveElement, IntoElement, MouseButton, ParentElement, PathBuilder,
    Pixels, Point, Render, StatefulInteractiveElement, Styled, TestSupportExt, canvas, div, fill,
    point, px, size,
};
use reddb_gpui::Appearance;
use std::{cell::Cell, rc::Rc};

#[derive(Clone, Copy, PartialEq, Eq)]
pub(crate) enum Mark {
    Line,
    Area,
    Bar,
}

#[derive(Default, Clone, Copy)]
pub(crate) struct Interaction {
    pub hover: Option<f64>,
    pub selected: Option<f64>,
    pub range: Option<(f64, f64)>,
    anchor: Option<(f32, f64)>,
}

#[derive(Clone, Copy)]
pub(crate) enum Event {
    Move(f64),
    Leave,
    Down(f32, f64),
    Up(f32, f64),
    Cancel,
}

impl Interaction {
    pub(crate) fn update(&mut self, event: Event) {
        match event {
            Event::Move(value) => self.hover = Some(value),
            Event::Leave => self.hover = None,
            Event::Down(x, value) => self.anchor = Some((x, value)),
            Event::Up(x, value) => {
                if let Some((start, from)) = self.anchor.take() {
                    if (x - start).abs() >= 6. && from != value {
                        self.range = Some((from.min(value), from.max(value)));
                        self.selected = None;
                    } else {
                        self.selected = Some(value);
                        self.range = None;
                    }
                }
            }
            Event::Cancel => self.anchor = None,
        }
    }
}

pub(crate) struct Dataset {
    pub points: Vec<(f64, f64)>,
    pub color: gpui_kit::Hsla,
}

#[derive(Clone, Copy)]
struct Domain {
    x0: f64,
    x1: f64,
    y0: f64,
    y1: f64,
}

impl Domain {
    fn new(data: &[Dataset], mark: Mark) -> Option<Self> {
        let mut result = Self {
            x0: f64::INFINITY,
            x1: f64::NEG_INFINITY,
            y0: f64::INFINITY,
            y1: f64::NEG_INFINITY,
        };
        for &(x, y) in data.iter().flat_map(|data| &data.points) {
            result.x0 = result.x0.min(x);
            result.x1 = result.x1.max(x);
            result.y0 = result.y0.min(y);
            result.y1 = result.y1.max(y);
        }
        if !result.x0.is_finite() || !result.y0.is_finite() {
            return None;
        }
        if mark != Mark::Line {
            result.y0 = result.y0.min(0.);
            result.y1 = result.y1.max(0.);
        }
        if mark == Mark::Bar {
            let slots = data
                .iter()
                .map(|data| data.points.len())
                .max()
                .unwrap_or(1)
                .max(2);
            let padding = ((result.x1 - result.x0) / (slots - 1) as f64).max(1.) / 2.;
            result.x0 -= padding;
            result.x1 += padding;
        }
        Some(result)
    }

    fn x(self, bounds: Bounds<Pixels>, time: f64) -> Pixels {
        bounds.left() + bounds.size.width * relative(time, self.x0, self.x1)
    }

    fn y(self, bounds: Bounds<Pixels>, value: f64) -> Pixels {
        bounds.bottom() - bounds.size.height * relative(value, self.y0, self.y1)
    }

    fn time(self, bounds: Bounds<Pixels>, point: Point<Pixels>) -> f64 {
        let fraction = ((point.x - bounds.left()).as_f32() / bounds.size.width.as_f32().max(1.))
            .clamp(0., 1.) as f64;
        self.x0 + (self.x1 - self.x0) * fraction
    }
}

fn relative(value: f64, initial: f64, end: f64) -> f32 {
    if initial == end {
        0.5
    } else {
        ((value - initial) / (end - initial)) as f32
    }
}

pub(crate) fn color(a: &Appearance, index: usize) -> gpui_kit::Hsla {
    let p = a.palette();
    [
        p.primary.gpui(),
        p.success.gpui(),
        p.muted.gpui(),
        p.danger.gpui(),
        p.ink.gpui(),
    ][index % 5]
}

pub(crate) fn nearest(sorted: &[f64], target: f64) -> Option<f64> {
    let right = sorted.partition_point(|sample| *sample < target);
    let before = right.checked_sub(1).and_then(|left| sorted.get(left));
    let after = sorted.get(right);
    match (before, after) {
        (Some(before), Some(after)) => Some(if target - before <= after - target {
            *before
        } else {
            *after
        }),
        (before, after) => before.or(after).copied(),
    }
}

#[derive(Clone, Copy)]
pub(crate) enum TimeUnit {
    Seconds,
    Milliseconds,
}

impl TimeUnit {
    fn tick(self, time: f64, span: f64) -> String {
        let multiplier = match self {
            Self::Seconds => 1_000.,
            Self::Milliseconds => 1.,
        };
        let format = if span * multiplier >= 86_400_000. {
            "%d/%m %H:%M"
        } else {
            "%H:%M:%S"
        };
        chrono::DateTime::from_timestamp_millis((time * multiplier) as i64)
            .map_or_else(|| format_tick(time), |date| date.format(format).to_string())
    }
}

fn format_tick(value: f64) -> String {
    let text = match value.abs() {
        0. => return "0".into(),
        magnitude if !(0.001..100_000.).contains(&magnitude) => return format!("{value:.1e}"),
        _ => format!("{value:.3}"),
    };
    text.trim_end_matches('0').trim_end_matches('.').to_owned()
}

fn paint_label(
    window: &mut Window,
    cx: &mut App,
    text: &str,
    origin: Point<Pixels>,
    font_size: Pixels,
    color: gpui_kit::Hsla,
    anchor: f32,
) {
    let label = SharedString::from(text.to_owned());
    let line = window.text_system().shape_line(
        label.clone(),
        font_size,
        &[TextRun {
            len: label.len(),
            font: window.text_style().font(),
            color,
            background_color: None,
            underline: None,
            strikethrough: None,
        }],
        None,
    );
    let _ = line.paint(
        origin - point(line.width * anchor, px(0.)),
        font_size * 1.2,
        TextAlign::Left,
        None,
        window,
        cx,
    );
}
pub(crate) fn plot<T: Render + 'static>(
    a: &Appearance,
    id: &'static str,
    data: Vec<Dataset>,
    mark: Mark,
    time_unit: TimeUnit,
    interaction: Interaction,
    update: impl Fn(&mut T, Event, &mut Context<T>) + 'static,
    cx: &Context<T>,
) -> gpui_kit::AnyElement {
    let layout = Rc::new(Cell::new(Bounds::<Pixels>::default()));
    let domain = Domain::new(&data, mark);
    let paint_bounds = layout.clone();
    let border = a.palette().border.gpui();
    let primary = a.palette().primary.gpui();
    let muted = a.palette().muted.gpui();
    let plot = canvas(
        move |bounds, _, _| {
            let plot = Bounds {
                origin: bounds.origin + point(px(56.), px(12.)),
                size: size(
                    (bounds.size.width - px(81.)).max(px(0.)),
                    (bounds.size.height - px(39.)).max(px(0.)),
                ),
            };
            paint_bounds.set(plot);
            plot
        },
        move |_, bounds, window, cx| {
            let Some(domain) = domain else {
                return;
            };
            let mut draw_line = |from: Point<Pixels>, to: Point<Pixels>, color| {
                let mut path = PathBuilder::stroke(px(1.));
                path.move_to(from);
                path.line_to(to);
                if let Ok(path) = path.build() {
                    window.paint_path(path, color);
                }
            };
            for line in 0..=4 {
                let y = bounds.top() + bounds.size.height * (line as f32 / 4.);
                draw_line(point(bounds.left(), y), point(bounds.right(), y), border);
            }
            let tick = px(10.);
            for line in 0..=4 {
                if line != 2 && domain.y0 == domain.y1 {
                    continue;
                }
                let fraction = line as f64 / 4.;
                let y = bounds.top() + bounds.size.height * fraction as f32;
                let value = domain.y1 + (domain.y0 - domain.y1) * fraction;
                let label = format_tick(value);
                paint_label(
                    window,
                    cx,
                    &label,
                    point(bounds.left() - px(6.), y - tick / 2.),
                    tick,
                    muted,
                    1.,
                );
            }
            let ticks = if domain.x0 == domain.x1 || bounds.size.width < px(110.) {
                0
            } else if bounds.size.width < px(260.) {
                2
            } else {
                4
            };
            for index in 0..=ticks {
                let fraction = if ticks == 0 {
                    0.5
                } else {
                    index as f64 / ticks as f64
                };
                let time = domain.x0 + (domain.x1 - domain.x0) * fraction;
                let x = bounds.left() + bounds.size.width * fraction as f32;
                let label = time_unit.tick(time, domain.x1 - domain.x0);
                paint_label(
                    window,
                    cx,
                    &label,
                    point(x, bounds.bottom() + px(6.)),
                    tick,
                    muted,
                    0.5,
                );
            }
            for dataset in &data {
                let Some(&(first, _)) = dataset.points.first() else {
                    continue;
                };
                let x = |time| domain.x(bounds, time);
                let y = |value| domain.y(bounds, value);
                if mark == Mark::Bar {
                    let width =
                        (bounds.size.width * (0.82 / dataset.points.len() as f32)).max(px(1.));
                    for &(time, value) in &dataset.points {
                        let zero = y(0.);
                        let actual = y(value);
                        window.paint_quad(fill(
                            Bounds {
                                origin: point(x(time) - width / 2., actual.min(zero)),
                                size: size(width, (actual - zero).abs()),
                            },
                            dataset.color,
                        ));
                    }
                    continue;
                }
                if mark == Mark::Area {
                    let mut area = PathBuilder::fill();
                    area.move_to(point(x(first), y(0.)));
                    for &(time, value) in &dataset.points {
                        area.line_to(point(x(time), y(value)));
                    }
                    area.line_to(point(x(dataset.points.last().unwrap().0), y(0.)));
                    area.close();
                    if let Ok(path) = area.build() {
                        window.paint_path(path, dataset.color.opacity(0.23));
                    }
                }
                let mut path = PathBuilder::stroke(px(2.));
                for (index, &(time, value)) in dataset.points.iter().enumerate() {
                    let point = point(x(time), y(value));
                    if index == 0 {
                        path.move_to(point);
                    } else {
                        path.line_to(point);
                    }
                    if dataset.points.len() == 1 {
                        path.line_to(gpui_kit::point(point.x + px(4.), point.y));
                    }
                }
                if let Ok(path) = path.build() {
                    window.paint_path(path, dataset.color);
                }
            }
            let range = interaction
                .anchor
                .and_then(|(_, from)| interaction.hover.map(|to| (from.min(to), from.max(to))))
                .or(interaction.range);
            if let Some((from, to)) = range {
                let left = domain.x(bounds, from).max(bounds.left());
                let right = domain.x(bounds, to).min(bounds.right());
                if left < right {
                    window.paint_quad(fill(
                        Bounds {
                            origin: point(left, bounds.top()),
                            size: size(right - left, bounds.size.height),
                        },
                        primary.opacity(0.18),
                    ));
                }
            }
            if let Some(time) = interaction.hover.or(interaction.selected) {
                let x = domain.x(bounds, time);
                if x >= bounds.left() && x <= bounds.right() {
                    window.paint_quad(fill(
                        Bounds {
                            origin: point(x, bounds.top()),
                            size: size(px(1.), bounds.size.height),
                        },
                        muted,
                    ));
                }
            }
        },
    )
    .w_full()
    .h(px(190.));
    let update = Rc::new(update);
    let left = update.clone();
    let movement = update.clone();
    let start = update.clone();
    let cancel = update.clone();
    let hover_layout = layout.clone();
    let start_layout = layout.clone();
    div()
        .id(id)
        .test_support()
        .overflow_hidden()
        .child(plot)
        .on_hover(cx.listener(move |view, over: &bool, _, cx| {
            if !over {
                left(view, Event::Leave, cx);
            }
        }))
        .on_mouse_move(
            cx.listener(move |view, event: &gpui_kit::MouseMoveEvent, _, cx| {
                if let Some(domain) = domain {
                    movement(
                        view,
                        Event::Move(domain.time(hover_layout.get(), event.position)),
                        cx,
                    );
                }
            }),
        )
        .on_mouse_down(
            MouseButton::Left,
            cx.listener(move |view, event: &gpui_kit::MouseDownEvent, _, cx| {
                if let Some(domain) = domain {
                    start(
                        view,
                        Event::Down(
                            event.position.x.as_f32(),
                            domain.time(start_layout.get(), event.position),
                        ),
                        cx,
                    );
                }
            }),
        )
        .on_mouse_up(
            MouseButton::Left,
            cx.listener(move |view, event: &gpui_kit::MouseUpEvent, _, cx| {
                if let Some(domain) = domain {
                    update(
                        view,
                        Event::Up(
                            event.position.x.as_f32(),
                            domain.time(layout.get(), event.position),
                        ),
                        cx,
                    );
                }
            }),
        )
        .on_mouse_up_out(
            MouseButton::Left,
            cx.listener(move |view, _, _, cx| cancel(view, Event::Cancel, cx)),
        )
        .into_any_element()
}
