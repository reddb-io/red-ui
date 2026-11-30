use crate::{
    SqlWorkspace,
    document::SqlDocument,
    query::{self, Database, QueryResult},
};
use gpui_kit::component::{Disableable, WindowExt, input::InputState};
use gpui_kit::{
    AppContext, Context, Entity, InteractiveElement, IntoElement, ParentElement, Render,
    SharedString, StatefulInteractiveElement, Styled, TestSupportExt, Window, div, px,
};
use reddb_gpui::{Appearance, ButtonStyle, TextRole};
use serde_json::Value;

#[derive(Clone)]
pub(crate) struct Change {
    table: String,
    target: Target,
    before: Value,
    after: Value,
    error: Option<String>,
}

#[derive(Clone, PartialEq, Eq)]
enum Target {
    Cell {
        rid: u64,
        column: String,
        graph: Option<GraphKind>,
    },
    Vector {
        rid: u64,
        column: String,
    },
    Document {
        rid: u64,
    },
    Key {
        key: String,
    },
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum GraphKind {
    Node,
    Edge,
}

impl GraphKind {
    fn update_target(self) -> &'static str {
        match self {
            Self::Node => "NODES",
            Self::Edge => "EDGES",
        }
    }
}

impl Target {
    fn column(&self) -> &str {
        match self {
            Self::Cell { column, .. } | Self::Vector { column, .. } => column,
            Self::Document { .. } => "body",
            Self::Key { .. } => "value",
        }
    }

    fn matches_row(&self, result: &QueryResult, row: &[Value]) -> bool {
        match self {
            Self::Cell { rid, .. } | Self::Vector { rid, .. } | Self::Document { rid } => {
                field(result, row, "rid").and_then(Value::as_u64) == Some(*rid)
            }
            Self::Key { key } => field(result, row, "key").and_then(Value::as_str) == Some(key),
        }
    }
}

#[derive(Default)]
pub(crate) struct Queue {
    changes: Vec<Change>,
    applying: bool,
}

impl Queue {
    pub(crate) fn len(&self) -> usize {
        self.changes.len()
    }

    #[cfg(feature = "visual-check")]
    pub(crate) fn error(&self) -> Option<&str> {
        self.changes
            .iter()
            .find_map(|change| change.error.as_deref())
    }

    pub(crate) fn pending(&self, change: &Change) -> Option<&Value> {
        self.changes
            .iter()
            .find(|pending| pending.same_cell(change))
            .map(|pending| &pending.after)
    }

    pub(crate) fn preview_rows(
        &self,
        collection: Option<&str>,
        result: &QueryResult,
    ) -> Option<Vec<Vec<SharedString>>> {
        let changes: Vec<_> = self
            .changes
            .iter()
            .filter(|change| Some(change.table.as_str()) == collection)
            .collect();
        if changes.is_empty() {
            return None;
        }
        let mut rows: Vec<Vec<SharedString>> = result
            .rows
            .iter()
            .map(|row| {
                row.iter()
                    .map(|value| SharedString::from(value.clone()))
                    .collect()
            })
            .collect();
        let mut changed = false;
        for change in changes {
            let Some(column) = result
                .columns
                .iter()
                .position(|name| name == change.target.column())
            else {
                continue;
            };
            for (index, row) in result.records.iter().enumerate() {
                if change.target.matches_row(result, row) {
                    rows[index][column] = format!("Pendente · {}", change.after).into();
                    changed = true;
                }
            }
        }
        changed.then_some(rows)
    }
}

impl Change {
    pub(crate) fn selection(doc: &SqlDocument) -> Option<Self> {
        let (source, column) = doc.grid()?.active_cell()?;
        let model = doc.collection_model.as_deref()?;
        if !matches!(model, "table" | "graph" | "vector") {
            return Self::record(doc, source);
        }
        let result = editable_result(doc)?;
        let row = result.records.get(source)?;
        let rid = field(result, row, "rid")?.as_u64()?;
        let name = result.columns.get(column)?;
        let before = row.get(column)?;
        if model == "vector" {
            return (name == "content")
                .then(|| Self::vector_selection(doc, "content"))
                .flatten();
        }
        let graph = if model == "graph" {
            let normalized = name.to_ascii_lowercase();
            if normalized.starts_with("red_")
                || matches!(
                    normalized.as_str(),
                    "label"
                        | "node_type"
                        | "edge_type"
                        | "from"
                        | "to"
                        | "from_rid"
                        | "to_rid"
                        | "weight"
                )
            {
                return None;
            }
            if field(result, row, "collection")?.as_str() != doc.collection.as_deref() {
                return None;
            }
            Some(match field(result, row, "kind")?.as_str()? {
                "node" => GraphKind::Node,
                "edge" => GraphKind::Edge,
                _ => return None,
            })
        } else {
            None
        };
        if matches!(
            name.as_str(),
            "rid" | "collection" | "tenant" | "created_at" | "updated_at" | "kind"
        ) || literal(before).is_none()
        {
            return None;
        }
        Self::new(
            doc,
            Target::Cell {
                rid,
                column: name.clone(),
                graph,
            },
            before,
        )
    }

