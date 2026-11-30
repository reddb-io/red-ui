use super::{data::Graph, graph_groups::Membership};
use crate::SqlWorkspace;
use gpui_kit::{
    Bounds, Context, Corners, InteractiveElement, IntoElement, MouseButton, ParentElement,
    PathBuilder, Pixels, Point, RenderImage, Rgba, StatefulInteractiveElement, Styled,
    TestSupportExt, canvas, div, point, px, size,
};
use reddb_gpui::{Appearance, TextRole};
use std::{
    cell::{Cell, RefCell},
    collections::{BTreeMap, BTreeSet},
    fmt::Write as _,
    rc::Rc,
    sync::Arc,
};

const WIDTH: f32 = 960.;
const HEIGHT: f32 = 300.;
const NODE_RADIUS: f32 = 8.;
pub(super) const DRAW_LIMIT: usize = 350;
pub(super) const EDGE_LIMIT: usize = 1800;

#[derive(Clone, PartialEq, Eq)]
pub(super) enum Selection {
    Node(String),
    Edge(String),
    Community(String),
}

#[derive(Default)]
pub(super) struct ViewState {
    pub selected: Option<Selection>,
    pub hover: Option<Selection>,
    pub pan: Point<Pixels>,
    pub grouped: bool,
    pub bundled: bool,
    pub collapsed: BTreeSet<String>,
    press: Option<Press>,
    image: Rc<RefCell<Option<(String, Arc<RenderImage>)>>>,
}

struct Press {
    origin: Point<Pixels>,
    pan: Point<Pixels>,
    moved: bool,
}

struct Node {
    identity: Selection,
    label: String,
    position: Point<Pixels>,
    color_index: usize,
}
struct Edge {
    identity: Selection,
    from: Point<Pixels>,
    to: Point<Pixels>,
    bend: Point<Pixels>,
}
struct Scene {
    nodes: Vec<Node>,
    edges: Vec<Edge>,
}

