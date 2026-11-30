#[cfg(feature = "visual-check")]
pub(crate) mod capture;
mod data;
mod event_series;
pub(crate) use data::diff_fields;
mod graph_groups;
mod graph_plot;
mod operation;
mod plots;

use crate::{SqlWorkspace, document::SqlDocument, query::QueryResult, renderers::Renderer};
use gpui_kit::component::Disableable;
use gpui_kit::{
    AnyElement, Context, Div, ElementId, InteractiveElement, IntoElement, ParentElement,
    StatefulInteractiveElement, Styled, TestSupportExt, div, px,
};
use operation::Operation;
use reddb_gpui::{Appearance, ButtonStyle, TextRole};
use serde_json::Value;
use std::collections::{BTreeMap, BTreeSet};

#[derive(Default)]
pub(crate) struct State {
    series: Option<String>,
    sample: Option<usize>,
    series_values: bool,
    series_bucket_ms: Option<i64>,
    series_bucket: Option<i64>,
    series_chart: crate::charts::Interaction,
    graph_table: bool,
    graph_zoom: i8,
    graph_offset: (i8, i8),
    hidden_graph_kinds: BTreeSet<String>,
    graph_view: graph_plot::ViewState,
    diff_kind: Option<String>,
    unchanged: bool,
    loading: bool,
    operation: Option<(Operation, Result<QueryResult, String>)>,
}

impl State {
    pub(crate) fn clear_graph_selection(&mut self) {
        self.graph_view.selected = None;
        self.graph_view.hover = None;
        self.graph_view.collapsed.clear();
    }
}
pub(crate) fn detect(result: &QueryResult) -> Option<Renderer> {
    use data::{AFTER, BEFORE, CHANGE, PAYLOAD, TIME, has};
    let kind = ["kind", "red_kind", "red_entity_type"];
    if !result.graph_records.is_empty()
        || (0..result.records.len()).any(|row| {
            matches!(
                data::cell(result, row, &kind).and_then(Value::as_str),
                Some("node" | "edge" | "graph_node" | "graph_edge")
            )
        })
    {
        return Some(Renderer::Graph);
    }
    if has(result, CHANGE) && (has(result, BEFORE) || has(result, AFTER)) {
        return Some(Renderer::Diff);
    }
    if has(result, &["message_id"]) && has(result, PAYLOAD) {
        return Some(Renderer::Queue);
    }
    if has(result, TIME)
        && (has(result, &["metric"]) && has(result, &["value"]) || has(result, &["bucket"]))
    {
        return Some(Renderer::Series);
    }
    if has(
        result,
        &[
            "vector_score",
            "vector_similarity",
            "vector_distance",
            "vector_dimension",
        ],
    ) || (0..result.records.len())
        .any(|row| data::cell(result, row, &kind).and_then(Value::as_str) == Some("vector"))
    {
        return Some(Renderer::Vector);
    }
    if has(result, &["precision"]) && has(result, &["memory_bytes"])
        || has(result, &["metric", "stat"]) && has(result, &["value", "unit"])
    {
        return Some(Renderer::Stats);
    }
    None
}

pub(crate) fn render(
    a: &Appearance,
    doc: &SqlDocument,
    result: &QueryResult,
    renderer: Renderer,
    cx: &mut Context<SqlWorkspace>,
) -> AnyElement {
    let Some(grid) = doc.grid() else {
        return div().into_any_element();
    };
    let rows = grid.visible_rows();
    let content = match renderer {
        Renderer::Series => event_series::render(a, doc, result, rows, cx),
        Renderer::Queue => queue(a, doc, result, rows, cx),
        Renderer::Graph | Renderer::GraphSvg => {
            graph(a, doc, result, rows, renderer == Renderer::GraphSvg, cx)
        }
        Renderer::Vector => vectors(a, doc, result, rows, cx),
        Renderer::Stats => stats(a, doc, result, rows, cx),
        Renderer::Diff => diffs(a, doc, result, rows, cx),
        _ => div(),
    };
    div()
        .id("specialized-view")
        .test_support()
        .flex_1()
        .min_h_0()
        .overflow_y_scroll()
        .child(
            div()
                .flex()
                .flex_col()
                .gap(a.spacing().gap())
                .p(a.spacing().gap())
                .child(a.text(TextRole::Heading).child(renderer.label()))
                .children(
                    doc.specialized
                        .loading
                        .then(|| a.text(TextRole::Caption).child("Consultando o RedDB…")),
                )
                .children(
                    doc.specialized
                        .operation
                        .as_ref()
                        .and_then(|(_, result)| result.as_ref().err())
                        .map(|error| {
                            a.text(TextRole::Body)
                                .text_color(a.palette().danger.gpui())
                                .child(error.clone())
                        }),
                )
                .child(content),
        )
        .into_any_element()
}