    pub(crate) fn vector_selection(doc: &SqlDocument, column: &str) -> Option<Self> {
        let (source, _) = doc.grid()?.active_cell()?;
        let result = editable_result(doc)?;
        let row = result.records.get(source)?;
        if doc.collection_model.as_deref() != Some("vector")
            || field(result, row, "collection")?.as_str() != doc.collection.as_deref()
            || field(result, row, "red_entity_type")?.as_str() != Some("vector")
        {
            return None;
        }
        let rid = field(result, row, "rid")?.as_u64()?;
        let before = if column == "content" {
            field(result, row, column)?
        } else {
            &Value::Null
        };
        Self::new(
            doc,
            Target::Vector {
                rid,
                column: column.to_owned(),
            },
            before,
        )
    }

    pub(crate) fn record(doc: &SqlDocument, source: usize) -> Option<Self> {
        let result = editable_result(doc)?;
        let row = result.records.get(source)?;
        let target = match doc.collection_model.as_deref()? {
            "document" => Target::Document {
                rid: field(result, row, "rid")?.as_u64()?,
            },
            "kv" => Target::Key {
                key: field(result, row, "key")?.as_str()?.to_owned(),
            },
            _ => return None,
        };
        let before = field(result, row, target.column())?;
        Self::new(doc, target, before)
    }

    fn new(doc: &SqlDocument, target: Target, before: &Value) -> Option<Self> {
        Some(Self {
            table: doc.collection.clone()?,
            target,
            before: before.clone(),
            after: before.clone(),
            error: None,
        })
    }

    pub(crate) fn action(&self) -> &'static str {
        match self.target {
            Target::Cell { .. } | Target::Vector { .. } => "Editar célula",
            Target::Document { .. } => "Editar documento",
            Target::Key { .. } => "Editar valor",
        }
    }

    fn same_cell(&self, other: &Self) -> bool {
        self.table == other.table && self.target == other.target
    }

    fn label(&self) -> String {
        let detail = match &self.target {
            Target::Cell { rid, column, .. } | Target::Vector { rid, column } => {
                format!("RID {rid} · {column}")
            }
            Target::Document { rid } => format!("Documento · RID {rid}"),
            Target::Key { key } => format!("Chave {key}"),
        };
        format!("{} · {detail}", self.table)
    }

    fn validation_error(&self) -> &'static str {
        match self.target {
            Target::Cell { .. } => "Use texto entre aspas, número, booleano ou null.",
            Target::Vector { .. } => "Informe um valor JSON válido para este campo do vetor.",
            Target::Document { .. } | Target::Key { .. } => "Informe um valor JSON válido.",
        }
    }

    fn accepts(&self, value: &Value) -> bool {
        match &self.target {
            Target::Cell { .. } => literal(value).is_some(),
            Target::Vector { column, .. } => match column.as_str() {
                "content" => value.is_string() || value.is_null(),
                "dense" => value
                    .as_array()
                    .is_some_and(|items| items.iter().all(Value::is_number)),
                "sparse" => value.is_object() || value.is_null(),
                _ => false,
            },
            Target::Document { .. } | Target::Key { .. } => true,
        }
    }

    fn statement(&self) -> String {
        let table = query::quoted_identifier(&self.table);
        match &self.target {
            Target::Vector { .. } => unreachable!("vector edits use conditional HTTP PATCH"),
            Target::Cell { rid, column, graph } => {
                let column = query::quoted_identifier(column);
                let previous = if self.before.is_null() {
                    format!("{column} IS NULL")
                } else {
                    format!(
                        "{column} = {}",
                        literal(&self.before).expect("scalar previous value")
                    )
                };
                let after = literal(&self.after).expect("scalar new value");
                if let Some(graph) = graph {
                    let target = graph.update_target();
                    format!(
                        "UPDATE {table} {target} SET {column} = {after} WHERE rid = {rid} AND {previous} CLAIM LIMIT 1 ORDER BY rid"
                    )
                } else {
                    format!(
                        "UPDATE {table} SET {column} = {after} WHERE rid = {rid} AND {previous}"
                    )
                }
            }
            Target::Document { rid } => {
                let previous = query::quoted_text(&self.before.to_string());
                let after = query::quoted_text(&self.after.to_string());
                format!(
                    "UPDATE {table} SET body = JSON_PARSE({after}) WHERE rid = {rid} AND JSON_EXTRACT(body, '$') = {previous}"
                )
            }
            Target::Key { key } => {
                let key = query::quoted_text(key);
                // Bare NULL means the key must be absent.
                let expected = if self.before.is_null() {
                    "(NULL)".to_owned()
                } else {
                    kv_literal(&self.before)
                };
                format!(
                    "KV CAS {table}.{key} EXPECT {expected} SET {}",
                    kv_literal(&self.after)
                )
            }
        }
    }

    fn affected(&self, result: QueryResult) -> Option<u64> {
        if matches!(self.target, Target::Key { .. })
            && result
                .columns
                .iter()
                .position(|name| name == "ok")
                .is_some_and(|index| {
                    result.records.first().and_then(|row| row.get(index))
                        == Some(&Value::Bool(false))
                })
        {
            Some(0)
        } else {
            result.affected
        }
    }

    async fn apply(
        &self,
        db: &Database,
        api: Option<crate::api::ServerApi>,
    ) -> Result<Option<u64>, String> {
        if let Target::Vector { rid, column } = &self.target {
            let api = api.ok_or("Configure a API HTTP deste perfil para editar vetores.")?;
            let (table, rid, column) = (self.table.clone(), *rid, column.clone());
            let (before, after) = (self.before.clone(), self.after.clone());
            return query::worker()
                .spawn_blocking(move || {
                    api.compare_vector_field(&table, rid, &column, &before, &after)
                })
                .await
                .map_err(|error| error.to_string())?;
        }
        let statement = self.statement();
        let result = if let Some(api) = api {
            query::worker()
                .spawn_blocking(move || {
                    let reply: Value =
                        api.post("/query", &serde_json::json!({"query": statement}))?;
                    query::snapshot(&reply, std::time::Duration::ZERO, 1)
                })
                .await
                .map_err(|error| error.to_string())?
        } else {
            db.run(&statement).await
        };
        result.map(|result| self.affected(result))
    }
}

