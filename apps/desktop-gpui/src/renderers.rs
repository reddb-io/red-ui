use crate::{SqlWorkspace, document::SqlDocument, query::QueryResult};
use gpui_kit::component::{Disableable, WindowExt};
use gpui_kit::{
    Context, Div, Entity, InteractiveElement, ParentElement, StatefulInteractiveElement, Styled,
    TestSupportExt, div, px,
};
use reddb_gpui::{Appearance, ButtonStyle, TextRole};
use serde_json::Value;

#[derive(Clone, Copy, PartialEq, Eq, serde::Deserialize, serde::Serialize)]
#[serde(rename_all = "snake_case")]
pub(crate) enum Renderer {
    Table,
    Document,
    KeyValue,
    Json,
    Series,
    Queue,
    Graph,
    GraphSvg,
    Vector,
    Stats,
    Diff,
}

impl Renderer {
    pub(crate) fn auto(model: Option<&str>, result: Option<&QueryResult>) -> Self {
        let model = model
            .filter(|model| *model != "table")
            .or_else(|| result.and_then(|result| result.capability.as_deref()));
        match model {
            Some("document") => return Self::Document,
            Some("kv" | "config" | "vault") => return Self::KeyValue,
            Some("json") => return Self::Json,
            Some("time_series" | "timeseries" | "hypertable") => return Self::Series,
            Some("queue") => return Self::Queue,
            Some("graph") => return Self::Graph,
            Some("vector") => return Self::Vector,
            Some("stats" | "hll" | "sketch" | "filter") => return Self::Stats,
            Some("diff") => return Self::Diff,
            _ => {}
        }
        if let Some(renderer) = result.and_then(crate::specialized::detect) {
            return renderer;
        }
        if result.is_some_and(|result| {
            result
                .columns
                .iter()
                .position(|column| column == "kind")
                .is_some_and(|index| {
                    !result.records.is_empty()
                        && result
                            .records
                            .iter()
                            .all(|row| row[index].as_str() == Some("document"))
                })
        }) {
            Self::Document
        } else {
            Self::Table
        }
    }

    pub(crate) fn label(self) -> &'static str {
        match self {
            Self::Table => "Tabela",
            Self::Document => "Documentos",
            Self::KeyValue => "Chave e valor",
            Self::Json => "JSON",
            Self::Series => "Séries temporais",
            Self::Queue => "Filas",
            Self::Graph => "Grafos",
            Self::GraphSvg => "Grafos · SVG",
            Self::Vector => "Vetores",
            Self::Stats => "Estatísticas",
            Self::Diff => "Diffs",
        }
    }

    pub(crate) const SPECIALIZED: [Self; 6] = [
        Self::Series,
        Self::Queue,
        Self::Graph,
        Self::Vector,
        Self::Stats,
        Self::Diff,
    ];

    pub(crate) fn specialized(self) -> bool {
        self == Self::GraphSvg || Self::SPECIALIZED.contains(&self)
    }
}

const PAGE: usize = 36;

pub(crate) fn controls(a: &Appearance, doc: &SqlDocument, cx: &mut Context<SqlWorkspace>) -> Div {
    let appearance = a.clone();
    let owner = cx.entity().downgrade();
    let current = doc.renderer;
    div()
        .flex()
        .items_center()
        .gap(a.spacing().gap())
        .children(
            [
                None,
                Some(Renderer::Table),
                Some(Renderer::Document),
                Some(Renderer::KeyValue),
                Some(Renderer::Json),
            ]
            .into_iter()
            .enumerate()
            .map(|(index, renderer)| {
                a.button(
                    ("result-renderer", index),
                    renderer.map_or("Auto", Renderer::label),
                    ButtonStyle::Segment {
                        selected: doc.renderer == renderer,
                    },
                    None,
                )
                .on_click(cx.listener(move |view, _, _, cx| {
                    if let Some(doc) = view.active_document_mut() {
                        doc.renderer = renderer;
                        doc.result_page = 0;
                        view.schedule_persistence(cx);
                        cx.notify();
                    }
                }))
            }),
        )
        .child(
            a.button(
                "specialized-picker",
                "Outros exploradores",
                ButtonStyle::Segment {
                    selected: current.is_some_and(Renderer::specialized),
                },
                None,
            )
            .on_click(move |_, window, cx| {
                let owner = owner.clone();
                appearance.open_dialog(window, cx, "Renderizador do resultado", move |a| {
                    div().flex().flex_wrap().gap(a.spacing().gap()).children(
                        Renderer::SPECIALIZED
                            .into_iter()
                            .enumerate()
                            .map(|(index, renderer)| {
                                let owner = owner.clone();
                                a.button(
                                    ("specialized-renderer", index),
                                    renderer.label(),
                                    ButtonStyle::Segment {
                                        selected: current == Some(renderer),
                                    },
                                    None,
                                )
                                .on_click(move |_, window, cx| {
                                    let _ = owner.update(cx, |view, cx| {
                                        if let Some(doc) = view.active_document_mut() {
                                            doc.renderer = Some(renderer);
                                            doc.result_page = 0;
                                            view.schedule_persistence(cx);
                                            cx.notify();
                                        }
                                    });
                                    window.close_dialog(cx);
                                })
                            }),
                    )
                });
            }),
        )
}