fn stack(a: &Appearance) -> Div {
    div().flex().flex_col().gap(a.spacing().gap())
}
fn row(a: &Appearance) -> Div {
    div()
        .flex()
        .flex_wrap()
        .items_center()
        .gap(a.spacing().gap())
}

fn detail(
    a: &Appearance,
    id: impl Into<ElementId>,
    title: String,
    value: Value,
    cx: &Context<SqlWorkspace>,
) -> gpui_kit::component::button::Button {
    a.button(id, title.clone(), ButtonStyle::Outline, None)
        .on_click(cx.listener(move |view, _, window, cx| {
            view.open_inspector(title.clone(), value.clone(), window, cx);
        }))
}

fn queue(
    a: &Appearance,
    doc: &SqlDocument,
    result: &QueryResult,
    rows: &[usize],
    cx: &mut Context<SqlWorkspace>,
) -> Div {
    let mut states = BTreeMap::<String, usize>::new();
    for &index in rows {
        let state = data::cell(result, index, &["state", "status", "delivery_state"])
            .map_or_else(|| "Estado indisponível".into(), data::text);
        *states.entry(state).or_default() += 1;
    }
    let page = page(a, doc, rows.len(), cx);
    let messages = rows.iter().skip(page.0).take(PAGE).map(|&index| {
        let id = data::cell(result, index, &["message_id", "id", "rid"])
            .map_or_else(|| (index + 1).to_string(), data::text);
        let message = data::json_value(data::cell(result, index, data::PAYLOAD));
        let event = message
            .get("op")
            .and_then(Value::as_str)
            .zip(message.get("collection").and_then(Value::as_str));
        let subtitle = ["state", "consumer", "lease_owner", "dlq", "dlc", "attempts"]
            .into_iter()
            .filter_map(|name| {
                data::cell(result, index, &[name])
                    .map(|value| format!("{name} {}", data::text(value)))
            })
            .collect::<Vec<_>>()
            .join(" · ");
        a.panel()
            .p(a.spacing().gap())
            .child(a.text(TextRole::Heading).child(format!("Mensagem {id}")))
            .children(event.map(|(op, collection)| {
                a.text(TextRole::Caption)
                    .child(format!("{op} · {collection}"))
            }))
            .children((!subtitle.is_empty()).then(|| a.text(TextRole::Caption).child(subtitle)))
            .child(
                a.text(TextRole::Code)
                    .truncate()
                    .child(data::text(&message)),
            )
            .child(
                row(a)
                    .child(detail(
                        a,
                        ("queue-message", index),
                        "Inspecionar mensagem".into(),
                        message,
                        cx,
                    ))
                    .child(detail(
                        a,
                        ("queue-metadata", index),
                        "Metadados".into(),
                        data::row_object(result, index),
                        cx,
                    )),
            )
    });
    let controls = row(a).children(doc.collection.as_ref().map(|_| {
        row(a)
            .child(operation::button(
                a,
                "queue-enqueue",
                doc,
                Operation::Enqueue,
                cx,
            ))
            .child(operation::button(
                a,
                "queue-length",
                doc,
                Operation::QueueLength,
                cx,
            ))
            .child(operation::button(
                a,
                "queue-pending",
                doc,
                Operation::QueuePending,
                cx,
            ))
            .child(operation::button(
                a,
                "queue-read",
                doc,
                Operation::QueueRead,
                cx,
            ))
            .child(operation::button(
                a,
                "queue-ack",
                doc,
                Operation::QueueAck,
                cx,
            ))
            .child(operation::button(
                a,
                "queue-nack",
                doc,
                Operation::QueueNack,
                cx,
            ))
    }));
    stack(a)
        .child(controls)
        .children(doc.specialized.operation.as_ref().and_then(|(op, result)| {
            result
                .as_ref()
                .ok()
                .map(|result| operation_rows(a, *op, result, cx))
        }))
        .child(
            row(a)
                .child(
                    a.text(TextRole::Caption)
                        .child(format!("{} mensagens na prévia", rows.len())),
                )
                .children(states.into_iter().map(|(state, count)| {
                    a.text(TextRole::Caption)
                        .child(format!("{state} · {count}"))
                })),
        )
        .child(page.1)
        .children(messages)
}