impl Scene {
    fn new(graph: &Graph, membership: &Membership, state: &ViewState) -> Self {
        let mut groups = BTreeMap::<_, Vec<_>>::new();
        for id in graph.nodes.keys().take(DRAW_LIMIT) {
            if let Some(group) = membership.get(id) {
                groups.entry(group.as_str()).or_default().push(id.as_str());
            }
        }
        let count = graph.nodes.len().min(DRAW_LIMIT);
        let center = point(px(WIDTH / 2.), px(HEIGHT / 2.));
        let radial = |index, count, rx, ry| orbit(center, index, count, rx, ry);
        let centers: BTreeMap<_, _> = groups
            .keys()
            .enumerate()
            .map(|(index, &group)| {
                let position = radial(index, groups.len(), WIDTH * 0.28, HEIGHT * 0.26);
                (group, (index + 1, position))
            })
            .collect();
        let mut positions = BTreeMap::<_, _>::new();
        let mut nodes = Vec::with_capacity(count);
        for (index, (id, node)) in graph.nodes.iter().take(count).enumerate() {
            let community = membership.get(id).map(String::as_str);
            let group = community.and_then(|name| centers.get(name)).copied();
            let default = radial(index, count, WIDTH * 0.31, HEIGHT * 0.31);
            let position = if let Some(name) = community
                && let Some((color_index, center)) = group
            {
                let members = &groups[name];
                if state.collapsed.contains(name) {
                    positions.insert(id.as_str(), center);
                    if members.first() == Some(&id.as_str()) {
                        nodes.push(Node {
                            identity: Selection::Community(name.to_owned()),
                            label: format!("{name} ({})", members.len()),
                            position: center,
                            color_index,
                        });
                    }
                    continue;
                }
                if state.grouped {
                    let index = members.iter().position(|member| *member == id).unwrap();
                    let spacing = (WIDTH * 0.20 / (groups.len() as f32).sqrt()).clamp(42., 155.);
                    orbit(
                        center,
                        index,
                        members.len(),
                        spacing,
                        (spacing * 0.34).max(24.),
                    )
                } else {
                    default
                }
            } else {
                default
            };
            positions.insert(id.as_str(), position);
            nodes.push(Node {
                identity: Selection::Node(id.clone()),
                label: safe_label(&node.label),
                position,
                color_index: if state.grouped {
                    group.map_or(0, |(color, _)| color)
                } else {
                    0
                },
            });
        }
        let edges = graph
            .edges
            .iter()
            .filter_map(|edge| {
                let from = *positions.get(edge.from.as_str())?;
                let to = *positions.get(edge.to.as_str())?;
                let from_group = membership.get(&edge.from);
                let to_group = membership.get(&edge.to);
                if from_group == to_group
                    && from_group.is_some_and(|group| state.collapsed.contains(group))
                {
                    return None;
                }
                let middle = from + (to - from) * 0.5;
                let hub = |group: Option<&String>, endpoint| {
                    group
                        .and_then(|group| centers.get(group.as_str()))
                        .map_or(endpoint, |(_, center)| *center)
                };
                let bend = if from == to {
                    from + point(px(18.), px(-22.))
                } else if state.bundled {
                    let first = hub(from_group, from);
                    let last = hub(to_group, to);
                    middle + (first + (last - first) * 0.5 - middle) * 0.8
                } else {
                    middle
                };
                Some(Edge {
                    identity: Selection::Edge(edge.id.clone()),
                    from,
                    to,
                    bend,
                })
            })
            .take(EDGE_LIMIT)
            .collect();
        Self { nodes, edges }
    }
    fn hit(&self, frame: Bounds<Pixels>, cursor: Point<Pixels>) -> Option<Selection> {
        if frame.size.width <= px(0.) {
            return None;
        }
        let factor = frame.size.width.as_f32() / WIDTH;
        let cursor = (cursor - frame.origin) * (1. / factor);
        let node = self
            .nodes
            .iter()
            .filter_map(|node| {
                let distance = distance_squared(cursor, node.position);
                (distance <= (node.radius() + 5.).powi(2)).then_some((distance, node))
            })
            .min_by(|(first, _), (second, _)| first.total_cmp(second));
        if let Some((_, node)) = node {
            return Some(node.identity.clone());
        }
        self.edges
            .iter()
            .filter_map(|edge| {
                let distance = distance_to_segment(cursor, edge.from, edge.bend)
                    .min(distance_to_segment(cursor, edge.bend, edge.to));
                (distance <= 49.).then_some((distance, &edge.identity))
            })
            .min_by(|(first, _), (second, _)| first.total_cmp(second))
            .map(|(_, edge)| edge.clone())
    }

    fn svg(&self, a: &Appearance) -> String {
        let ink = hex(a.palette().ink.gpui());
        let muted = hex(a.palette().muted.gpui());
        let mut svg = format!(
            r#"<svg xmlns="http://www.w3.org/2000/svg" width="{WIDTH}" height="{HEIGHT}" viewBox="0 0 {WIDTH} {HEIGHT}">"#
        );
        for edge in &self.edges {
            let (from, bend, to) = (edge.from, edge.bend, edge.to);
            write!(svg, r#"<polyline points="{:.2},{:.2} {:.2},{:.2} {:.2},{:.2}" stroke="{muted}" stroke-width="2" fill="none"/>"#,
                from.x.as_f32(), from.y.as_f32(), bend.x.as_f32(), bend.y.as_f32(), to.x.as_f32(), to.y.as_f32()).unwrap();
        }
        for node in &self.nodes {
            let (x, y) = (node.position.x.as_f32(), node.position.y.as_f32());
            let primary = hex(crate::charts::color(a, node.color_index));
            let radius = node.radius();
            write!(svg, r#"<circle cx="{x:.2}" cy="{y:.2}" r="{radius}" fill="{primary}"/><text x="{x:.2}" y="{:.2}" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="15" fill="{ink}">{}</text>"#,
                y + 25., escaped(&node.label)).unwrap();
        }
        svg.push_str("</svg>");
        svg
    }
}

impl Node {
    fn radius(&self) -> f32 {
        if matches!(self.identity, Selection::Community(_)) {
            NODE_RADIUS * 1.8
        } else {
            NODE_RADIUS
        }
    }
}

fn orbit(center: Point<Pixels>, index: usize, count: usize, rx: f32, ry: f32) -> Point<Pixels> {
    if count <= 1 {
        return center;
    }
    let theta = index as f32 / count as f32 * std::f32::consts::TAU;
    center + point(px(rx * theta.cos()), px(ry * theta.sin()))
}

