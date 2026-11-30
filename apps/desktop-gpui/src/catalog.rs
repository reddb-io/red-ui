use crate::{
    SqlWorkspace,
    query::{self, Database, QueryResult, quoted_identifier, quoted_text},
};
use gpui_kit::component::Disableable;
use gpui_kit::{
    AnyElement, AppContext, Context, InteractiveElement, IntoElement, ParentElement, Render,
    StatefulInteractiveElement, Styled, TestSupportExt, Window, div, px,
};
use reddb_gpui::{Appearance, ButtonStyle, TextRole};
use serde_json::{Map, Value};

#[derive(Clone, Copy)]
pub(crate) enum Page {
    Metadata,
    History,
}

#[derive(Default)]
struct Metadata {
    fields: Map<String, Value>,
    columns: Vec<Map<String, Value>>,
}

struct Commit {
    hash: String,
    message: String,
    author: String,
    timestamp: Option<i64>,
}

struct History {
    enabled: bool,
    commits: Vec<Commit>,
    from: Option<usize>,
    to: Option<usize>,
    diff: Option<Vec<Map<String, Value>>>,
}

enum Content {
    Metadata(Metadata),
    History(History),
}

pub(crate) struct View {
    appearance: Appearance,
    db: Database,
    name: String,
    can_enable: bool,
    page: Page,
    content: Option<Content>,
    busy: bool,
    error: Option<String>,
}

fn rows(result: QueryResult) -> Vec<Map<String, Value>> {
    result
        .records
        .into_iter()
        .map(|row| result.columns.iter().cloned().zip(row).collect())
        .collect()
}

fn text(row: &Map<String, Value>, key: &str) -> String {
    row.get(key)
        .and_then(Value::as_str)
        .unwrap_or_default()
        .to_owned()
}

async fn fetch(db: &Database, name: &str, page: Page) -> Result<Content, String> {
    let target = quoted_text(name);
    match page {
        Page::Metadata => {
            let fields = rows(
                db.run(&format!(
                    "SELECT * FROM red.collections WHERE name = {target} LIMIT 1"
                ))
                .await?,
            )
            .into_iter()
            .next()
            .ok_or_else(|| "O catálogo não retornou a coleção.".to_owned())?;
            let columns = rows(
                db.run(&format!(
                    "SELECT * FROM red.columns WHERE collection = {target} ORDER BY name LIMIT 100"
                ))
                .await?,
            );
            Ok(Content::Metadata(Metadata { fields, columns }))
        }
        Page::History => {
            let enabled = rows(
                db.run(&format!(
                    "SELECT versioned FROM red.versioned WHERE collection = {target} LIMIT 1"
                ))
                .await?,
            )
            .first()
            .and_then(|row| row.get("versioned"))
            .and_then(Value::as_bool)
                == Some(true);
            let commits = if enabled {
                rows(db.run("SELECT hash, message, author_name, timestamp_ms FROM red.commits ORDER BY height DESC LIMIT 40").await?)
                    .into_iter().filter_map(|row| {
                        let hash = text(&row, "hash");
                        (hash.len() == 64 && hash.bytes().all(|byte| byte.is_ascii_hexdigit())).then(|| Commit {
                            hash, message: text(&row, "message"), author: text(&row, "author_name"), timestamp: row.get("timestamp_ms").and_then(Value::as_i64),
                        })
                    }).collect::<Vec<_>>()
            } else {
                Vec::new()
            };
            let from = (commits.len() >= 2).then_some(1);
            let to = (!commits.is_empty()).then_some(0);
            Ok(Content::History(History {
                enabled,
                commits,
                from,
                to,
                diff: None,
            }))
        }
    }
}

impl View {
    pub(crate) fn open(
        workspace: &mut SqlWorkspace,
        page: Page,
        window: &mut Window,
        cx: &mut Context<SqlWorkspace>,
    ) {
        let Some(doc) = workspace.active_document() else {
            return;
        };
        let (Some(name), Some(db)) = (doc.collection.clone(), workspace.db.clone()) else {
            return;
        };
        let can_enable = !doc.system_collection;
        let appearance = workspace.appearance.clone();
        let title = match page {
            Page::Metadata => "Metadados",
            Page::History => "Histórico",
        };
        let view = cx.new(|cx| {
            let mut view = Self {
                appearance: appearance.clone(),
                db,
                name: name.clone(),
                can_enable,
                page,
                content: None,
                busy: false,
                error: None,
            };
            view.refresh(false, cx);
            view
        });
        appearance.open_dialog(window, cx, format!("{title} · {name}"), move |_| {
            view.clone()
        });
    }