fn editable_result(doc: &SqlDocument) -> Option<&QueryResult> {
    if doc.running || doc.system_collection {
        return None;
    }
    doc.result.as_ref()?.as_ref().ok()
}

fn field<'a>(result: &QueryResult, row: &'a [Value], name: &str) -> Option<&'a Value> {
    row.get(result.columns.iter().position(|column| column == name)?)
}

fn kv_literal(value: &Value) -> String {
    match value {
        Value::String(text) => query::quoted_text(text),
        value => value.to_string(),
    }
}

fn literal(value: &Value) -> Option<String> {
    match value {
        Value::Null => Some("NULL".into()),
        Value::Bool(_) | Value::Number(_) => Some(value.to_string()),
        Value::String(value) => Some(format!("'{}'", value.replace('\'', "''"))),
        _ => None,
    }
}

pub(crate) fn open_editor(
    workspace: &mut SqlWorkspace,
    mut change: Change,
    window: &mut Window,
    cx: &mut Context<SqlWorkspace>,
) {
    let queue = workspace.edits.clone();
    let state = queue.read(cx);
    if state.applying {
        return;
    }
    let existing = state.changes.iter().find(|item| item.same_cell(&change));
    let load = match (&change.target, existing) {
        (Target::Vector { rid, column }, None) if column != "content" => {
            Some((*rid, column.clone(), change.table.clone()))
        }
        _ => None,
    };
    if let Some(existing) = existing {
        change = existing.clone();
    }
    let appearance = workspace.appearance.clone();
    let editor = cx.new(|cx| Editor {
        appearance: appearance.clone(),
        change: change.clone(),
        queue,
        input: cx.new(|cx| InputState::new(window, cx).default_value(change.after.to_string())),
        error: false,
        loading: load.is_some(),
        load_error: None,
    });
    let body = editor.clone();
    appearance.open_dialog(window, cx, change.action(), move |_| body.clone());
    if let Some((rid, column, table)) = load {
        let api = workspace.connections.active_http();
        let task = query::worker().spawn_blocking(move || {
            api.ok_or_else(|| "Configure a API HTTP deste perfil para editar vetores.".to_owned())?
                .vector_field(&table, rid, &column)
        });
        let editor = editor.downgrade();
        cx.spawn_in(window, async move |_, cx| {
            let result = task
                .await
                .map_err(|error| error.to_string())
                .and_then(|result| result);
            let _ = cx.update(|window, cx| {
                editor.update(cx, |view, cx| {
                    view.loading = false;
                    match result {
                        Ok(value) if view.change.accepts(&value) => {
                            view.input.update(cx, |input, cx| {
                                input.set_value(value.to_string(), window, cx)
                            });
                            view.change.before = value.clone();
                            view.change.after = value;
                        }
                        Ok(_) => {
                            view.load_error =
                                Some("O valor do vetor tem um formato incompatível.".into())
                        }
                        Err(error) => view.load_error = Some(error),
                    }
                    cx.notify();
                })
            });
        })
        .detach();
    }
}

struct Editor {
    appearance: Appearance,
    change: Change,
    queue: Entity<Queue>,
    input: Entity<InputState>,
    error: bool,
    loading: bool,
    load_error: Option<String>,
}

impl Render for Editor {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        div()
            .flex()
            .flex_col()
            .gap(a.spacing().layout_gap())
            .child(a.text(TextRole::Caption).child(self.change.label()))
            .children(
                self.loading
                    .then(|| a.text(TextRole::Caption).child("Carregando vetor…")),
            )
            .children(
                self.load_error
                    .as_ref()
                    .map(|error| a.text(TextRole::Caption).child(error.clone())),
            )
            .children(
                (!self.loading && self.load_error.is_none())
                    .then(|| a.field("edit-cell-value", &self.input, "Novo valor JSON")),
            )
            .children(self.error.then(|| {
                a.text(TextRole::Caption)
                    .child(self.change.validation_error())
            }))
            .child(
                a.button(
                    "stage-cell",
                    "Adicionar à revisão",
                    ButtonStyle::Primary,
                    None,
                )
                .disabled(self.loading || self.load_error.is_some())
                .on_click(cx.listener(|view, _, window, cx| {
                    let input = view.input.read(cx).value();
                    let value = serde_json::from_str::<Value>(input.as_str())
                        .ok()
                        .filter(|value| view.change.accepts(value));
                    let Some(value) = value else {
                        view.error = true;
                        cx.notify();
                        return;
                    };
                    let mut change = view.change.clone();
                    change.after = value;
                    change.error = None;
                    view.queue.update(cx, |queue, cx| {
                        queue.changes.retain(|item| !item.same_cell(&change));
                        if change.after != change.before {
                            queue.changes.push(change);
                        }
                        cx.notify();
                    });
                    window.close_dialog(cx);
                })),
            )
    }
}

