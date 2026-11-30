use crate::{SqlWorkspace, api::ServerApi};
use gpui_kit::{
    AppContext, Context, InteractiveElement, IntoElement, ParentElement, Render,
    StatefulInteractiveElement, Styled, TestSupportExt, Window, div, px,
};
use reddb_gpui::{Appearance, ButtonStyle, TextRole};
use serde::Deserialize;
use std::{collections::VecDeque, time::Duration};

const OPERATIONS: [(&str, &str); 3] = [
    ("insert", "Inserções"),
    ("update", "Atualizações"),
    ("delete", "Exclusões"),
];

#[derive(Deserialize)]
struct Event {
    lsn: u64,
    operation: String,
    collection: String,
    kind: String,
    rid: Option<u64>,
}

#[derive(Deserialize)]
struct Batch {
    ok: bool,
    next_lsn: u64,
    events: Vec<Event>,
}

pub(crate) struct View {
    appearance: Appearance,
    collection: Option<String>,
    events: VecDeque<Event>,
    displayed: [bool; 3],
    paused: bool,
    status: Option<String>,
}

impl View {
    pub(crate) fn open(
        workspace: &SqlWorkspace,
        collection: Option<String>,
        window: &mut Window,
        cx: &mut Context<SqlWorkspace>,
    ) {
        let appearance = workspace.appearance.clone();
        let api = workspace.connections.active_http();
        let view = cx.new(|cx: &mut Context<Self>| {
            if let Some(api) = api.clone() {
                cx.spawn(async move |owner, cx| {
                    let mut cursor = 0;
                    loop {
                        if owner.upgrade().is_none() {
                            break;
                        }
                        let api = api.clone();
                        let result = crate::query::worker()
                            .spawn_blocking(move || poll(&api, cursor))
                            .await
                            .map_err(|error| error.to_string())
                            .and_then(|result| result);
                        let delay = match &result {
                            Ok(batch) if batch.events.len() == 100 && batch.next_lsn > cursor => {
                                100
                            }
                            Err(_) => 3000,
                            _ => 1000,
                        };
                        if owner
                            .update(cx, |view, cx| {
                                match result {
                                    Ok(batch) => {
                                        view.status = None;
                                        let events = batch
                                            .events
                                            .into_iter()
                                            .filter(|event| event.lsn > cursor);
                                        if !view.paused {
                                            for event in events.filter(|event| {
                                                view.collection
                                                    .as_ref()
                                                    .is_none_or(|name| *name == event.collection)
                                            }) {
                                                view.events.push_front(event);
                                            }
                                            view.events.truncate(500);
                                        }
                                        cursor = cursor.max(batch.next_lsn);
                                    }
                                    Err(error) => view.status = Some(error),
                                }
                                cx.notify();
                            })
                            .is_err()
                        {
                            break;
                        }
                        cx.background_executor()
                            .timer(Duration::from_millis(delay))
                            .await;
                    }
                })
                .detach();
            }
            Self {
                appearance: appearance.clone(),
                collection: collection.clone(),
                events: VecDeque::new(),
                displayed: [true; 3],
                paused: false,
                status: api
                    .is_none()
                    .then(|| "Configure a API HTTP do perfil ativo em Conexões.".into()),
            }
        });
        appearance.open_dialog(window, cx, "Alterações ao vivo", move |_| view.clone());
    }
}

fn poll(api: &ServerApi, cursor: u64) -> Result<Batch, String> {
    let batch: Batch = api.get_with_query(
        "/changes",
        &[("since_lsn", &cursor.to_string()), ("limit", "100")],
    )?;
    batch
        .ok
        .then_some(batch)
        .ok_or_else(|| "O RedDB recusou a leitura de alterações.".into())
}

impl Render for View {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        let filters = OPERATIONS
            .into_iter()
            .enumerate()
            .map(|(index, (_, label))| {
                a.button(
                    ("change-filter", index),
                    label,
                    ButtonStyle::Segment {
                        selected: self.displayed[index],
                    },
                    None,
                )
                .on_click(cx.listener(move |view, _, _, cx| {
                    view.displayed[index] = !view.displayed[index];
                    cx.notify();
                }))
            });
        let matching = self.events.iter().filter(|event| {
            OPERATIONS
                .iter()
                .position(|(operation, _)| *operation == event.operation)
                .is_none_or(|index| self.displayed[index])
        });
        div()
            .id("live-changes")
            .test_support()
            .flex()
            .flex_col()
            .gap(a.spacing().gap())
            .child(
                a.text(TextRole::Caption).child(
                    self.collection
                        .as_deref()
                        .unwrap_or("Todas as coleções")
                        .to_owned(),
                ),
            )
            .child(
                div()
                    .flex()
                    .flex_wrap()
                    .gap(a.spacing().gap())
                    .child(
                        a.button(
                            "change-pause",
                            if self.paused { "Retomar" } else { "Pausar" },
                            ButtonStyle::Outline,
                            None,
                        )
                        .on_click(cx.listener(|view, _, _, cx| {
                            view.paused = !view.paused;
                            cx.notify();
                        })),
                    )
                    .children(filters)
                    .child(
                        a.button("change-clear", "Limpar", ButtonStyle::Outline, None)
                            .on_click(cx.listener(|view, _, _, cx| {
                                view.events.clear();
                                cx.notify();
                            })),
                    ),
            )
            .child(
                div()
                    .id("change-events")
                    .overflow_y_scroll()
                    .max_h(px(330.))
                    .flex()
                    .flex_col()
                    .children(
                        self.status
                            .iter()
                            .map(|status| a.text(TextRole::Body).child(status.clone())),
                    )
                    .children((self.status.is_none() && self.events.is_empty()).then(|| {
                        a.text(TextRole::Body).child(if self.paused {
                            "Captura pausada."
                        } else {
                            "Aguardando mudanças no RedDB…"
                        })
                    }))
                    .children(matching.map(|event| {
                        div()
                            .id(("change-event", event.lsn as usize))
                            .test_support()
                            .flex()
                            .gap(a.spacing().gap())
                            .child(
                                a.text(TextRole::Code)
                                    .child(format!("LSN {} · {}", event.lsn, event.operation)),
                            )
                            .child(
                                a.text(TextRole::Caption)
                                    .child(format!("{} · {}", event.collection, event.kind)),
                            )
                            .children(
                                event.rid.map(|rid| {
                                    a.text(TextRole::Caption).child(format!("RID {rid}"))
                                }),
                            )
                    })),
            )
    }
}