    fn refresh(&mut self, enable: bool, cx: &mut Context<Self>) {
        if self.busy {
            return;
        }
        let db = self.db.clone();
        let name = self.name.clone();
        let page = self.page;
        self.busy = true;
        self.error = None;
        let task = query::worker().spawn(async move {
            if enable {
                db.run(&format!(
                    "ALTER TABLE {} SET VERSIONED = true",
                    quoted_identifier(&name)
                ))
                .await?;
            }
            fetch(&db, &name, page).await
        });
        cx.spawn(async move |owner, cx| {
            let outcome = task
                .await
                .map_err(|error| error.to_string())
                .and_then(|result| result);
            let _ = owner.update(cx, |view, cx| {
                view.busy = false;
                match outcome {
                    Ok(content) => view.content = Some(content),
                    Err(error) => view.error = Some(error),
                }
                cx.notify();
            });
        })
        .detach();
        cx.notify();
    }

    fn compare(&mut self, cx: &mut Context<Self>) {
        let Some(Content::History(history)) = self.content.as_mut().filter(|_| !self.busy) else {
            return;
        };
        let (Some(from), Some(to)) = (history.from, history.to) else {
            return;
        };
        if from == to {
            return;
        }
        history.diff = None;
        self.busy = true;
        self.error = None;
        let db = self.db.clone();
        let sql = format!(
            "SELECT * FROM red.diff({}, {}) WHERE collection = {} LIMIT 200",
            quoted_text(&history.commits[from].hash),
            quoted_text(&history.commits[to].hash),
            quoted_text(&self.name)
        );
        let task = query::worker().spawn(async move { db.run(&sql).await.map(rows) });
        cx.spawn(async move |owner, cx| {
            let outcome = task
                .await
                .map_err(|error| error.to_string())
                .and_then(|result| result);
            let _ = owner.update(cx, |view, cx| {
                view.busy = false;
                match outcome {
                    Ok(rows) => {
                        if let Some(Content::History(history)) = view.content.as_mut() {
                            history.diff = Some(rows);
                        }
                    }
                    Err(error) => view.error = Some(error),
                }
                cx.notify();
            });
        })
        .detach();
        cx.notify();
    }

    fn history(&self, state: &History, cx: &mut Context<Self>) -> AnyElement {
        let a = &self.appearance;
        if !state.enabled {
            return div()
                .id("catalog-history-disabled")
                .test_support()
                .flex()
                .flex_col()
                .gap(a.spacing().gap())
                .child(
                    a.text(TextRole::Body)
                        .child("Versionamento desativado nesta coleção."),
                )
                .children(self.can_enable.then(|| {
                    a.button(
                        "catalog-enable-vcs",
                        "Ativar versionamento",
                        ButtonStyle::Primary,
                        None,
                    )
                    .disabled(self.busy)
                    .on_click(cx.listener(|view, _, _, cx| view.refresh(true, cx)))
                }))
                .into_any_element();
        }
        let commits = &state.commits;
        let selector = |i: usize, from: bool| {
            let name = if from { "De" } else { "Até" };
            let selected = if from { state.from } else { state.to } == Some(i);
            a.button(
                (if from { "catalog-from" } else { "catalog-to" }, i),
                name,
                ButtonStyle::Segment { selected },
                None,
            )
            .disabled(self.busy)
            .on_click(cx.listener(move |view, _, _, cx| {
                if let Some(Content::History(history)) = view.content.as_mut() {
                    if from {
                        history.from = Some(i);
                    } else {
                        history.to = Some(i);
                    }
                    history.diff = None;
                    cx.notify();
                }
            }))
        };
        div()
            .id("catalog-history")
            .test_support()
            .flex()
            .flex_col()
            .gap(a.spacing().gap())
            .child(a.text(TextRole::Caption).child("Versionamento ativo"))
            .children(commits.is_empty().then(|| {
                a.text(TextRole::Body)
                    .child("O servidor ainda não tem commits.")
            }))
            .child(
                div()
                    .id("catalog-commits")
                    .max_h(px(180.))
                    .overflow_y_scroll()
                    .flex()
                    .flex_col()
                    .gap(a.spacing().gap())
                    .children(commits.iter().enumerate().map(|(i, commit)| {
                        let time = commit
                            .timestamp
                            .and_then(chrono::DateTime::from_timestamp_millis)
                            .map_or_else(String::new, |time| {
                                time.format("%d/%m %H:%M UTC").to_string()
                            });
                        div()
                            .id(("catalog-commit", i))
                            .test_support()
                            .flex()
                            .items_center()
                            .gap(a.spacing().gap())
                            .child(selector(i, true))
                            .child(selector(i, false))
                            .child(a.text(TextRole::Code).child(commit.hash[..10].to_owned()))
                            .child(
                                div()
                                    .flex()
                                    .flex_col()
                                    .min_w_0()
                                    .child(
                                        a.text(TextRole::Body)
                                            .truncate()
                                            .child(commit.message.clone()),
                                    )
                                    .child(
                                        a.text(TextRole::Caption)
                                            .truncate()
                                            .child(format!("{} · {time}", commit.author)),
                                    ),
                            )
                    })),
            )
            .child(
                a.button(
                    "catalog-compare",
                    "Comparar versões",
                    ButtonStyle::Primary,
                    None,
                )
                .disabled(
                    self.busy
                        || state.from.is_none()
                        || state.to.is_none()
                        || state.from == state.to,
                )
                .on_click(cx.listener(|view, _, _, cx| view.compare(cx))),
            )
            .children(state.diff.as_ref().map(|items| history_diff(a, items)))
            .into_any_element()
    }
}

