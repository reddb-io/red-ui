use super::data;
use crate::{
    SqlWorkspace,
    query::{self, QueryResult, quoted_text as quote},
};
use gpui_kit::component::{Disableable, WindowExt, input::InputState};
use gpui_kit::{
    AppContext, Context, Entity, IntoElement, ParentElement, Render, Styled, WeakEntity, Window,
    div,
};
use reddb_gpui::{Appearance, ButtonStyle, TextRole};
use serde_json::{Value, json};

#[derive(Clone, Copy, PartialEq, Eq)]
pub(super) enum Operation {
    Enqueue,
    QueueLength,
    QueuePending,
    QueueRead,
    QueueAck,
    QueueNack,
    Vector,
    TextVector,
    Neighbors,
    Path,
    Centrality,
}

impl Operation {
    pub(super) fn title(self) -> &'static str {
        match self {
            Self::Enqueue => "Enfileirar",
            Self::QueueLength => "Contar backlog",
            Self::QueuePending => "Ver pendências",
            Self::QueueRead => "Consumir mensagens",
            Self::QueueAck => "Confirmar entrega",
            Self::QueueNack => "Recolocar na fila",
            Self::Vector => "Buscar por vetor",
            Self::TextVector => "Buscar por texto",
            Self::Neighbors => "Vizinhança",
            Self::Path => "Menor caminho",
            Self::Centrality => "Centralidade",
        }
    }

    fn fields(self) -> &'static [&'static str] {
        match self {
            Self::Enqueue => &["Mensagem JSON"],
            Self::QueuePending => &["Grupo"],
            Self::QueueRead => &["Grupo (vazio para fanout)", "Consumidor", "Quantidade"],
            Self::QueueAck | Self::QueueNack => &["Grupo", "ID da mensagem"],
            Self::Vector => &["Vetor JSON", "Limite"],
            Self::TextVector => &["Texto", "Limite"],
            Self::Neighbors => &["RID ou rótulo"],
            Self::Path => &["RID ou rótulo de origem", "RID ou rótulo de destino"],
            _ => &[],
        }
    }

    fn statement(
        self,
        collection: Option<&str>,
        fields: &[String],
        graph: &[(String, String)],
    ) -> Result<String, String> {
        let quoted_collection = || {
            collection
                .map(query::quoted_identifier)
                .ok_or_else(|| "Abra a coleção para executar esta ação.".to_owned())
        };
        let field = |index: usize| fields[index].trim();
        let nonempty = |index| {
            (!field(index).is_empty())
                .then(|| field(index))
                .ok_or_else(|| "Preencha todos os campos.".to_owned())
        };
        let node = |index| {
            let field = nonempty(index)?;
            if graph.is_empty() && collection.is_none() {
                return Ok(quote(field));
            }
            if let Some((id, _)) = graph.iter().find(|(id, _)| id == field) {
                return Ok(quote(id));
            }
            let mut matches = graph.iter().filter(|(_, label)| label == field);
            if let Some((id, _)) = matches.next()
                && matches.next().is_none()
            {
                return Ok(quote(id));
            }
            Err("Selecione um RID da prévia do grafo ou informe um rótulo único.".to_owned())
        };
        Ok(match self {
            Self::Enqueue => {
                let value: Value = serde_json::from_str(nonempty(0)?)
                    .map_err(|_| "Informe uma mensagem JSON válida.".to_owned())?;
                let literal = value
                    .as_str()
                    .map(quote)
                    .unwrap_or_else(|| value.to_string());
                format!("QUEUE PUSH {} {literal}", quoted_collection()?)
            }
            Self::QueueLength => format!("QUEUE LEN {}", quoted_collection()?),
            Self::QueuePending => format!(
                "QUEUE PENDING {} GROUP {}",
                quoted_collection()?,
                query::quoted_identifier(nonempty(0)?)
            ),
            Self::QueueRead => {
                let group = if field(0).is_empty() {
                    String::new()
                } else {
                    format!(" GROUP {}", query::quoted_identifier(field(0)))
                };
                let count = field(2)
                    .parse::<u16>()
                    .ok()
                    .filter(|count| (1..=100).contains(count))
                    .ok_or_else(|| "Informe uma quantidade entre 1 e 100.".to_owned())?;
                format!(
                    "QUEUE READ {}{group} CONSUMER {} COUNT {count}",
                    quoted_collection()?,
                    query::quoted_identifier(nonempty(1)?)
                )
            }
            Self::QueueAck | Self::QueueNack => {
                let verb = if self == Self::QueueAck {
                    "ACK"
                } else {
                    "NACK"
                };
                format!(
                    "QUEUE {verb} {} GROUP {} {}",
                    quoted_collection()?,
                    query::quoted_identifier(nonempty(0)?),
                    quote(nonempty(1)?)
                )
            }
            Self::Vector | Self::TextVector => {
                let source = nonempty(0)?;
                let limit = field(1)
                    .parse::<u16>()
                    .ok()
                    .filter(|value| (1..=200).contains(value))
                    .ok_or_else(|| "O limite deve ser um inteiro entre 1 e 200.".to_owned())?;
                let literal = if self == Self::Vector {
                    let vector: Vec<f64> = serde_json::from_str(source)
                        .map_err(|_| "Informe um vetor JSON de números, como [1, 0].".to_owned())?;
                    if vector.is_empty()
                        || vector.len() > 16_384
                        || vector.iter().any(|value| !value.is_finite())
                    {
                        return Err("O vetor precisa ter de 1 a 16.384 componentes finitos.".into());
                    }
                    serde_json::to_string(&vector).expect("finite vector")
                } else {
                    quote(source)
                };
                format!(
                    "VECTOR SEARCH {} SIMILAR TO {literal} INCLUDE VECTORS LIMIT {limit}",
                    quoted_collection()?
                )
            }
            Self::Neighbors => format!("GRAPH NEIGHBORHOOD {} DEPTH 1", node(0)?),
            Self::Path => format!("GRAPH SHORTEST_PATH {} TO {}", node(0)?, node(1)?),
            Self::Centrality => "GRAPH CENTRALITY LIMIT 50".into(),
        })
    }
}