fn vectors(
    a: &Appearance,
    doc: &SqlDocument,
    result: &QueryResult,
    rows: &[usize],
    cx: &mut Context<SqlWorkspace>,
) -> Div {
    let searched = doc.specialized.operation.as_ref().and_then(|(op, result)| {
        matches!(op, Operation::Vector | Operation::TextVector)
            .then_some(result.as_ref().ok())
            .flatten()
    });
    let search_rows;
    let (result, rows) = if let Some(search) = searched {
        search_rows = (0..search.records.len()).collect::<Vec<_>>();
        (search, search_rows.as_slice())
    } else {
        (result, rows)
    };
    let (start, pagination) = page(a, doc, rows.len(), cx);
    let records = rows.iter().skip(start).take(PAGE).map(|&index| {
        let raw = data::row_object(result, index);
        let vector = data::cell(
            result,
            index,
            &["dense", "vector", "embedding", "embeddings"],
        )
        .and_then(Value::as_array);
        let dimension = vector.map(|vec| vec.len() as u64).or_else(|| {
            data::cell(result, index, &["dimension", "vector_dimension"]).and_then(Value::as_u64)
        });
        let score = data::cell(
            result,
            index,
            &["score", "vector_score", "similarity", "distance"],
        )
        .map(data::text);
        let title = data::cell(
            result,
            index,
            &["content", "label", "name", "id", "entity_id", "rid"],
        )
        .map_or_else(|| format!("Vetor {}", index + 1), data::text);
        a.panel()
            .p(a.spacing().gap())
            .child(a.text(TextRole::Heading).truncate().child(title))
            .child(
                row(a)
                    .children(dimension.map(|dimension| {
                        a.text(TextRole::Caption)
                            .child(format!("{dimension} dimensões"))
                    }))
                    .children(score.map(|score| {
                        a.text(TextRole::Caption)
                            .child(format!("Escore ou distância · {score}"))
                    })),
            )
            .children(vector.map(|vec| {
                plots::line(
                    a,
                    vec![
                        vec.iter()
                            .enumerate()
                            .filter_map(|(i, v)| data::number(v).map(|v| (i as f64, v)))
                            .collect(),
                    ],
                )
            }))
            .child(detail(
                a,
                ("vector-record", index),
                "Metadados do vetor".into(),
                raw,
                cx,
            ))
    });
    stack(a)
        .children(doc.collection.as_ref().map(|_| {
            row(a)
                .child(operation::button(
                    a,
                    "vector-search",
                    doc,
                    Operation::Vector,
                    cx,
                ))
                .child(operation::button(
                    a,
                    "vector-text-search",
                    doc,
                    Operation::TextVector,
                    cx,
                ))
        }))
        .child(a.text(TextRole::Caption).child(format!(
            "{} · {} vetores",
            if searched.is_some() {
                "Resultados da busca"
            } else {
                "Prévia"
            },
            rows.len()
        )))
        .child(pagination)
        .children(records)
}