pub(crate) fn open_review(
    workspace: &mut SqlWorkspace,
    window: &mut Window,
    cx: &mut Context<SqlWorkspace>,
) {
    let Some(db) = workspace.db.clone() else {
        return;
    };
    let appearance = workspace.appearance.clone();
    let queue = workspace.edits.clone();
    let api = workspace.connections.active_http();
    let owner = cx.entity().downgrade();
    let review = cx.new(|cx: &mut Context<Review>| Review {
        appearance: appearance.clone(),
        queue: queue.clone(),
        db,
        api,
        owner,
        _updates: cx.observe(&queue, |_, _, cx| cx.notify()),
    });
    appearance.open_dialog(window, cx, "Revisar alterações", move |_| review.clone());
}

struct Review {
    appearance: Appearance,
    queue: Entity<Queue>,
    db: Database,
    api: Option<crate::api::ServerApi>,
    owner: gpui_kit::WeakEntity<SqlWorkspace>,
    _updates: gpui_kit::Subscription,
}

impl Review {
    fn apply(&self, window: &mut Window, cx: &mut Context<Self>) {
        let queue = self.queue.clone();
        let db = self.db.clone();
        let api = self.api.clone();
        let owner = self.owner.clone();
        let Some(batch) = queue.update(cx, |queue, cx| {
            if queue.applying || queue.changes.is_empty() {
                return None;
            }
            queue.applying = true;
            cx.notify();
            Some(queue.changes.clone())
        }) else {
            return;
        };
        let request = query::worker().spawn(async move {
            let mut failures = Vec::new();
            let mut updated = std::collections::BTreeSet::new();
            for mut change in batch {
                change.error = match change.apply(&db, api.clone()).await {
                    Ok(Some(1)) => {
                        updated.insert(change.table);
                        continue;
                    }
                    Ok(Some(0)) => {
                        Some("O valor mudou desde a prévia ou o registro deixou de existir.".into())
                    }
                    Err(error) => Some(error),
                    _ => Some("O RedDB não confirmou a atualização.".into()),
                };
                failures.push(change);
            }
            (failures, updated)
        });
        cx.spawn_in(window, async move |_, cx| {
            let outcome = request.await;
            let _ = cx.update(|window, cx| {
                let updated = outcome
                    .as_ref()
                    .ok()
                    .map(|(_, updated)| updated.clone())
                    .unwrap_or_default();
                queue.update(cx, |queue, cx| {
                    if let Ok((failed, _)) = outcome {
                        queue.changes = failed;
                    }
                    queue.applying = false;
                    cx.notify();
                });
                let _ = owner.update(cx, |workspace, cx| {
                    if workspace.edits == queue
                        && workspace
                            .active_document()
                            .and_then(|doc| doc.collection.as_ref())
                            .is_some_and(|table| updated.contains(table))
                    {
                        workspace.execute(window, cx);
                    }
                });
            });
        })
        .detach();
    }
}

impl Render for Review {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        let queue = self.queue.read(cx);
        let applying = queue.applying;
        let changes = queue.changes.clone();
        div()
            .id("review-edits")
            .test_support()
            .flex()
            .flex_col()
            .gap(a.spacing().gap())
            .child(
                div()
                    .id("staged-edits")
                    .overflow_y_scroll()
                    .max_h(px(320.))
                    .flex()
                    .flex_col()
                    .gap(a.spacing().gap())
                    .children(changes.iter().enumerate().map(|(index, change)| {
                        a.panel()
                            .p(a.spacing().gap())
                            .child(a.text(TextRole::Heading).child(change.label()))
                            .child(
                                a.text(TextRole::Code)
                                    .child(format!("{} → {}", change.before, change.after)),
                            )
                            .children(
                                change.error.iter().map(|message| {
                                    a.text(TextRole::Caption).child(message.clone())
                                }),
                            )
                            .child(
                                a.button(
                                    ("remove-staged", index),
                                    "Descartar",
                                    ButtonStyle::Outline,
                                    None,
                                )
                                .disabled(applying)
                                .on_click(cx.listener(
                                    move |view, _, _, cx| {
                                        view.queue.update(cx, |queue, cx| {
                                            if !queue.applying && index < queue.changes.len() {
                                                queue.changes.remove(index);
                                                cx.notify();
                                            }
                                        })
                                    },
                                )),
                            )
                    })),
            )
            .children(
                changes
                    .is_empty()
                    .then(|| a.text(TextRole::Body).child("Nenhuma alteração pendente.")),
            )
            .child(
                a.button(
                    "discard-all-staged",
                    "Descartar todas",
                    ButtonStyle::Outline,
                    None,
                )
                .disabled(applying || changes.is_empty())
                .on_click(cx.listener(|view, _, _, cx| {
                    view.queue.update(cx, |queue, cx| {
                        if !queue.applying {
                            queue.changes.clear();
                            cx.notify();
                        }
                    })
                })),
            )
            .child(
                a.button(
                    "apply-staged",
                    if applying {
                        "Aplicando…"
                    } else {
                        "Confirmar e aplicar"
                    },
                    ButtonStyle::Primary,
                    None,
                )
                .disabled(applying || changes.is_empty())
                .on_click(cx.listener(|view, _, window, cx| view.apply(window, cx))),
            )
    }
}