pub(super) fn open(
    workspace: &mut SqlWorkspace,
    operation: Operation,
    window: &mut Window,
    cx: &mut Context<SqlWorkspace>,
) {
    let Some(doc) = workspace
        .active_document()
        .filter(|doc| !doc.specialized.loading && !doc.running)
    else {
        return;
    };
    let id = doc.id;
    let collection = doc.collection.clone();
    let graph = if matches!(operation, Operation::Neighbors | Operation::Path) {
        doc.result
            .as_ref()
            .and_then(|result| result.as_ref().ok())
            .map(|result| {
                data::graph(result, &(0..result.records.len()).collect::<Vec<_>>())
                    .nodes
                    .into_iter()
                    .map(|(id, node)| (id, node.label))
                    .collect()
            })
            .unwrap_or_default()
    } else {
        Vec::new()
    };
    if operation.fields().is_empty() {
        if let Ok(sql) = operation.statement(collection.as_deref(), &[], &graph) {
            run(workspace, id, operation, sql, window, cx);
        }
        return;
    }
    let appearance = workspace.appearance.clone();
    let owner = cx.entity().downgrade();
    let form = cx.new(|cx| Form {
        appearance: appearance.clone(),
        owner,
        id,
        operation,
        collection,
        graph,
        error: None,
        fields: operation
            .fields()
            .iter()
            .map(|label| {
                cx.new(|cx| {
                    let field = InputState::new(window, cx);
                    match *label {
                        "Limite" => field.default_value("20"),
                        "Quantidade" => field.default_value("5"),
                        _ => field,
                    }
                })
            })
            .collect(),
    });
    appearance.open_dialog(window, cx, operation.title(), move |_| form.clone());
}