fn apply_graph_filters(
    graph: &mut data::Graph,
    hidden: &BTreeSet<String>,
    filter: &str,
    limit: usize,
) {
    if hidden.is_empty() && filter.is_empty() && limit >= graph.nodes.len() {
        return;
    }
    let mut matched = 0;
    graph.nodes.retain(|id, node| {
        let kind = if node.kind.is_empty() {
            "node"
        } else {
            &node.kind
        };
        if matched == limit || hidden.contains(kind) {
            return false;
        }
        if !filter.is_empty()
            && !node.label.to_lowercase().contains(filter)
            && !id.to_lowercase().contains(filter)
        {
            return false;
        }
        matched += 1;
        true
    });
    graph
        .edges
        .retain(|edge| graph.nodes.contains_key(&edge.from) && graph.nodes.contains_key(&edge.to));
}
fn graph(
    a: &Appearance,
    doc: &SqlDocument,
    result: &QueryResult,
    rows: &[usize],
    initial_svg: bool,
    cx: &mut Context<SqlWorkspace>,
) -> Div {
    let mut graph = data::graph(result, rows);
    let zoom = doc.specialized.graph_zoom;
    let mode = doc.specialized.graph_table;
    let offset = doc.specialized.graph_offset;
    let svg = initial_svg;
    let types: BTreeSet<_> = graph
        .nodes
        .values()
        .map(|node| {
            if node.kind.is_empty() {
                "node".to_owned()
            } else {
                node.kind.clone()
            }
        })
        .collect();
    let (filter, limit) = doc.graph_controls.as_ref().map_or_else(
        || (String::new(), graph_plot::DRAW_LIMIT),
        |options| {
            (
                options.filter.read(cx).value().trim().to_lowercase(),
                options
                    .limit
                    .read(cx)
                    .value()
                    .trim()
                    .parse::<usize>()
                    .unwrap_or(graph_plot::DRAW_LIMIT)
                    .clamp(1, 25_000),
            )
        },
    );
    apply_graph_filters(
        &mut graph,
        &doc.specialized.hidden_graph_kinds,
        &filter,
        limit,
    );
    let type_buttons = row(a)
        .children(doc.graph_controls.as_ref().map(|options| {
            row(a)
                .child(div().w(px(145.)).child(a.field(
                    "graph-filter",
                    &options.filter,
                    "Filtrar nós",
                )))
                .child(div().w(px(68.)).child(a.field(
                    "graph-limit",
                    &options.limit,
                    "Limite de nós",
                )))
        }))
        .children(
            std::iter::once(None)
                .chain(types.into_iter().map(Some))
                .enumerate()
                .map(|(i, selected)| {
                    let label = selected.as_deref().unwrap_or("Todos os tipos").to_owned();
                    let hidden = &doc.specialized.hidden_graph_kinds;
                    let shown = selected
                        .as_ref()
                        .map_or_else(|| hidden.is_empty(), |kind| !hidden.contains(kind));
                    a.button(
                        ("graph-type", i),
                        label,
                        ButtonStyle::Segment { selected: shown },
                        None,
                    )
                    .on_click(cx.listener(move |view, _, _, cx| {
                        if let Some(doc) = view.active_document_mut() {
                            let hidden = &mut doc.specialized.hidden_graph_kinds;
                            if let Some(kind) = &selected {
                                if !hidden.remove(kind) {
                                    hidden.insert(kind.clone());
                                }
                            } else {
                                hidden.clear();
                            }
                            doc.specialized.clear_graph_selection();
                            doc.result_page = 0;
                            cx.notify();
                        }
                    }))
                }),
        );
    let mut panel = stack(a)
        .child(
            row(a)
                .child(operation::button(
                    a,
                    "graph-neighbors",
                    doc,
                    Operation::Neighbors,
                    cx,
                ))
                .child(operation::button(a, "graph-path", doc, Operation::Path, cx))
                .child(operation::button(
                    a,
                    "graph-centrality",
                    doc,
                    Operation::Centrality,
                    cx,
                )),
        )
        .children(doc.specialized.operation.as_ref().and_then(|(op, result)| {
            result
                .as_ref()
                .ok()
                .map(|result| operation_rows(a, *op, result, cx))
        }))
        .child(
            row(a)
                .child(a.text(TextRole::Caption).child(format!(
                    "{} nós · {} relações",
                    graph.nodes.len(),
                    graph.edges.len()
                )))
                .children(
                    [
                        ("graph-mode-canvas", "Diagrama", false),
                        ("graph-mode-svg", "SVG", true),
                    ]
                    .map(|(id, label, next)| {
                        a.button(
                            id,
                            label,
                            ButtonStyle::Segment {
                                selected: !mode && svg == next,
                            },
                            None,
                        )
                        .on_click(cx.listener(move |view, _, _, cx| {
                            if let Some(doc) = view.active_document_mut() {
                                doc.specialized.graph_table = false;
                                doc.renderer = Some(if next {
                                    Renderer::GraphSvg
                                } else {
                                    Renderer::Graph
                                });
                                view.schedule_persistence(cx);
                                cx.notify();
                            }
                        }))
                    }),
                )
                .child(
                    a.button(
                        "graph-view",
                        if mode {
                            "Mostrar diagrama"
                        } else {
                            "Mostrar lista"
                        },
                        ButtonStyle::Outline,
                        None,
                    )
                    .on_click(cx.listener(move |view, _, _, cx| {
                        if let Some(doc) = view.active_document_mut() {
                            doc.specialized.graph_table = !mode;
                            cx.notify();
                        }
                    })),
                )
                .children((!mode).then(|| {
                    row(a).children(
                        [
                            ("graph-zoom-out", "−", (zoom - 1).max(-4)),
                            ("graph-zoom-in", "+", (zoom + 1).min(3)),
                        ]
                        .map(|(id, label, level)| {
                            a.button(id, label, ButtonStyle::Outline, None)
                                .disabled(level == zoom)
                                .on_click(cx.listener(move |view, _, _, cx| {
                                    if let Some(doc) = view.active_document_mut() {
                                        doc.specialized.graph_zoom = level;
                                        cx.notify();
                                    }
                                }))
                        }),
                    )
                })),
        );
    panel = panel.child(type_buttons);
    let membership = (!mode)
        .then(|| graph_groups::detect(&graph, graph_plot::DRAW_LIMIT, graph_plot::EDGE_LIMIT))
        .unwrap_or_default();
    if !mode && !graph.nodes.is_empty() {
        let pan = row(a)
            .children(
                [
                    ("graph-pan-left", "Mover à esquerda", (-1, 0)),
                    ("graph-pan-right", "Mover à direita", (1, 0)),
                    ("graph-pan-up", "Mover para cima", (0, -1)),
                    ("graph-pan-down", "Mover para baixo", (0, 1)),
                ]
                .map(|(id, label, step)| {
                    let next = (
                        (offset.0 + step.0).clamp(-6, 6),
                        (offset.1 + step.1).clamp(-6, 6),
                    );
                    a.button(id, label, ButtonStyle::Outline, None)
                        .disabled(next == offset)
                        .on_click(cx.listener(move |view, _, _, cx| {
                            if let Some(doc) = view.active_document_mut() {
                                doc.specialized.graph_offset = next;
                                cx.notify();
                            }
                        }))
                }),
            )
            .child(
                a.button("graph-reset-pan", "Centralizar", ButtonStyle::Outline, None)
                    .on_click(cx.listener(|view, _, _, cx| {
                        if let Some(doc) = view.active_document_mut() {
                            doc.specialized.graph_offset = (0, 0);
                            doc.specialized.graph_zoom = 0;
                            doc.specialized.graph_view.pan = gpui_kit::Point::default();
                            cx.notify();
                        }
                    })),
            );
        let group_controls = graph_group_controls(a, &membership, &doc.specialized.graph_view, cx);
        panel = panel.child(row(a).child(pan).child(group_controls)).child(
            a.panel()
                .p(a.spacing().gap())
                .overflow_hidden()
                .child(graph_plot::render(a, &graph, doc, &membership, svg, cx)),
        );
        if graph.nodes.len() > graph_plot::DRAW_LIMIT {
            panel = panel.child(a.text(TextRole::Caption).child(format!(
                "{} nós no diagrama. A lista contém todos os nós carregados.",
                graph_plot::DRAW_LIMIT
            )));
        }
    }
    panel = panel.children(graph_details(a, doc, &graph, &membership, cx));
    let (start, pagination) = page(a, doc, graph.nodes.len() + graph.edges.len(), cx);
    let nodes = graph
        .nodes
        .iter()
        .enumerate()
        .map(|(i, (id, node))| {
            let label = format!("{} · {} · {id}", node.label, node.kind);
            detail(a, ("graph-node", i), label, node.data.clone(), cx)
        })
        .collect::<Vec<_>>();
    let edges = graph.edges.iter().enumerate().map(|(i, edge)| {
        let from = graph
            .nodes
            .get(&edge.from)
            .map_or(edge.from.as_str(), |node| &node.label);
        let to = graph
            .nodes
            .get(&edge.to)
            .map_or(edge.to.as_str(), |node| &node.label);
        detail(
            a,
            ("graph-edge", i),
            format!("{from} → {to} · {}", edge.label),
            edge.data.clone(),
            cx,
        )
    });
    panel
        .child(pagination)
        .child(row(a).children(nodes.into_iter().chain(edges).skip(start).take(PAGE)))
}