#[cfg(feature = "visual-check")]
pub(crate) async fn capture_partial(
    handle: gpui_kit::AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut gpui_kit::AsyncApp,
    output: &std::path::Path,
) -> Value {
    use gpui_kit::test::TestWindowExt;
    use std::time::{Duration, Instant};
    let snapshot = crate::wait_for_snapshot(handle, view, cx).await;
    let columns = snapshot["columns"].as_array().unwrap();
    let column = |name| columns.iter().position(|column| column == name).unwrap();
    for (name, value) in [("title", "\"batch saved\""), ("amount", "11")] {
        handle
            .update(cx, |_, window, cx| {
                window.render_frame(cx);
                window
                    .within(("result", 0_usize))
                    .click(("cell", column(name) + 1), cx);
                window.render_frame(cx);
                window.click("edit-cell", cx);
                window.render_frame(cx);
                window.click("edit-cell-value", cx);
                window.press("ctrl-a", cx);
                window.input(value, cx);
                window.click("stage-cell", cx);
            })
            .unwrap();
    }
    let before = handle
        .update(cx, |_, _, cx| {
            assert_eq!(view.read(cx).edits.read(cx).len(), 2);
            view.read(cx).connections.active_http().unwrap()
        })
        .unwrap();
    query::worker().spawn_blocking(move || {
        let result: Value = before.post("/query", &serde_json::json!({"query": "UPDATE verification_edits SET amount = 77 WHERE title = 'after'"})).unwrap();
        assert_eq!(result["affected_rows"], 1);
    }).await.unwrap();
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click("open-edit-review", cx);
            window.render_frame(cx);
            window.click("apply-staged", cx);
        })
        .unwrap();
    let deadline = Instant::now() + Duration::from_secs(12);
    loop {
        let ready = handle
            .update(cx, |_, _, cx| {
                let workspace = view.read(cx);
                let queue = workspace.edits.read(cx);
                !queue.applying
                    && queue.len() == 1
                    && queue.error().is_some_and(|error| error.contains("mudou"))
            })
            .unwrap();
        if ready {
            break;
        }
        assert!(
            Instant::now() < deadline,
            "partial mutation did not leave the conflicting item in the review"
        );
        cx.background_executor()
            .timer(Duration::from_millis(60))
            .await;
    }
    let snapshot = crate::wait_for_snapshot(handle, view, cx).await;
    assert_eq!(snapshot["rows"][0][column("title")], "batch saved");
    assert_eq!(snapshot["rows"][0][column("amount")], 77);
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window
                .render_to_image()
                .unwrap()
                .save(output.join("gpui-edit-conflict.png"))
                .unwrap();
            window.click("discard-all-staged", cx);
            window.close_dialog(cx);
        })
        .unwrap();
    assert_eq!(
        handle
            .update(cx, |_, _, cx| view.read(cx).edits.read(cx).len())
            .unwrap(),
        0
    );
    serde_json::json!({"committed": 1, "conflict_preserved": true, "discarded": true})
}

#[cfg(feature = "visual-check")]
pub(crate) async fn capture_models(
    handle: gpui_kit::AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut gpui_kit::AsyncApp,
    output: &std::path::Path,
) -> Value {
    use gpui_kit::test::TestWindowExt;
    use serde_json::json;

    let mut evidence = json!({});
    for (collection, name, column, accepted, competing) in [
        (
            "verification_document_edits",
            "document",
            "body",
            json!({"title":"aprovado","meta":{"checks":[1,2]}}),
            json!({"title":"outro cliente","meta":{"checks":[3]}}),
        ),
        (
            "verification_kv_edits",
            "kv",
            "value",
            json!(["aprovado",{"version":2}]),
            json!({"version":3,"items":["outro cliente"]}),
        ),
    ] {
        crate::specialized::capture::open_tab(handle, view, cx, collection).await;
        stage_record(handle, cx, &accepted);
        handle
            .update(cx, |_, window, cx| {
                window.render_frame(cx);
                assert!(window.find(("record-pending", 0_usize)).visible());
                window.click(("result-renderer", 1_usize), cx);
                window.render_frame(cx);
                window
                    .within(("result", 0_usize))
                    .click(("cell", 1_usize), cx);
                let workspace = view.read(cx);
                let doc = workspace.active_document().unwrap();
                let record = doc.explorer.as_ref().unwrap().active_record().unwrap();
                let source = doc.result.as_ref().unwrap().as_ref().unwrap();
                let index = source
                    .columns
                    .iter()
                    .position(|field| field == column)
                    .unwrap();
                assert!(record.values[index].starts_with("Pendente · "));
                assert_ne!(
                    source.records[0][index], accepted,
                    "staged edit changed the server snapshot"
                );
                window.render_frame(cx);
                window
                    .render_to_image()
                    .unwrap()
                    .save(output.join(format!("gpui-{name}-pending.png")))
                    .unwrap();
                window.click("open-edit-review", cx);
                window.render_frame(cx);
                window.find("review-edits");
                window.click("apply-staged", cx);
            })
            .unwrap();
        wait_model_edit(handle, view, cx, false).await;
        let snapshot = crate::wait_for_snapshot(handle, view, cx).await;
        let columns = snapshot["columns"].as_array().unwrap();
        let index = columns.iter().position(|field| field == column).unwrap();
        assert_eq!(snapshot["rows"][0][index], accepted);

        handle
            .update(cx, |_, window, cx| {
                window.close_dialog(cx);
                window.render_frame(cx);
                window.click(("result-renderer", 0_usize), cx);
            })
            .unwrap();
        stage_record(handle, cx, &json!({"title":"alteração em conflito"}));
        let statement = if name == "document" {
            let rid = columns.iter().position(|field| field == "rid").unwrap();
            let rid = snapshot["rows"][0][rid].as_u64().unwrap();
            format!("UPDATE verification_document_edits SET body = {competing} WHERE rid = {rid}")
        } else {
            format!("KV PUT {collection}.'client''s.key' = {competing}")
        };
        second_client(handle, view, cx, statement).await;
        handle
            .update(cx, |_, window, cx| {
                window.render_frame(cx);
                window.click("open-edit-review", cx);
                window.render_frame(cx);
                window.click("apply-staged", cx);
            })
            .unwrap();
        wait_model_edit(handle, view, cx, true).await;
        handle
            .update(cx, |_, window, cx| {
                window.render_frame(cx);
                window
                    .render_to_image()
                    .unwrap()
                    .save(output.join(format!("gpui-{name}-edit-conflict.png")))
                    .unwrap();
                window.click("discard-all-staged", cx);
                window.close_dialog(cx);
                window.render_frame(cx);
                window.click("refresh-collection", cx);
            })
            .unwrap();
        let reloaded = crate::wait_for_snapshot(handle, view, cx).await;
        let index = reloaded["columns"]
            .as_array()
            .unwrap()
            .iter()
            .position(|field| field == column)
            .unwrap();
        assert_eq!(reloaded["rows"][0][index], competing);
        evidence[name] =
            json!({"staged_in_grid": true, "confirmed": true, "conflict_preserved": true});
    }
    evidence
}

