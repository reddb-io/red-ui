use crate::{
    SqlWorkspace,
    api::ServerApi,
    query::{self, Database},
};
use gpui_kit::{
    AppContext, Context, InteractiveElement, IntoElement, ParentElement, Render,
    StatefulInteractiveElement, Styled, TestSupportExt, Window, div, px,
};
use reddb_gpui::{Appearance, TextRole};
use serde_json::Value;

struct Entry {
    key: String,
    value: String,
}

pub(super) struct View {
    appearance: Appearance,
    result: Option<Vec<Entry>>,
}

impl View {
    pub(super) fn open(
        workspace: &mut SqlWorkspace,
        name: String,
        api: Option<ServerApi>,
        db: Option<Database>,
        window: &mut Window,
        cx: &mut Context<SqlWorkspace>,
    ) {
        let appearance = workspace.appearance.clone();
        let task = query::worker().spawn(async move { discover(api, db).await });
        let view = cx.new(|cx: &mut Context<Self>| {
            cx.spawn(async move |owner, cx| {
                let result = task.await.unwrap_or_else(|_| {
                    vec![Entry {
                        key: "Descoberta".into(),
                        value: "Consulta interrompida".into(),
                    }]
                });
                let _ = owner.update(cx, |view, cx| {
                    view.result = Some(result);
                    cx.notify();
                });
            })
            .detach();
            Self {
                appearance: appearance.clone(),
                result: None,
            }
        });
        appearance.open_dialog(window, cx, format!("Capacidades · {name}"), move |_| {
            view.clone()
        });
    }
}

async fn discover(api: Option<ServerApi>, db: Option<Database>) -> Vec<Entry> {
    let http = query::worker().spawn_blocking(move || api.as_ref().map(http_entries));
    let catalog = if let Some(db) = db {
        let collections = db
            .run("SELECT name FROM red.collections LIMIT 1")
            .await
            .is_ok();
        let history = db.run("SELECT hash FROM red.commits LIMIT 1").await.is_ok();
        vec![
            entry("Catálogo RedWire", available(collections)),
            entry("Histórico por SQL", available(history)),
        ]
    } else {
        Vec::new()
    };
    let mut entries = http
        .await
        .ok()
        .flatten()
        .unwrap_or_else(|| vec![entry("API HTTP", "Não configurada")]);
    entries.extend(catalog);
    entries
}

fn http_entries(api: &ServerApi) -> Vec<Entry> {
    let value: Value = match api.get("/capabilities") {
        Ok(value) => value,
        Err(error) if error.contains("HTTP 404") || error.contains("HTTP 501") => {
            return vec![
                entry(
                    "Cluster HTTP",
                    available(api.get::<Value>("/cluster/status").is_ok()),
                ),
                entry(
                    "Histórico HTTP",
                    available(
                        api.get_with_query::<Value>("/repo/commits", &[("limit", "1")])
                            .is_ok(),
                    ),
                ),
            ];
        }
        Err(error) => return vec![entry("API HTTP", &error)],
    };
    let mut entries = Vec::new();
    if let Some(version) = value["version"].as_str() {
        entries.push(entry("Versão", version));
    }
    for (group, label) in [
        ("api_contracts", "Protocolo"),
        ("build", "Recurso"),
        ("preview_features", "Prévia"),
    ] {
        if let Some(fields) = value[group].as_object() {
            entries.extend(fields.iter().filter_map(|(key, value)| {
                value["state"]
                    .as_str()
                    .map(|state| entry(&format!("{label} · {key}"), state))
            }));
        }
    }
    if let Some(features) = value["features"].as_array() {
        entries.extend(
            features
                .iter()
                .filter_map(Value::as_str)
                .map(|key| entry(key, "Anunciado pelo servidor")),
        );
    }
    if let Some(features) = value["capabilities"].as_object() {
        entries.extend(
            features.iter().filter_map(|(key, value)| {
                value.as_bool().map(|value| entry(key, available(value)))
            }),
        );
    }
    if let Some(role) = value["replication"]["role"].as_str() {
        entries.push(entry("Papel no cluster", role));
    }
    if let Some(auth) = value["auth"]["enabled"].as_bool() {
        entries.push(entry(
            "Autenticação",
            if auth { "Ativa" } else { "Desativada" },
        ));
    }
    if entries.is_empty() {
        entries.push(entry(
            "Descoberta HTTP",
            "O servidor não anunciou recursos.",
        ));
    }
    entries
}

fn available(value: bool) -> &'static str {
    if value {
        "Disponível nesta sessão"
    } else {
        "Indisponível nesta sessão"
    }
}
fn entry(key: &str, value: &str) -> Entry {
    Entry {
        key: key.to_owned(),
        value: value.to_owned(),
    }
}

impl Render for View {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        div()
            .id("server-capabilities")
            .max_h(px(440.))
            .overflow_y_scroll()
            .flex()
            .flex_col()
            .gap(a.spacing().gap())
            .children(
                self.result
                    .is_none()
                    .then(|| a.text(TextRole::Body).child("Consultando capacidades…")),
            )
            .children(self.result.as_ref().into_iter().flatten().map(|entry| {
                div()
                    .id(gpui_kit::SharedString::from(format!(
                        "capability-{}",
                        entry.key
                    )))
                    .test_support()
                    .flex()
                    .justify_between()
                    .gap(a.spacing().gap())
                    .child(a.text(TextRole::Caption).child(entry.key.clone()))
                    .child(a.text(TextRole::Code).child(entry.value.clone()))
            }))
    }
}