fn history_diff(a: &Appearance, items: &[Map<String, Value>]) -> AnyElement {
    div()
        .id("catalog-diff")
        .test_support()
        .max_h(px(190.))
        .overflow_y_scroll()
        .flex()
        .flex_col()
        .gap(a.spacing().gap())
        .child(
            a.text(TextRole::Caption)
                .child(format!("{} registros na comparação", items.len())),
        )
        .children(items.is_empty().then(|| {
            a.text(TextRole::Body)
                .child("Sem mudanças nesta coleção entre os commits.")
        }))
        .children(items.iter().enumerate().map(|(i, entry)| {
            let before = entry.get("before").unwrap_or(&Value::Null);
            let after = entry.get("after").unwrap_or(&Value::Null);
            a.panel()
                .p(a.spacing().gap())
                .child(div().id(("catalog-diff-entry", i)).test_support().child(
                    a.text(TextRole::Heading).child(format!(
                        "{} · RID {}",
                        text(entry, "change"),
                        text(entry, "entity_id")
                    )),
                ))
                .children(
                    crate::specialized::diff_fields(before, after, false)
                        .into_iter()
                        .take(24)
                        .map(|(field, before, after)| {
                            div()
                                .id(gpui_kit::SharedString::from(format!(
                                    "catalog-diff-{field}"
                                )))
                                .test_support()
                                .child(
                                    a.text(TextRole::Code)
                                        .child(format!("{field} · {before} → {after}")),
                                )
                        }),
                )
        }))
        .into_any_element()
}

impl Render for View {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        let content = match self.content.as_ref() {
            Some(Content::Metadata(metadata)) => div()
                .id("catalog-metadata")
                .test_support()
                .max_h(px(380.))
                .overflow_y_scroll()
                .flex()
                .flex_col()
                .gap(a.spacing().gap())
                .children(
                    metadata
                        .fields
                        .iter()
                        .filter(|(_, value)| !value.is_null())
                        .map(|(key, value)| {
                            a.text(TextRole::Code).child(format!(
                                "{key} · {}",
                                value
                                    .as_str()
                                    .map_or_else(|| value.to_string(), str::to_owned)
                            ))
                        }),
                )
                .children(metadata.columns.iter().map(|column| {
                    let required = column.get("nullable").and_then(Value::as_bool) == Some(false);
                    let primary =
                        column.get("is_primary_key").and_then(Value::as_bool) == Some(true);
                    a.panel()
                        .p(a.spacing().gap())
                        .child(a.text(TextRole::Code).child(format!(
                            "{} · {}",
                            text(column, "name"),
                            text(column, "type")
                        )))
                        .children(required.then(|| a.text(TextRole::Caption).child("Obrigatória")))
                        .children(
                            primary.then(|| a.text(TextRole::Caption).child("Chave primária")),
                        )
                }))
                .into_any_element(),
            Some(Content::History(history)) => self.history(history, cx),
            None => div().into_any_element(),
        };
        div()
            .flex()
            .flex_col()
            .gap(a.spacing().gap())
            .child(
                a.button("catalog-refresh", "Recarregar", ButtonStyle::Outline, None)
                    .disabled(self.busy)
                    .on_click(cx.listener(|view, _, _, cx| view.refresh(false, cx))),
            )
            .children(
                self.busy
                    .then(|| a.text(TextRole::Caption).child("Consultando o RedDB…")),
            )
            .children(self.error.iter().map(|error| {
                a.text(TextRole::Body)
                    .text_color(a.palette().danger.gpui())
                    .child(error.clone())
            }))
            .child(content)
    }
}