#[cfg(feature = "visual-check")]
async fn second_client(
    handle: gpui_kit::AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut gpui_kit::AsyncApp,
    statement: String,
) {
    let api = handle
        .update(cx, |_, _, cx| {
            view.read(cx).connections.active_http().unwrap()
        })
        .unwrap();
    query::worker()
        .spawn_blocking(move || {
            let result: Value = api
                .post("/query", &serde_json::json!({"query": statement}))
                .unwrap();
            assert_eq!(result["affected_rows"], 1, "{result}");
        })
        .await
        .unwrap();
}

#[cfg(feature = "visual-check")]
pub(crate) async fn capture_graph_properties(
    handle: gpui_kit::AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut gpui_kit::AsyncApp,
    output: &std::path::Path,
) -> Value {
    use gpui_kit::component::WindowExt;
    use gpui_kit::test::TestWindowExt;
    use serde_json::json;
    let collection = "verification_graph";
    crate::specialized::capture::open_tab(handle, view, cx, collection).await;
    let preview = crate::wait_for_snapshot(handle, view, cx).await;
    let fields = preview["columns"].as_array().unwrap();
    let index = |name| fields.iter().position(|field| field == name).unwrap();
    let property = index("edit_status");
    let mut evidence = json!({});
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click(("result-renderer", 1_usize), cx);
        })
        .unwrap();

    for (name, label, target) in [("node", "gateway", "NODES"), ("edge", "routes", "EDGES")] {
        let preview = crate::wait_for_snapshot(handle, view, cx).await;
        let rows = preview["rows"].as_array().unwrap();
        let row = rows
            .iter()
            .position(|r| r[index("label")] == label)
            .unwrap();
        let rid = rows[row][index("rid")].as_u64().unwrap();
        assert_eq!(rows[row][property], "before");
        let stage = |cx: &mut gpui_kit::AsyncApp, value: &str| {
            handle
                .update(cx, |_, window, cx| {
                    window.render_frame(cx);
                    window
                        .within(("result", row))
                        .click(("cell", property + 1), cx);
                    window.render_frame(cx);
                    window.click("edit-cell", cx);
                    window.render_frame(cx);
                    window.click("edit-cell-value", cx);
                    window.press("ctrl-a", cx);
                    window.input(&json!(value).to_string(), cx);
                    window.click("stage-cell", cx);
                })
                .unwrap();
        };
        let apply = |cx: &mut gpui_kit::AsyncApp| {
            handle
                .update(cx, |_, window, cx| {
                    window.render_frame(cx);
                    window.click("open-edit-review", cx);
                    window.render_frame(cx);
                    window.click("apply-staged", cx);
                })
                .unwrap();
        };
        stage(cx, "saved");
        assert_eq!(
            handle
                .update(cx, |_, _, cx| view.read(cx).edits.read(cx).len())
                .unwrap(),
            1
        );
        apply(cx);
        wait_model_edit(handle, view, cx, false).await;
        let saved = crate::wait_for_snapshot(handle, view, cx).await;
        assert_eq!(saved["rows"][row][property], "saved");
        handle
            .update(cx, |_, window, cx| window.close_dialog(cx))
            .unwrap();

        stage(cx, "stale edit");
        second_client(handle, view, cx, format!(
            "UPDATE {collection} {target} SET edit_status = 'other client' WHERE rid = {rid} AND edit_status = 'saved' CLAIM LIMIT 1 ORDER BY rid"
        )).await;
        apply(cx);
        wait_model_edit(handle, view, cx, true).await;
        handle
            .update(cx, |_, window, cx| {
                window.render_frame(cx);
                window
                    .render_to_image()
                    .unwrap()
                    .save(output.join(format!("gpui-graph-{name}-edit-conflict.png")))
                    .unwrap();
                window.click("discard-all-staged", cx);
                window.close_dialog(cx);
                window.render_frame(cx);
                window.click("refresh-collection", cx);
            })
            .unwrap();
        let refreshed = crate::wait_for_snapshot(handle, view, cx).await;
        assert_eq!(refreshed["rows"][row][index("rid")].as_u64(), Some(rid));
        assert_eq!(refreshed["rows"][row][property], "other client");
        evidence[name] =
            json!({"confirmed": true, "conflict_preserved": true, "rid_unchanged": true});
    }
    evidence
}

