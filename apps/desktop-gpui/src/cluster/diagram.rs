use super::{Fleet, role_name};
use crate::SqlWorkspace;
use gpui_kit::{
    Bounds, Context, Div, InteractiveElement, MouseButton, ParentElement, PathBuilder, Pixels,
    Point, Styled, TestSupportExt, canvas, div, point, px, relative,
};
use reddb_gpui::{Appearance, ButtonStyle, TextRole};
use std::{cell::Cell, collections::BTreeMap, rc::Rc};

#[derive(Clone, Copy)]
pub(crate) struct Viewport {
    pub(crate) pan: Point<Pixels>,
    pub(crate) scale: f32,
    press: Option<(Point<Pixels>, Point<Pixels>)>,
}

impl Default for Viewport {
    fn default() -> Self {
        Self {
            pan: Point::default(),
            scale: 1.,
            press: None,
        }
    }
}

impl Viewport {
    fn zoom(&mut self, steps: f32, anchor: Point<Pixels>) {
        let scale = (self.scale * 1.15_f32.powf(steps)).clamp(0.5, 3.);
        self.pan = anchor - (anchor - self.pan) * (scale / self.scale);
        self.scale = scale;
    }
}

pub(super) fn render(
    a: &Appearance,
    fleet: &Fleet,
    selected: Option<u64>,
    viewport: &Viewport,
    cx: &Context<SqlWorkspace>,
) -> Div {
    let nodes: Vec<_> = fleet.reachable().collect();
    let edges = fleet.edges();
    let mut levels = Vec::new();
    for replicas in [false, true] {
        let level: Vec<_> = nodes
            .iter()
            .filter_map(|(profile, snapshot)| {
                ((snapshot.replication.role == "replica") == replicas).then_some(profile.id)
            })
            .collect();
        levels.extend(level.chunks(4).map(<[u64]>::to_vec));
    }
    let positions: BTreeMap<_, _> = levels
        .iter()
        .enumerate()
        .flat_map(|(row, ids)| {
            ids.iter()
                .enumerate()
                .map(move |(column, &id)| (id, ((column + 1) as f32 / (ids.len() + 1) as f32, row)))
        })
        .collect();
    let fractions: BTreeMap<_, _> = positions
        .into_iter()
        .map(|(id, (x, row))| {
            let spacing = (levels.len().saturating_sub(1).max(1) as f32 * 0.265).min(0.8);
            let y = if levels.len() > 1 {
                0.5 - spacing / 2. + row as f32 * spacing / (levels.len() - 1) as f32
            } else {
                0.5
            };
            (
                id,
                (
                    0.5 + (x - 0.5) * viewport.scale,
                    0.5 + (y - 0.5) * viewport.scale,
                ),
            )
        })
        .collect();
    let edge_positions = fractions.clone();
    let pan = viewport.pan;
    let layout: Rc<Cell<Bounds<Pixels>>> = Rc::new(Cell::new(Bounds::default()));
    let paint_layout = layout.clone();
    let muted = a.palette().muted.gpui();
    let connected = a.palette().success.gpui();
    let canvas = canvas(
        move |bounds, _, _| paint_layout.set(bounds),
        move |bounds, _, window, _| {
            let at = |(x, y)| {
                point(
                    bounds.left() + bounds.size.width * x,
                    bounds.top() + bounds.size.height * y,
                ) + pan
            };
            for edge in &edges {
                let (Some(&from), Some(&to)) = (
                    edge_positions.get(&edge.primary),
                    edge_positions.get(&edge.replica),
                ) else {
                    continue;
                };
                let from = at(from);
                let to = at(to);
                let color = if edge.lag == Some(0) {
                    connected
                } else {
                    muted
                };
                let delta = to - from;
                let mut path = PathBuilder::stroke(px(2.));
                if edge.lag == Some(0) {
                    path.move_to(from);
                    path.line_to(to);
                } else {
                    for segment in (0..24).step_by(2) {
                        path.move_to(from + delta * (segment as f32 / 24.));
                        path.line_to(from + delta * ((segment + 1) as f32 / 24.));
                    }
                }
                if let Ok(path) = path.build() {
                    window.paint_path(path, color);
                }
            }
        },
    )
    .size_full();

    let controls = div()
        .flex()
        .flex_wrap()
        .items_center()
        .gap(a.spacing().gap())
        .children(
            [("cluster-zoom-out", "−", -1.), ("cluster-zoom-in", "+", 1.)].map(
                |(id, label, steps)| {
                    a.button(id, label, ButtonStyle::Outline, None)
                        .on_click(cx.listener(move |view, _, _, cx| {
                            view.cluster_viewport.zoom(steps, Point::default());
                            cx.notify();
                        }))
                },
            ),
        )
        .child(
            a.button(
                "cluster-reset-view",
                "Centralizar",
                ButtonStyle::Outline,
                None,
            )
            .on_click(cx.listener(|view, _, _, cx| {
                view.cluster_viewport = Viewport::default();
                cx.notify();
            })),
        )
        .child(
            a.text(TextRole::Caption)
                .child(format!("{:.0}%", viewport.scale * 100.)),
        );
    let map = div()
        .id("cluster-diagram")
        .test_support()
        .relative()
        .w_full()
        .h(px(248.))
        .overflow_hidden()
        .on_scroll(
            cx.listener(move |view, event: &gpui_kit::ScrollEvent, _, cx| {
                let delta = event.delta.pixel_delta(px(16.)).y.as_f32();
                if delta != 0. {
                    let center = layout.get().center();
                    view.cluster_viewport
                        .zoom(delta.signum(), event.position - center);
                    cx.stop_propagation();
                    cx.notify();
                }
            }),
        )
        .child(
            div()
                .absolute()
                .inset_0()
                .child(canvas)
                .on_mouse_down(
                    MouseButton::Left,
                    cx.listener(|view, event: &gpui_kit::MouseDownEvent, _, _| {
                        view.cluster_viewport.press =
                            Some((event.position, view.cluster_viewport.pan));
                    }),
                )
                .on_mouse_move(
                    cx.listener(|view, event: &gpui_kit::MouseMoveEvent, _, cx| {
                        if let Some((start, origin)) =
                            view.cluster_viewport.press.filter(|_| event.dragging())
                        {
                            view.cluster_viewport.pan = origin + (event.position - start);
                            cx.notify();
                        }
                    }),
                )
                .on_mouse_up(
                    MouseButton::Left,
                    cx.listener(|view, _, _, _| view.cluster_viewport.press = None),
                )
                .on_mouse_up_out(
                    MouseButton::Left,
                    cx.listener(|view, _, _, _| view.cluster_viewport.press = None),
                ),
        )
        .children(nodes.into_iter().map(|(profile, snapshot)| {
            let id = profile.id;
            let (x, y) = fractions[&id];
            div()
                .absolute()
                .left(relative(x))
                .top(relative(y))
                .ml(pan.x - px(71.))
                .mt(pan.y - px(20.))
                .child(
                    a.button(
                        ("cluster-node", id as usize),
                        profile.name.clone(),
                        ButtonStyle::Segment {
                            selected: selected == Some(id),
                        },
                        None,
                    )
                    .w(px(142.))
                    .on_click(cx.listener(move |view, _, _, cx| {
                        view.select_cluster_profile(id);
                        cx.notify();
                    })),
                )
                .child(
                    a.text(TextRole::Caption)
                        .truncate()
                        .child(role_name(&snapshot.replication.role).to_owned()),
                )
        }));
    a.panel().child(controls).child(map)
}