struct Form {
    appearance: Appearance,
    owner: WeakEntity<SqlWorkspace>,
    id: usize,
    collection: Option<String>,
    graph: Vec<(String, String)>,
    operation: Operation,
    fields: Vec<Entity<InputState>>,
    error: Option<String>,
}

impl Render for Form {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        div()
            .flex()
            .flex_col()
            .gap(a.spacing().gap())
            .children(
                self.fields
                    .iter()
                    .zip(self.operation.fields())
                    .enumerate()
                    .map(|(i, (field, label))| {
                        div()
                            .flex()
                            .flex_col()
                            .gap(a.spacing().gap())
                            .child(a.text(TextRole::Caption).child(*label))
                            .child(a.field(("specialized-input", i), field, *label))
                    }),
            )
            .children(self.error.iter().map(|error| {
                a.text(TextRole::Body)
                    .text_color(a.palette().danger.gpui())
                    .child(error.clone())
            }))
            .child(
                a.button(
                    "specialized-submit",
                    self.operation.title(),
                    ButtonStyle::Primary,
                    None,
                )
                .on_click(cx.listener(|view, _, window, cx| {
                    let input = view
                        .fields
                        .iter()
                        .map(|field| field.read(cx).value().to_string())
                        .collect::<Vec<_>>();
                    match view
                        .operation
                        .statement(view.collection.as_deref(), &input, &view.graph)
                    {
                        Ok(sql) => {
                            window.close_dialog(cx);
                            let _ = view.owner.update(cx, |workspace, cx| {
                                run(workspace, view.id, view.operation, sql, window, cx)
                            });
                        }
                        Err(error) => {
                            view.error = Some(error);
                            cx.notify();
                        }
                    }
                })),
            )
    }
}

fn run(
    workspace: &mut SqlWorkspace,
    id: usize,
    operation: Operation,
    sql: String,
    window: &mut Window,
    cx: &mut Context<SqlWorkspace>,
) {
    let Some(db) = workspace.db.clone() else {
        return;
    };
    let api = workspace.connections.active_http();
    let revision = workspace.database_revision;
    let Some(doc) = workspace
        .documents
        .iter_mut()
        .find(|doc| doc.id == id && !doc.specialized.loading)
    else {
        return;
    };
    doc.specialized.loading = true;
    doc.specialized.operation = None;
    cx.notify();
    let task = query::worker().spawn(async move {
        if let Some(api) = api {
            query::worker()
                .spawn_blocking(move || {
                    let start = std::time::Instant::now();
                    let reply: Value = api.post("/query", &json!({"query": sql}))?;
                    query::snapshot(&reply, start.elapsed(), 200)
                })
                .await
                .map_err(|error| error.to_string())?
        } else {
            db.run(&sql).await
        }
    });
    cx.spawn_in(window, async move |owner, cx| {
        let outcome: Result<QueryResult, String> = task
            .await
            .map_err(|error| error.to_string())
            .and_then(|result| result);
        let _ = cx.update(|window, cx| {
            owner.update(cx, |workspace, cx| {
                if workspace.database_revision != revision {
                    return;
                }
                let Some(doc) = workspace.documents.iter_mut().find(|doc| doc.id == id) else {
                    return;
                };
                doc.specialized.loading = false;
                let refresh = matches!(
                    operation,
                    Operation::Enqueue | Operation::QueueAck | Operation::QueueNack
                ) && outcome.is_ok()
                    && workspace.active == Some(id);
                doc.specialized.operation = Some((operation, outcome));
                if refresh {
                    workspace.execute(window, cx);
                }
                cx.notify();
            })
        });
    })
    .detach();
}

pub(super) fn button(
    a: &Appearance,
    id: &'static str,
    doc: &crate::document::SqlDocument,
    operation: Operation,
    cx: &Context<SqlWorkspace>,
) -> gpui_kit::component::button::Button {
    a.button(id, operation.title(), ButtonStyle::Outline, None)
        .disabled(doc.specialized.loading || doc.running)
        .on_click(
            cx.listener(move |workspace, _, window, cx| open(workspace, operation, window, cx)),
        )
}