#[cfg(feature = "visual-check")]
pub(crate) async fn capture_conditional_guards(
    handle: gpui_kit::AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut gpui_kit::AsyncApp,
    output: &std::path::Path,
) -> Value {
    use gpui_kit::test::TestWindowExt;
    use serde_json::json;
    let collection = "verification_kv_null_edits";
    crate::specialized::capture::open_tab(handle, view, cx, collection).await;
    let preview = crate::wait_for_snapshot(handle, view, cx).await;
    let value = preview["columns"]
        .as_array()
        .unwrap()
        .iter()
        .position(|field| field == "value")
        .unwrap();
    assert_eq!(preview["rows"][0][value], Value::Null);
    let apply = |cx: &mut gpui_kit::AsyncApp| {
        handle
            .update(cx, |_, window, cx| {
                window.render_frame(cx);
                window.click("open-edit-review", cx);
                window.render_frame(cx);
                window.click("apply-staged", cx);
            })
            .unwrap();
    };
    let reload = |cx: &mut gpui_kit::AsyncApp, failed: bool| {
        handle
            .update(cx, |_, window, cx| {
                window.render_frame(cx);
                if failed {
                    window.click("discard-all-staged", cx);
                }
                window.close_dialog(cx);
                window.render_frame(cx);
                window.click("refresh-collection", cx);
            })
            .unwrap();
    };
    stage_record(handle, cx, &json!("confirmado"));
    apply(cx);
    let committed = model_edit_error(handle, view, cx).await.is_none();
    let final_value = if committed {
        let saved = crate::wait_for_snapshot(handle, view, cx).await;
        assert_eq!(saved["rows"][0][value], "confirmado");
        second_client(
            handle,
            view,
            cx,
            format!("KV PUT {collection}.'nullable.key' = NULL"),
        )
        .await;
        reload(cx, false);
        let refreshed = crate::wait_for_snapshot(handle, view, cx).await;
        assert_eq!(refreshed["rows"][0][value], Value::Null);
        stage_record(handle, cx, &json!("edição antiga"));
        second_client(
            handle,
            view,
            cx,
            format!("KV PUT {collection}.'nullable.key' = 'outro cliente'"),
        )
        .await;
        apply(cx);
        wait_model_edit(handle, view, cx, true).await;
        handle
            .update(cx, |_, window, cx| {
                window.render_frame(cx);
                window
                    .render_to_image()
                    .unwrap()
                    .save(output.join("gpui-kv-null-edit-conflict.png"))
                    .unwrap();
            })
            .unwrap();
        json!("outro cliente")
    } else {
        Value::Null
    };
    reload(cx, true);
    let refreshed = crate::wait_for_snapshot(handle, view, cx).await;
    assert_eq!(refreshed["rows"][0][value], final_value);

    json!({"kv_null_confirmed": committed, "kv_null_conflict_preserved": committed,
        "kv_null_legacy_preserved": !committed})
}