fn graph_details(
    a: &Appearance,
    doc: &SqlDocument,
    graph: &data::Graph,
    membership: &graph_groups::Membership,
    cx: &mut Context<SqlWorkspace>,
) -> Option<Div> {
    let view = &doc.specialized.graph_view;
    let selection = view.selected.as_ref().or(view.hover.as_ref())?;
    let mode = doc.specialized.graph_table;
    let mut panel = stack(a);
    match selection {
        graph_plot::Selection::Node(id) if graph.nodes.contains_key(id) => {
            let node = &graph.nodes[id];
            let connected: BTreeSet<_> = graph
                .edges
                .iter()
                .filter_map(|edge| {
                    if &edge.from == id {
                        Some(&edge.to)
                    } else if &edge.to == id {
                        Some(&edge.from)
                    } else {
                        None
                    }
                })
                .take(100)
                .collect();
            panel = panel.child(
                a.panel()
                    .p(a.spacing().gap())
                    .child(
                        a.text(TextRole::Heading)
                            .child(format!("{} · {id}", node.label)),
                    )
                    .child(
                        row(a)
                            .child(detail(
                                a,
                                "graph-selection-json",
                                "Inspecionar nó".into(),
                                node.data.clone(),
                                cx,
                            ))
                            .children(membership.get(id).filter(|_| !mode).map(|group| {
                                let group = group.clone();
                                a.button(
                                    "graph-collapse-selected",
                                    format!("Recolher {group}"),
                                    ButtonStyle::Outline,
                                    None,
                                )
                                .on_click(cx.listener(
                                    move |view, _, _, cx| {
                                        if let Some(doc) = view.active_document_mut() {
                                            let state = &mut doc.specialized.graph_view;
                                            state.collapsed.insert(group.clone());
                                            state.selected = None;
                                            state.hover = None;
                                            cx.notify();
                                        }
                                    },
                                ))
                            }))
                            .children(connected.into_iter().take(15).map(|other| {
                                let label = graph
                                    .nodes
                                    .get(other)
                                    .map_or(other.as_str(), |node| node.label.as_str())
                                    .to_owned();
                                let other = other.clone();
                                a.button(
                                    gpui_kit::SharedString::from(format!(
                                        "graph-connected-{other}"
                                    )),
                                    label,
                                    ButtonStyle::Outline,
                                    None,
                                )
                                .on_click(cx.listener(
                                    move |view, _, _, cx| {
                                        if let Some(doc) = view.active_document_mut() {
                                            doc.specialized.graph_view.selected =
                                                Some(graph_plot::Selection::Node(other.clone()));
                                            cx.notify();
                                        }
                                    },
                                ))
                            })),
                    ),
            );
        }
        graph_plot::Selection::Edge(id) => {
            if let Some(edge) = graph.edges.iter().find(|edge| edge.id == *id) {
                panel = panel.child(
                    a.panel()
                        .p(a.spacing().gap())
                        .child(
                            a.text(TextRole::Heading)
                                .child(format!("{} → {} · {}", edge.from, edge.to, edge.label)),
                        )
                        .child(detail(
                            a,
                            "graph-selection-json",
                            "Inspecionar relação".into(),
                            edge.data.clone(),
                            cx,
                        )),
                );
            }
        }
        _ => {}
    }
    if doc.specialized.graph_view.selected.is_some() {
        panel = panel.child(
            a.button(
                "graph-clear-selection",
                "Limpar seleção",
                ButtonStyle::Outline,
                None,
            )
            .on_click(cx.listener(|view, _, _, cx| {
                if let Some(doc) = view.active_document_mut() {
                    doc.specialized.graph_view.selected = None;
                    doc.specialized.graph_view.hover = None;
                    cx.notify();
                }
            })),
        );
    }
    Some(panel)
}