fn keyboard(state: &mut ViewState, scene: &Scene, key: &str) -> bool {
    match key {
        "escape" => {
            state.selected = None;
            state.hover = None;
        }
        "left" | "up" | "right" | "down" | "home" | "end" => {
            if scene.nodes.is_empty() {
                return false;
            }
            let last = scene.nodes.len() - 1;
            let current = scene
                .nodes
                .iter()
                .position(|node| Some(&node.identity) == state.selected.as_ref());
            let index = match key {
                "left" | "up" => current.map_or(last, |index| index.checked_sub(1).unwrap_or(last)),
                "home" => 0,
                "end" => last,
                _ => current.map_or(0, |index| (index + 1) % scene.nodes.len()),
            };
            state.selected = Some(scene.nodes[index].identity.clone());
            state.hover = None;
        }
        "enter" | "space" => {
            let Some(Selection::Community(group)) = &state.selected else {
                return false;
            };
            state.collapsed.remove(group);
            state.selected = None;
        }
        _ => return false,
    }
    true
}
fn safe_label(label: &str) -> String {
    label
        .chars()
        .filter(|ch| !ch.is_control())
        .take(40)
        .collect()
}
fn hex(color: gpui_kit::Hsla) -> String {
    let color: Rgba = color.into();
    let channel = |value: f32| (value * 255.).round() as u8;
    format!(
        "#{:02x}{:02x}{:02x}",
        channel(color.r),
        channel(color.g),
        channel(color.b)
    )
}

fn escaped(text: &str) -> String {
    text.chars()
        .filter(|ch| !ch.is_control())
        .fold(String::new(), |mut out, ch| {
            match ch {
                '&' => out.push_str("&amp;"),
                '<' => out.push_str("&lt;"),
                '>' => out.push_str("&gt;"),
                _ => out.push(ch),
            }
            out
        })
}

fn distance_squared(a: Point<Pixels>, b: Point<Pixels>) -> f32 {
    let offset = a - b;
    offset.x.as_f32().powi(2) + offset.y.as_f32().powi(2)
}

fn distance_to_segment(cursor: Point<Pixels>, from: Point<Pixels>, to: Point<Pixels>) -> f32 {
    let line = to - from;
    let offset = cursor - from;
    let length = distance_squared(from, to);
    if length == 0. {
        return distance_squared(cursor, from);
    }
    let fraction =
        (offset.x.as_f32() * line.x.as_f32() + offset.y.as_f32() * line.y.as_f32()) / length;
    distance_squared(cursor, from + line * fraction.clamp(0., 1.))
}

fn frame(bounds: Bounds<Pixels>, pan: Point<Pixels>, zoom: i8) -> Bounds<Pixels> {
    let scale = (bounds.size.width.as_f32() / WIDTH).min(bounds.size.height.as_f32() / HEIGHT)
        * 1.15_f32.powi(zoom as i32);
    let dims = size(px(WIDTH * scale), px(HEIGHT * scale));
    Bounds {
        origin: bounds.center() + pan - point(dims.width / 2., dims.height / 2.),
        size: dims,
    }
}

#[cfg(feature = "visual-check")]
pub(super) fn test_geometry(
    graph: &Graph,
    bounds: Bounds<Pixels>,
) -> (Point<Pixels>, Point<Pixels>) {
    let scene = Scene::new(graph, &Membership::new(), &ViewState::default());
    let frame = frame(bounds, Point::default(), 0);
    let offset =
        |position| frame.origin - bounds.origin + position * (frame.size.width.as_f32() / WIDTH);
    (offset(scene.nodes[0].position), offset(scene.edges[0].bend))
}