#[cfg(feature = "visual-check")]
pub(crate) async fn capture_vector_edits(
    handle: gpui_kit::AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut gpui_kit::AsyncApp,
    output: &std::path::Path,
) -> Value {
    use gpui_kit::test::TestWindowExt;
    use serde_json::json;
    let collection = "verification_vectors";
    crate::specialized::capture::open_tab(handle, view, cx, collection).await;
    let first = crate::wait_for_snapshot(handle, view, cx).await;
    let columns = first["columns"].as_array().unwrap().clone();
    let column = |name: &str| {
        columns
            .iter()
            .position(|column| column == name)
            .expect("vector preview field")
    };
    let rid = first["rows"]
        .as_array()
        .unwrap()
        .iter()
        .find(|row| row[column("content")] == "gateway runbook")
        .expect("vector fixture")[column("rid")]
    .as_u64()
    .unwrap();
    let locate = |snapshot: &Value| {
        snapshot["rows"]
            .as_array()
            .unwrap()
            .iter()
            .position(|row| row[column("rid")].as_u64() == Some(rid))
            .unwrap()
    };
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click(("result-renderer", 1_usize), cx);
        })
        .unwrap();
    let stage =
        async |cx: &mut gpui_kit::AsyncApp, row: usize, field: &'static str, value: &Value| {
            handle
                .update(cx, |_, window, cx| {
                    window.render_frame(cx);
                    window
                        .within(("result", row))
                        .click(("cell", column("content") + 1), cx);
                    window.render_frame(cx);
                    if field == "content" {
                        window.click("edit-cell", cx);
                    } else {
                        window.click(
                            if field == "dense" {
                                "edit-vector-dense"
                            } else {
                                "edit-vector-sparse"
                            },
                            cx,
                        );
                    }
                })
                .unwrap();
            let deadline = std::time::Instant::now() + std::time::Duration::from_secs(10);
            loop {
                let ready = handle
                    .update(cx, |_, window, cx| {
                        window.render_frame(cx);
                        window.try_find("edit-cell-value").is_some()
                    })
                    .unwrap();
                if ready {
                    break;
                }
                assert!(
                    std::time::Instant::now() < deadline,
                    "vector editor could not load {field}"
                );
                cx.background_executor()
                    .timer(std::time::Duration::from_millis(50))
                    .await;
            }
            handle
                .update(cx, |_, window, cx| {
                    window.render_frame(cx);
                    window.click("edit-cell-value", cx);
                    window.press("ctrl-a", cx);
                    window.input(&value.to_string(), cx);
                    window.click("stage-cell", cx);
                })
                .unwrap();
        };
    let apply = |cx: &mut gpui_kit::AsyncApp| {
        handle
            .update(cx, |_, window, cx| {
                window.render_frame(cx);
                window.click("open-edit-review", cx);
                window.render_frame(cx);
                window.click("apply-staged", cx);
            })
            .unwrap();
    };
    let close = |cx: &mut gpui_kit::AsyncApp, conflict: bool| {
        handle
            .update(cx, |_, window, cx| {
                window.render_frame(cx);
                if conflict {
                    window.click("discard-all-staged", cx);
                }
                window.close_dialog(cx);
                window.render_frame(cx);
                window.click("refresh-collection", cx);
            })
            .unwrap();
    };
    let mut snapshot = first;
    let api = handle
        .update(cx, |_, _, cx| {
            view.read(cx).connections.active_http().unwrap()
        })
        .unwrap();
    let read = |snapshot: &Value, field: &'static str| {
        let content =
            (field == "content").then(|| snapshot["rows"][locate(snapshot)][column(field)].clone());
        let api = api.clone();
        async move {
            if let Some(content) = content {
                content
            } else {
                query::worker()
                    .spawn_blocking(move || api.vector_field(collection, rid, field))
                    .await
                    .unwrap()
                    .unwrap()
            }
        }
    };
    let mut verified = json!({});
    for (field, accepted, other) in [
        (
            "content",
            json!("texto confirmado"),
            json!("texto concorrente"),
        ),
        ("dense", json!([0.75, 0.25]), json!([0.25, 0.75])),
        (
            "sparse",
            json!({"indices":[0],"values":[0.5],"dimension":2}),
            json!({"indices":[1],"values":[0.25],"dimension":2}),
        ),
    ] {
        let row = locate(&snapshot);
        let before = read(&snapshot, field).await;
        stage(cx, row, field, &accepted).await;
        apply(cx);
        let committed = model_edit_error(handle, view, cx).await.is_none();
        close(cx, !committed);
        snapshot = crate::wait_for_snapshot(handle, view, cx).await;
        let row = locate(&snapshot);
        assert_eq!(
            &read(&snapshot, field).await,
            if committed { &accepted } else { &before }
        );
        if committed {
            stage(cx, row, field, &before).await;
            let api = handle
                .update(cx, |_, _, cx| {
                    view.read(cx).connections.active_http().unwrap()
                })
                .unwrap();
            let value = other.clone();
            let result = query::worker()
                .spawn_blocking(move || {
                    api.compare_vector_field(collection, rid, field, &accepted, &value)
                })
                .await
                .unwrap()
                .unwrap();
            assert_eq!(
                result,
                Some(1),
                "second client's conditional vector mutation"
            );
            apply(cx);
            wait_model_edit(handle, view, cx, true).await;
            handle
                .update(cx, |_, window, cx| {
                    window.render_frame(cx);
                    window
                        .render_to_image()
                        .unwrap()
                        .save(output.join(format!("gpui-vector-{field}-edit-conflict.png")))
                        .unwrap();
                })
                .unwrap();
            close(cx, true);
            snapshot = crate::wait_for_snapshot(handle, view, cx).await;
            assert_eq!(read(&snapshot, field).await, other);
        }
        verified[field] = json!({"confirmed": committed, "conflict_preserved": committed, "legacy_preserved": !committed});
    }
    verified
}

#[cfg(feature = "visual-check")]
fn stage_record(handle: gpui_kit::AnyWindowHandle, cx: &mut gpui_kit::AsyncApp, value: &Value) {
    use gpui_kit::test::TestWindowExt;
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click(("edit-record", 0_usize), cx);
            window.render_frame(cx);
            window.click("edit-cell-value", cx);
            window.press("ctrl-a", cx);
            window.input(&value.to_string(), cx);
            window.click("stage-cell", cx);
        })
        .unwrap();
}

#[cfg(feature = "visual-check")]
async fn wait_model_edit(
    handle: gpui_kit::AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut gpui_kit::AsyncApp,
    conflict: bool,
) {
    let error = model_edit_error(handle, view, cx).await;
    if conflict {
        assert!(error.is_some_and(|error| error.contains("mudou")));
    } else {
        assert!(error.is_none(), "{error:?}");
    }
}

#[cfg(feature = "visual-check")]
async fn model_edit_error(
    handle: gpui_kit::AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut gpui_kit::AsyncApp,
) -> Option<String> {
    use std::time::{Duration, Instant};
    let deadline = Instant::now() + Duration::from_secs(10);
    loop {
        let (pending, applying, error) = handle
            .update(cx, |_, _, cx| {
                let queue = view.read(cx).edits.read(cx);
                (
                    queue.len(),
                    queue.applying,
                    queue.error().map(str::to_owned),
                )
            })
            .unwrap();
        if !applying && (pending == 0 || error.is_some()) {
            assert_eq!(pending, usize::from(error.is_some()));
            return error;
        }
        assert!(Instant::now() < deadline, "model edit did not finish");
        cx.background_executor()
            .timer(Duration::from_millis(50))
            .await;
    }
}