fn graph_group_controls(
    a: &Appearance,
    membership: &graph_groups::Membership,
    view_state: &graph_plot::ViewState,
    cx: &mut Context<SqlWorkspace>,
) -> Div {
    let groups: BTreeSet<_> = membership.values().cloned().collect();
    let all_collapsed = !groups.is_empty()
        && groups
            .iter()
            .all(|group| view_state.collapsed.contains(group));
    row(a)
        .child(
            a.button(
                "graph-group",
                "Agrupar comunidades",
                ButtonStyle::Segment {
                    selected: view_state.grouped,
                },
                None,
            )
            .disabled(groups.is_empty())
            .on_click(cx.listener(|view, _, _, cx| {
                if let Some(doc) = view.active_document_mut() {
                    let state = &mut doc.specialized.graph_view;
                    state.grouped = !state.grouped;
                    cx.notify();
                }
            })),
        )
        .child(
            a.button(
                "graph-bundle",
                "Agrupar arestas",
                ButtonStyle::Segment {
                    selected: view_state.bundled,
                },
                None,
            )
            .disabled(groups.is_empty())
            .on_click(cx.listener(|view, _, _, cx| {
                if let Some(doc) = view.active_document_mut() {
                    let state = &mut doc.specialized.graph_view;
                    state.bundled = !state.bundled;
                    cx.notify();
                }
            })),
        )
        .child(
            a.button(
                "graph-collapse-all",
                if all_collapsed {
                    "Expandir comunidades"
                } else {
                    "Recolher comunidades"
                },
                ButtonStyle::Outline,
                None,
            )
            .disabled(groups.is_empty())
            .on_click(cx.listener(move |view, _, _, cx| {
                if let Some(doc) = view.active_document_mut() {
                    let state = &mut doc.specialized.graph_view;
                    if all_collapsed {
                        state.collapsed.clear();
                    } else {
                        state.collapsed = groups.clone();
                    }
                    state.selected = None;
                    state.hover = None;
                    cx.notify();
                }
            })),
        )
}