#[cfg(feature = "visual-check")]
pub(super) fn test_presentation(graph: &Graph, state: &ViewState) -> (usize, usize, bool) {
    let groups = super::graph_groups::detect(graph, DRAW_LIMIT, EDGE_LIMIT);
    let scene = Scene::new(graph, &groups, state);
    let bundled = scene
        .edges
        .iter()
        .any(|edge| edge.bend != edge.from + (edge.to - edge.from) * 0.5);
    (scene.nodes.len(), scene.edges.len(), bundled)
}
#[cfg(feature = "visual-check")]
pub(super) fn test_community_offset(
    graph: &Graph,
    state: &ViewState,
    bounds: Bounds<Pixels>,
) -> Point<Pixels> {
    let groups = super::graph_groups::detect(graph, DRAW_LIMIT, EDGE_LIMIT);
    let scene = Scene::new(graph, &groups, state);
    let frame = frame(bounds, state.pan, 0);
    let node = scene
        .nodes
        .iter()
        .find(|node| matches!(node.identity, Selection::Community(_)))
        .unwrap();
    frame.origin - bounds.origin + node.position * (frame.size.width.as_f32() / WIDTH)
}
#[cfg(feature = "visual-check")]
impl ViewState {
    pub(super) fn svg_image_size(&self) -> Option<gpui_kit::Size<gpui_kit::DevicePixels>> {
        Some(self.image.borrow().as_ref()?.1.size(0))
    }
}
pub(super) fn render(
    a: &Appearance,
    graph: &Graph,
    doc: &crate::document::SqlDocument,
    membership: &Membership,
    svg: bool,
    cx: &mut Context<SqlWorkspace>,
) -> impl IntoElement {
    let state = &doc.specialized.graph_view;
    let zoom = doc.specialized.graph_zoom;
    let buttons = doc.specialized.graph_offset;
    let pan = state.pan + point(px(buttons.0 as f32 * 20.), px(buttons.1 as f32 * 12.));
    let scene = Rc::new(Scene::new(graph, membership, state));
    let geometry = Rc::new(Cell::new(Bounds::<Pixels>::default()));
    let image = svg.then(|| scene.svg(a)).map(|source| {
        let mut cache = state.image.borrow_mut();
        if let Some((cached, image)) = cache.as_ref()
            && *cached == source
        {
            return Ok(image.clone());
        }
        let image = cx
            .svg_renderer()
            .render_single_frame(source.as_bytes(), 2.)
            .map_err(|error| error.to_string())?;
        *cache = Some((source, image.clone()));
        Ok::<_, String>(image)
    });
    let error = image
        .as_ref()
        .and_then(|image| image.as_ref().err())
        .cloned();
    let focused = state.selected.clone().or_else(|| state.hover.clone());
    let appearance = a.clone();
    let muted = a.palette().muted.gpui();
    let ink = a.palette().ink.gpui();
    let draw = scene.clone();
    let layout = geometry.clone();
    let painted = canvas(
        move |bounds, _, _| {
            let frame = frame(bounds, pan, zoom);
            layout.set(frame);
            frame
        },
        move |bounds, frame, window, _| {
            let factor = frame.size.width.as_f32() / WIDTH;
            let position = |local: Point<Pixels>| frame.origin + local * factor;
            if let Some(Ok(image)) = &image {
                let _ =
                    window.paint_image(bounds, frame, Corners::default(), image.clone(), 0, false);
            }
            for edge in &draw.edges {
                let active = focused.as_ref() == Some(&edge.identity);
                if image.is_some() && !active {
                    continue;
                }
                let mut path = PathBuilder::stroke(px(if active { 4. } else { 1.5 }));
                path.move_to(position(edge.from));
                path.line_to(position(edge.bend));
                path.line_to(position(edge.to));
                if let Ok(path) = path.build() {
                    window.paint_path(path, if active { ink } else { muted });
                }
            }
            for node in &draw.nodes {
                let active = focused.as_ref() == Some(&node.identity);
                if image.is_some() && !active {
                    continue;
                }
                let at = position(node.position);
                let radius = (node.radius() * factor).max(4.);
                let mut path = PathBuilder::stroke(px(if active {
                    2. * radius + 4.
                } else {
                    2. * radius
                }));
                path.move_to(at - point(px(0.1), px(0.)));
                path.line_to(at + point(px(0.1), px(0.)));
                if let Ok(path) = path.build() {
                    window.paint_path(
                        path,
                        if active {
                            ink
                        } else {
                            crate::charts::color(&appearance, node.color_index)
                        },
                    );
                }
            }
        },
    )
    .w_full()
    .h(px(210.));
    let hover_scene = scene.clone();
    let keyboard_scene = scene.clone();
    let focus = doc
        .graph_controls
        .as_ref()
        .map(|controls| controls.focus.clone());
    let viewport = div()
        .id(if svg { "graph-svg" } else { "graph-canvas" })
        .test_support();
    let viewport = if let Some(handle) = &focus {
        viewport
            .track_focus(handle)
            .border_color(a.palette().primary.gpui())
            .focus_visible(|style| style.border_1())
    } else {
        viewport
    };
    let hover_geometry = geometry.clone();
    div()
        .flex()
        .flex_col()
        .children(error.map(|error| {
            a.text(TextRole::Body)
                .child(format!("Não foi possível exibir o SVG. {error}"))
        }))
        .child(
            viewport
                .on_key_down(
                    cx.listener(move |view, event: &gpui_kit::KeyDownEvent, _, cx| {
                        if let Some(doc) = view.active_document_mut()
                            && keyboard(
                                &mut doc.specialized.graph_view,
                                &keyboard_scene,
                                event.keystroke.key.as_str(),
                            )
                        {
                            cx.stop_propagation();
                            cx.notify();
                        }
                    }),
                )
                .overflow_hidden()
                .child(painted)
                .on_hover(cx.listener(|view, over: &bool, _, cx| {
                    if !over
                        && let Some(doc) = view.active_document_mut()
                        && doc.specialized.graph_view.hover.take().is_some()
                    {
                        cx.notify();
                    }
                }))
                .on_mouse_down(
                    MouseButton::Left,
                    cx.listener(move |view, event: &gpui_kit::MouseDownEvent, window, cx| {
                        if let Some(focus) = &focus {
                            focus.focus(window, cx);
                        }
                        if let Some(doc) = view.active_document_mut() {
                            let state = &mut doc.specialized.graph_view;
                            state.press = Some(Press {
                                origin: event.position,
                                pan: state.pan,
                                moved: false,
                            });
                            cx.stop_propagation();
                        }
                    }),
                )
                .on_mouse_move(
                    cx.listener(move |view, event: &gpui_kit::MouseMoveEvent, _, cx| {
                        if let Some(doc) = view.active_document_mut() {
                            let state = &mut doc.specialized.graph_view;
                            if let Some(press) = state.press.as_mut().filter(|_| event.dragging()) {
                                press.moved |=
                                    distance_squared(press.origin, event.position) >= 16.;
                                if press.moved {
                                    state.pan = press.pan + (event.position - press.origin);
                                    state.hover = None;
                                    cx.notify();
                                }
                            } else {
                                let hit = hover_scene.hit(hover_geometry.get(), event.position);
                                if hit != state.hover {
                                    state.hover = hit;
                                    cx.notify();
                                }
                            }
                        }
                    }),
                )
                .on_mouse_up(
                    MouseButton::Left,
                    cx.listener(move |view, event: &gpui_kit::MouseUpEvent, _, cx| {
                        if let Some(doc) = view.active_document_mut() {
                            let state = &mut doc.specialized.graph_view;
                            if state.press.take().is_some_and(|press| !press.moved) {
                                match scene.hit(geometry.get(), event.position) {
                                    Some(Selection::Community(group)) => {
                                        state.collapsed.remove(&group);
                                        state.selected = None;
                                        state.hover = None;
                                    }
                                    hit => state.selected = hit,
                                }
                                cx.notify();
                            }
                        }
                    }),
                )
                .on_mouse_up_out(
                    MouseButton::Left,
                    cx.listener(|view, _, _, _| {
                        if let Some(doc) = view.active_document_mut() {
                            doc.specialized.graph_view.press = None;
                        }
                    }),
                )
                .on_scroll(
                    cx.listener(move |view, event: &gpui_kit::ScrollEvent, _, cx| {
                        let delta = event.delta.pixel_delta(px(16.)).y.as_f32();
                        if let Some(doc) = view.active_document_mut()
                            && delta != 0.
                        {
                            let next = (doc.specialized.graph_zoom
                                + if delta > 0. { 1 } else { -1 })
                            .clamp(-6, 8);
                            if doc.specialized.graph_zoom != next {
                                doc.specialized.graph_zoom = next;
                                cx.notify();
                            }
                            cx.stop_propagation();
                        }
                    }),
                ),
        )
}