pub(crate) fn cards(
    a: &Appearance,
    doc: &SqlDocument,
    result: &QueryResult,
    renderer: Renderer,
    pending_edits: &Entity<crate::edits::Queue>,
    cx: &mut Context<SqlWorkspace>,
) -> Div {
    let Some(grid) = doc.grid() else { return div() };
    let visible = grid.visible_rows();
    let page = doc.result_page.min(visible.len().saturating_sub(1) / PAGE);
    let find = |name: &str| result.columns.iter().position(|column| column == name);
    let body = find("body");
    let key = find("key");
    let value = find("value");
    let titles = ["title", "name", "slug", "id", "event_type", "type", "rid"].map(find);
    let cards = visible
        .iter()
        .copied()
        .skip(page * PAGE)
        .take(PAGE)
        .map(|index| {
            let row = &result.records[index];
            let (title, preview) = match renderer {
                Renderer::Document => {
                    let source = body.map(|column| &row[column]);
                    let body_title = source
                        .and_then(|value| value.get("title"))
                        .and_then(Value::as_str);
                    let title = titles.into_iter().flatten().find_map(|column| {
                        let value = &row[column];
                        if value.is_string() || value.is_number() {
                            Some(display(value, 96))
                        } else {
                            None
                        }
                    });
                    (
                        body_title
                            .map(str::to_owned)
                            .or(title)
                            .unwrap_or_else(|| format!("Documento {}", index + 1)),
                        source.map_or_else(|| summarize(row), |value| display(value, 160)),
                    )
                }
                Renderer::KeyValue => (
                    key.map_or_else(
                        || format!("Registro {}", index + 1),
                        |column| display(&row[column], 96),
                    ),
                    value.map_or_else(|| summarize(row), |column| display(&row[column], 160)),
                ),
                _ => (format!("Registro {}", index + 1), summarize(row)),
            };
            let change = crate::edits::Change::record(doc, index);
            let pending = change
                .as_ref()
                .and_then(|change| pending_edits.read(cx).pending(change));
            a.panel()
                .p(a.spacing().gap())
                .min_w(px(180.))
                .max_w(px(375.))
                .flex_1()
                .child(a.text(TextRole::Heading).truncate().child(title))
                .child(a.text(TextRole::Code).truncate().child(preview))
                .children(pending.map(|value| {
                    a.text(TextRole::Code)
                        .id(("record-pending", index))
                        .test_support()
                        .text_color(a.palette().primary.gpui())
                        .child(format!("{value} (pendente)"))
                }))
                .children(change.map(|change| {
                    a.button(
                        ("edit-record", index),
                        change.action(),
                        ButtonStyle::Outline,
                        None,
                    )
                    .on_click(cx.listener(move |view, _, window, cx| {
                        if let Some(change) = view
                            .active_document()
                            .and_then(|doc| crate::edits::Change::record(doc, index))
                        {
                            crate::edits::open_editor(view, change, window, cx);
                        }
                    }))
                }))
                .child(
                    a.button(
                        ("result-record", index),
                        "Inspecionar",
                        ButtonStyle::Outline,
                        None,
                    )
                    .on_click(cx.listener(move |view, _, window, cx| {
                        let payload = view.active_document().and_then(|doc| {
                            doc.record_detail(index, renderer == Renderer::Document)
                        });
                        if let Some((title, value)) = payload {
                            view.open_inspector(title, value, window, cx);
                        }
                    })),
                )
        });
    div()
        .flex()
        .flex_col()
        .flex_1()
        .min_h_0()
        .gap(a.spacing().gap())
        .p(a.spacing().gap())
        .child(
            div()
                .flex()
                .items_center()
                .gap(a.spacing().gap())
                .child(a.text(TextRole::Caption).child(renderer.label()))
                .child(
                    a.button("result-prev-page", "Anterior", ButtonStyle::Outline, None)
                        .disabled(page == 0)
                        .on_click(cx.listener(move |view, _, _, cx| {
                            if let Some(doc) = view.active_document_mut() {
                                doc.result_page = page.saturating_sub(1);
                                cx.notify();
                            }
                        })),
                )
                .child(
                    a.button("result-next-page", "Próxima", ButtonStyle::Outline, None)
                        .disabled((page + 1) * PAGE >= visible.len())
                        .on_click(cx.listener(move |view, _, _, cx| {
                            if let Some(doc) = view.active_document_mut() {
                                doc.result_page = page + 1;
                                cx.notify();
                            }
                        })),
                ),
        )
        .child(
            div()
                .id("result-records")
                .test_support()
                .flex_1()
                .min_h_0()
                .overflow_y_scroll()
                .child(
                    div()
                        .flex()
                        .flex_wrap()
                        .gap(a.spacing().gap())
                        .items_start()
                        .children(cards),
                )
                .children(visible.is_empty().then(|| {
                    a.text(TextRole::Caption)
                        .child("Nenhum registro corresponde à consulta.")
                })),
        )
}

fn display(value: &Value, limit: usize) -> String {
    let display = value
        .as_str()
        .map(str::to_owned)
        .unwrap_or_else(|| value.to_string());
    let mut chars = display.chars();
    let mut preview: String = chars.by_ref().take(limit).collect();
    if chars.next().is_some() {
        preview.push('…');
    }
    preview
}

fn summarize(row: &[Value]) -> String {
    row.iter()
        .take(3)
        .map(|value| display(value, 40))
        .collect::<Vec<_>>()
        .join(" · ")
}