fn stats(
    a: &Appearance,
    doc: &SqlDocument,
    result: &QueryResult,
    rows: &[usize],
    cx: &mut Context<SqlWorkspace>,
) -> Div {
    let metrics = data::stats(result, rows);
    let (start, pagination) = page(a, doc, metrics.len(), cx);
    let cards = metrics.into_iter().enumerate().skip(start).take(PAGE).map(
        |(index, (row, name, value))| {
            a.panel()
                .p(a.spacing().gap())
                .min_w(px(140.))
                .child(a.text(TextRole::Caption).child(name))
                .child(a.text(TextRole::Heading).child(value))
                .child(detail(
                    a,
                    ("stat-record", index),
                    "Inspecionar estatística".into(),
                    data::row_object(result, row),
                    cx,
                ))
        },
    );
    stack(a).child(pagination).child(row(a).children(cards))
}

fn diffs(
    a: &Appearance,
    doc: &SqlDocument,
    result: &QueryResult,
    rows: &[usize],
    cx: &mut Context<SqlWorkspace>,
) -> Div {
    let kind = |index| {
        data::cell(result, index, data::CHANGE).map_or_else(|| "modified".into(), data::text)
    };
    let mut counts = BTreeMap::<String, usize>::new();
    for &index in rows {
        *counts.entry(kind(index)).or_default() += 1;
    }
    let selected = doc
        .specialized
        .diff_kind
        .as_deref()
        .filter(|kind| counts.contains_key(*kind));
    let controls = row(a).children(
        std::iter::once((None, rows.len()))
            .chain(counts.into_iter().map(|(kind, count)| (Some(kind), count)))
            .enumerate()
            .take(20)
            .map(|(i, (kind, count))| {
                a.button(
                    ("diff-kind", i),
                    format!("{} · {count}", kind.as_deref().unwrap_or("Todas")),
                    ButtonStyle::Segment {
                        selected: selected == kind.as_deref(),
                    },
                    None,
                )
                .on_click(cx.listener(move |view, _, _, cx| {
                    if let Some(doc) = view.active_document_mut() {
                        doc.specialized.diff_kind = kind.clone();
                        doc.result_page = 0;
                        cx.notify();
                    }
                }))
            }),
    );
    let filtered: Vec<_> = rows
        .iter()
        .copied()
        .filter(|&row| selected.is_none_or(|selected| selected == kind(row)))
        .collect();
    let (start, pagination) = page(a, doc, filtered.len(), cx);
    let entries = filtered.into_iter().skip(start).take(PAGE).map(|index| {
        let before = data::json_value(data::cell(result, index, data::BEFORE));
        let after = data::json_value(data::cell(result, index, data::AFTER));
        let fields = data::diff_fields(&before, &after, doc.specialized.unchanged);
        let entity = data::cell(result, index, &["entity_id", "row_id", "rid", "id"])
            .map(data::text)
            .unwrap_or_default();
        let title = format!("{} · {entity}", kind(index));
        a.panel()
            .p(a.spacing().gap())
            .child(a.text(TextRole::Heading).child(title))
            .children(fields.into_iter().take(32).map(|(key, old, new)| {
                row(a)
                    .id(gpui_kit::SharedString::from(format!("diff-field-{key}")))
                    .test_support()
                    .child(a.text(TextRole::Caption).child(key))
                    .child(a.text(TextRole::Code).child(format!("{old} → {new}")))
            }))
            .child(detail(
                a,
                ("diff-record", index),
                "Inspecionar antes e depois".into(),
                serde_json::json!({"antes": before, "depois": after}),
                cx,
            ))
    });
    stack(a)
        .child(
            controls.child(
                a.button(
                    "diff-unchanged",
                    "Incluir campos iguais",
                    ButtonStyle::Segment {
                        selected: doc.specialized.unchanged,
                    },
                    None,
                )
                .on_click(cx.listener(|view, _, _, cx| {
                    if let Some(doc) = view.active_document_mut() {
                        doc.specialized.unchanged = !doc.specialized.unchanged;
                        cx.notify();
                    }
                })),
            ),
        )
        .child(pagination)
        .children(entries)
}

fn operation_rows(
    a: &Appearance,
    operation: Operation,
    result: &QueryResult,
    cx: &Context<SqlWorkspace>,
) -> Div {
    let items = (0..result.records.len().min(15)).map(|index| {
        let value = &result.records[index];
        let caption = result
            .columns
            .iter()
            .zip(value)
            .filter(|(_, value)| !value.is_null())
            .take(7)
            .map(|(name, value)| format!("{name} {}", data::text(value)))
            .collect::<Vec<_>>()
            .join(" · ");
        row(a)
            .child(a.text(TextRole::Code).truncate().child(caption))
            .child(detail(
                a,
                ("explorer-operation-record", index),
                "Inspecionar resposta".into(),
                data::row_object(result, index),
                cx,
            ))
    });
    a.panel()
        .p(a.spacing().gap())
        .child(a.text(TextRole::Caption).child(operation.title()))
        .children(
            result
                .records
                .is_empty()
                .then(|| a.text(TextRole::Body).child("Sem registros.")),
        )
        .children(items)
}

const PAGE: usize = 20;

fn page(
    a: &Appearance,
    doc: &SqlDocument,
    total: usize,
    cx: &mut Context<SqlWorkspace>,
) -> (usize, Div) {
    let current = doc.result_page.min(total.saturating_sub(1) / PAGE);
    (
        current * PAGE,
        row(a).children((total > PAGE).then(|| {
            row(a)
                .child(a.text(TextRole::Caption).child(format!(
                    "Página {} de {}",
                    current + 1,
                    total.div_ceil(PAGE)
                )))
                .children(
                    [
                        ("explorer-prev", "Anterior", current.saturating_sub(1)),
                        (
                            "explorer-next",
                            "Próxima",
                            (current + 1).min(total.saturating_sub(1) / PAGE),
                        ),
                    ]
                    .map(|(id, label, next)| {
                        a.button(id, label, ButtonStyle::Outline, None)
                            .disabled(next == current)
                            .on_click(cx.listener(move |view, _, _, cx| {
                                if let Some(doc) = view.active_document_mut() {
                                    doc.result_page = next;
                                    cx.notify();
                                }
                            }))
                    }),
                )
        })),
    )
}
