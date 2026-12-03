use crate::api::ServerApi;
use gpui_kit::component::{Disableable, input::InputState};
use gpui_kit::{
    AppContext, Context, Entity, InteractiveElement, IntoElement, ParentElement, Render,
    ScrollHandle, StatefulInteractiveElement, Styled, TestSupportExt, Window, div,
};
use reddb_gpui::{Appearance, ButtonStyle, TextRole};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};

pub(crate) const CHECK_QUESTION: &str = "Quais coleções existem neste banco?";
const SUGGESTIONS: [&str; 3] = [
    CHECK_QUESTION,
    "Quais modelos de dados são usados?",
    "Como os registros estão organizados?",
];

#[derive(Deserialize, Serialize)]
struct Source {
    #[serde(default)]
    kind: String,
    urn: String,
    #[serde(alias = "payload")]
    content: String,
    score: Option<f64>,
}

#[derive(Deserialize, Serialize)]
struct Validation {
    ok: bool,
    #[serde(default)]
    warnings: Vec<ValidationIssue>,
    #[serde(default)]
    errors: Vec<ValidationIssue>,
}

#[derive(Deserialize, Serialize)]
#[serde(untagged)]
enum ValidationIssue {
    Text(String),
    Diagnostic { detail: String },
}

impl ValidationIssue {
    fn message(&self) -> &str {
        match self {
            Self::Text(text) => text,
            Self::Diagnostic { detail } => detail,
        }
    }
}

#[derive(Deserialize, Serialize)]
struct Citation {
    marker: usize,
    urn: String,
}

#[derive(Deserialize, Serialize)]
struct Reply {
    answer: String,
    #[serde(default)]
    sources_flat: Vec<Source>,
    #[serde(default, skip_serializing)]
    sources: Option<Value>,
    #[serde(default)]
    citations: Vec<Citation>,
    validation: Option<Validation>,
    provider: Option<String>,
    model: Option<String>,
    cache_hit: Option<bool>,
    cost_usd: Option<f64>,
    sql: Option<String>,
    final_query: Option<String>,
    executed_query: Option<String>,
    continuation: Option<String>,
    reasoning: Option<Trace>,
}

#[derive(Deserialize, Serialize)]
struct Trace {
    #[serde(default)]
    steps: Vec<Step>,
}

#[derive(Deserialize, Serialize)]
struct Step {
    sequence: usize,
    tool: String,
    purpose: Option<String>,
    sql: Option<String>,
    params: Option<Vec<Value>>,
    arguments: Option<Value>,
    observation: Option<Value>,
}

impl Reply {
    fn query(api: &ServerApi, question: &str, thread: &str) -> Result<Self, String> {
        let statement = format!(
            "ASK {} THREAD {}",
            crate::query::quoted_text(question),
            crate::query::quoted_text(thread)
        );
        let mut envelope: Value = api.post("/query", &json!({"query": statement}))?;
        if envelope["ok"] == false {
            return Err(envelope["error"]
                .as_str()
                .unwrap_or("O RedDB recusou ASK.")
                .to_owned());
        }
        let mut row = envelope["result"]["records"][0].take();
        if row.get("values").is_some() {
            row = row["values"].take();
        }
        serde_json::from_value(row)
            .map(Self::normalize_sources)
            .map_err(|error| format!("O RedDB não retornou a resposta do ASK. {error}"))
    }

    fn sql(&self) -> Option<&str> {
        self.final_query
            .as_deref()
            .or(self.executed_query.as_deref())
            .or(self.sql.as_deref())
    }

    fn source_links(&self) -> Vec<(usize, usize)> {
        if self.citations.is_empty() {
            return (0..self.sources_flat.len())
                .map(|index| (index + 1, index))
                .collect();
        }
        let mut links = Vec::new();
        for citation in &self.citations {
            if citation.marker > 0
                && !links.iter().any(|(marker, _)| *marker == citation.marker)
                && let Some(index) = self
                    .sources_flat
                    .iter()
                    .position(|source| source.urn == citation.urn)
            {
                links.push((citation.marker, index));
            }
        }
        links
    }

    fn normalize_sources(mut self) -> Self {
        let Some(sources) = self.sources.take().filter(|_| self.sources_flat.is_empty()) else {
            return self;
        };
        let groups = [
            ("table", &sources["tables"]),
            ("document", &sources["documents"]),
            ("vector", &sources["vectors"]),
            ("graph_node", &sources["graph"]["nodes"]),
            ("graph_edge", &sources["graph"]["edges"]),
            ("kv", &sources["key_values"]),
        ];
        self.sources_flat = groups
            .into_iter()
            .flat_map(|(kind, hits)| {
                hits.as_array()
                    .into_iter()
                    .flatten()
                    .filter_map(move |hit| {
                        let entity = hit.get("entity")?;
                        let collection = hit["collection"]
                            .as_str()
                            .or_else(|| entity["collection"].as_str())?;
                        let id = entity["id"]
                            .as_u64()
                            .map(|id| id.to_string())
                            .or_else(|| entity["id"].as_str().map(str::to_owned))?;
                        let content = entity["data"]["content"]
                            .as_str()
                            .or_else(|| entity["identity"]["label"].as_str())
                            .map(str::to_owned)
                            .unwrap_or_else(|| entity["data"].to_string());
                        Some(Source {
                            kind: kind.to_owned(),
                            urn: format!("reddb:{collection}/{id}"),
                            content,
                            score: hit["score"].as_f64(),
                        })
                    })
            })
            .take(120)
            .collect();
        self
    }
}

struct Message {
    question: String,
    response: Option<Result<Reply, String>>,
}

pub(crate) struct View {
    appearance: Appearance,
    api: Option<ServerApi>,
    input: Entity<InputState>,
    messages: Vec<Message>,
    transcript_scroll: ScrollHandle,
    source: Option<(usize, Option<usize>)>,
    via_sql: bool,
    continuation: Option<String>,
}

impl View {
    pub(crate) fn new(
        appearance: Appearance,
        api: Option<ServerApi>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) -> Self {
        Self {
            appearance,
            api,
            input: cx.new(|cx| {
                InputState::new(window, cx).placeholder("Pergunte sobre os dados deste banco…")
            }),
            messages: Vec::new(),
            transcript_scroll: ScrollHandle::new(),
            source: None,
            via_sql: false,
            continuation: Some("new".into()),
        }
    }

    fn send(&mut self, question: String, window: &mut Window, cx: &mut Context<Self>) {
        let Some(api) = self.api.clone().filter(|_| !self.waiting()) else {
            return;
        };
        let question = question.trim().to_owned();
        if question.is_empty() {
            return;
        }
        self.input
            .update(cx, |input, cx| input.set_value("", window, cx));
        let index = self.messages.len();
        self.messages.push(Message {
            question: question.clone(),
            response: None,
        });
        self.transcript_scroll.scroll_to_bottom();
        cx.notify();
        let Some(thread) = self.continuation.clone() else {
            self.messages[index].response = Some(Err(
                "O servidor não pode continuar esta conversa. Inicie uma nova conversa.".into(),
            ));
            return;
        };
        let via_sql = self.via_sql;
        let request = crate::query::worker().spawn_blocking(move || {
            if via_sql {
                Reply::query(&api, &question, &thread)
            } else {
                api.post::<Reply>("/ai/ask", &json!({"question": question, "thread": thread}))
                    .map(Reply::normalize_sources)
            }
        });
        cx.spawn_in(window, async move |owner, cx| {
            let response = request
                .await
                .map_err(|error| error.to_string())
                .and_then(|result| result);
            let _ = owner.update(cx, |view, cx| {
                let scroll = &view.transcript_scroll;
                if (scroll.max_offset().y + scroll.offset().y).as_f32() <= 40. {
                    scroll.scroll_to_bottom();
                }
                if let Ok(reply) = &response {
                    view.continuation.clone_from(&reply.continuation);
                }
                view.messages[index].response = Some(response);
                cx.notify();
            });
        })
        .detach();
    }

    fn waiting(&self) -> bool {
        self.messages
            .last()
            .is_some_and(|message| message.response.is_none())
    }

    #[cfg(feature = "visual-check")]
    pub(crate) fn evidence(&self) -> Option<Value> {
        let entry = self.messages.last()?;
        Some(match entry.response.as_ref()? {
            Ok(response) => {
                json!({ "question": entry.question, "answer": response.answer, "sources": response.sources_flat.len(), "turns": self.messages.len() })
            }
            Err(error) => json!({ "question": entry.question, "error": error }),
        })
    }

    fn transcript(&self, cx: &mut Context<Self>) -> impl IntoElement + use<> {
        let a = &self.appearance;
        let s = a.spacing();
        let mut transcript = div()
            .id("ask-transcript")
            .test_support()
            .flex_1()
            .min_h_0()
            .overflow_y_scroll()
            .track_scroll(&self.transcript_scroll)
            .flex()
            .flex_col()
            .gap(s.section_inset())
            .p(s.section_inset());
        if self.messages.is_empty() && self.api.is_some() {
            transcript = transcript.children(SUGGESTIONS.into_iter().enumerate().map(
                |(index, suggestion)| {
                    a.button(
                        ("ask-suggestion", index),
                        suggestion,
                        ButtonStyle::Outline,
                        None,
                    )
                    .on_click(cx.listener(move |view, _, window, cx| {
                        view.send(suggestion.to_owned(), window, cx)
                    }))
                },
            ));
        }
        for (index, message) in self.messages.iter().enumerate() {
            let mut response = div().flex().flex_col().gap(s.gap());
            match &message.response {
                None => {
                    response = response.child(a.text(TextRole::Body).child("Consultando o RedDB…"))
                }
                Some(Err(error)) => {
                    response = response.child(
                        a.text(TextRole::Body)
                            .id("ask-error")
                            .test_support()
                            .text_color(a.palette().danger.gpui())
                            .child(error.clone()),
                    )
                }
                Some(Ok(reply)) => {
                    response = response.child(
                        a.text(TextRole::Body)
                            .id("ask-answer")
                            .test_support()
                            .child(reply.answer.clone()),
                    );
                    if let Some(trace) = &reply.reasoning {
                        for step in &trace.steps {
                            response = response.child(
                                a.text(TextRole::Code)
                                    .child(format!("{}. {}", step.sequence, step.tool)),
                            );
                            if let Some(purpose) = &step.purpose {
                                response = response
                                    .child(a.text(TextRole::Caption).child(purpose.clone()));
                            }
                            if let Some(sql) = &step.sql {
                                let code = a.text(TextRole::Code).child(sql.clone());
                                response = if step.tool == "reddb_final_query" {
                                    response.child(code.id("ask-generated-sql").test_support())
                                } else {
                                    response.child(code)
                                };
                            }
                            for detail in [&step.arguments, &step.observation].into_iter().flatten()
                            {
                                if detail.as_object().is_some_and(|v| !v.is_empty()) {
                                    response = response
                                        .child(a.text(TextRole::Code).child(detail.to_string()));
                                }
                            }
                            if let Some(params) = step.params.as_ref().filter(|p| !p.is_empty()) {
                                response = response
                                    .child(a.text(TextRole::Code).child(json!(params).to_string()));
                            }
                        }
                    }
                    if let Some(sql) = reply.sql().filter(|_| {
                        reply.reasoning.as_ref().is_none_or(|trace| {
                            !trace
                                .steps
                                .iter()
                                .any(|s| s.tool == "reddb_final_query" && s.sql.is_some())
                        })
                    }) {
                        response = response.child(
                            a.text(TextRole::Code)
                                .id("ask-generated-sql")
                                .test_support()
                                .child(sql.to_owned()),
                        );
                    }
                    let provider = reply
                        .provider
                        .iter()
                        .chain(reply.model.iter())
                        .cloned()
                        .collect::<Vec<_>>()
                        .join(" · ");
                    if !provider.is_empty() {
                        response = response.child(a.text(TextRole::Caption).child(provider));
                    }
                    if let Some(cost) = reply.cost_usd {
                        response = response
                            .child(a.text(TextRole::Caption).child(format!("US$ {cost:.6}")));
                    }
                    if reply.cache_hit == Some(true) {
                        response =
                            response.child(a.text(TextRole::Caption).child("Resposta em cache"));
                    }
                    if let Some(validation) = &reply.validation
                        && !validation.ok
                    {
                        response = response
                            .child(
                                a.text(TextRole::Caption)
                                    .text_color(a.palette().danger.gpui())
                                    .child("Citações não verificadas"),
                            )
                            .children(
                                validation
                                    .warnings
                                    .iter()
                                    .chain(validation.errors.iter())
                                    .map(|issue| {
                                        a.text(TextRole::Caption).child(issue.message().to_owned())
                                    }),
                            );
                    }
                    if !reply.sources_flat.is_empty() {
                        let sources = a
                            .button(
                                ("ask-sources", index),
                                format!("Fontes ({})", reply.sources_flat.len()),
                                ButtonStyle::Outline,
                                None,
                            )
                            .on_click(cx.listener(move |view, _, _, cx| {
                                view.source = Some((index, None));
                                cx.notify();
                            }));
                        let markers = reply.source_links().into_iter().map(|(marker, position)| {
                            a.button(
                                ("ask-citation", marker - 1),
                                format!("[{marker}]"),
                                ButtonStyle::Outline,
                                None,
                            )
                            .on_click(cx.listener(
                                move |view, _, _, cx| {
                                    view.source = Some((index, Some(position)));
                                    if index + 1 == view.messages.len() {
                                        view.transcript_scroll.scroll_to_bottom();
                                    }
                                    cx.notify();
                                },
                            ))
                        });
                        response = response.child(
                            div()
                                .flex()
                                .flex_wrap()
                                .gap(s.gap())
                                .child(sources)
                                .children(markers),
                        );
                    }
                }
            }
            transcript = transcript.child(
                a.panel()
                    .flex_none()
                    .id(("ask-turn", index))
                    .test_support()
                    .p(s.section_inset())
                    .gap(s.layout_gap())
                    .child(a.text(TextRole::Heading).child(message.question.clone()))
                    .child(response),
            );
        }
        transcript
    }
}

impl Render for View {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let transcript = self.transcript(cx);
        let a = &self.appearance;
        let s = a.spacing();
        let mut page = div().size_full().flex().flex_col();
        if self.api.is_none() {
            return page.p(s.section_inset()).child(
                a.text(TextRole::Body)
                    .child("Conecte um perfil com a API HTTP do RedDB para usar Ask."),
            );
        }
        page = page.child(transcript);
        if let Some((index, selected)) = self.source
            && let Some(Ok(reply)) = &self.messages[index].response
        {
            page = page.child(
                a.panel()
                    .p(s.section_inset())
                    .gap(s.gap())
                    .child(
                        div()
                            .flex()
                            .justify_between()
                            .child(a.text(TextRole::Heading).child("Fontes da resposta"))
                            .child(
                                a.button("close-ask-sources", "Fechar", ButtonStyle::Outline, None)
                                    .on_click(cx.listener(|view, _, _, cx| {
                                        view.source = None;
                                        cx.notify();
                                    })),
                            ),
                    )
                    .child(
                        div()
                            .id("ask-source-list")
                            .test_support()
                            .overflow_y_scroll()
                            .max_h(gpui_kit::px(190.))
                            .children(
                                reply
                                    .sources_flat
                                    .iter()
                                    .enumerate()
                                    .filter(|(i, _)| selected.is_none_or(|marker| marker == *i))
                                    .map(|(i, source)| {
                                        div()
                                            .id(("ask-source", i))
                                            .test_support()
                                            .flex()
                                            .flex_col()
                                            .gap(s.gap())
                                            .pb(s.layout_gap())
                                            .child(a.text(TextRole::Heading).child(format!(
                                                "[{}] {} · {}",
                                                i + 1,
                                                if source.kind.is_empty() {
                                                    "Registro"
                                                } else {
                                                    &source.kind
                                                },
                                                source.urn
                                            )))
                                            .children(source.score.map(|score| {
                                                a.text(TextRole::Caption)
                                                    .child(format!("Pontuação · {score:.2}"))
                                            }))
                                            .child(
                                                a.text(TextRole::Code)
                                                    .child(source.content.clone()),
                                            )
                                    }),
                            ),
                    ),
            );
        }
        page.child(
            div()
                .flex()
                .items_center()
                .gap(s.gap())
                .p(s.section_inset())
                .border_t_1()
                .border_color(a.palette().border.gpui())
                .child(div().flex_1().child(a.field(
                    "ask-question",
                    &self.input,
                    "Pergunta para o RedDB",
                )))
                .child(
                    a.button(
                        "ask-new-conversation",
                        "Nova conversa",
                        ButtonStyle::Outline,
                        None,
                    )
                    .disabled(self.waiting() || self.messages.is_empty())
                    .on_click(cx.listener(|view, _, _, cx| {
                        view.messages.clear();
                        view.source = None;
                        view.continuation = Some("new".into());
                        cx.notify();
                    })),
                )
                .child(
                    a.button(
                        "ask-via-sql",
                        "ASK via SQL",
                        ButtonStyle::Segment {
                            selected: self.via_sql,
                        },
                        None,
                    )
                    .disabled(self.waiting())
                    .on_click(cx.listener(|view, _, _, cx| {
                        view.via_sql = !view.via_sql;
                        cx.notify();
                    })),
                )
                .child(
                    a.button("send-ask", "Perguntar", ButtonStyle::Primary, None)
                        .disabled(self.waiting())
                        .on_click(cx.listener(|view, _, window, cx| {
                            let question = view.input.read(cx).value().to_string();
                            view.send(question, window, cx);
                        })),
                ),
        )
    }
}

#[cfg(feature = "visual-check")]
pub(crate) async fn capture_sources(
    handle: gpui_kit::AnyWindowHandle,
    workspace: &Entity<crate::SqlWorkspace>,
    cx: &mut gpui_kit::AsyncApp,
    output: &std::path::Path,
) -> Value {
    use gpui_kit::test::TestWindowExt as _;
    use std::time::{Duration, Instant};
    const QUESTION: &str = "O que diz gateway runbook?";
    let page = handle
        .update(cx, |_, window, cx| {
            let Some(crate::Administration::Ask(page)) = &workspace.read(cx).administration else {
                panic!("Ask is not open");
            };
            let page = page.clone();
            window.render_frame(cx);
            window.click("ask-question", cx);
            window.input(QUESTION, cx);
            window.click("send-ask", cx);
            page
        })
        .unwrap();

    let deadline = Instant::now() + Duration::from_secs(9);
    let (turn, position, count) = loop {
        let answer = handle
            .update(cx, |_, _, cx| {
                let view = page.read(cx);
                let turn = view.messages.len() - 1;
                let entry = &view.messages[turn];
                if entry.question != QUESTION {
                    return None;
                }
                let reply = entry.response.as_ref()?.as_ref().expect("Ask reply");
                let position = reply
                    .sources_flat
                    .iter()
                    .position(|source| {
                        source.kind == "vector"
                            && source.urn.starts_with("reddb:verification_vectors/")
                            && source.content == "gateway runbook"
                    })
                    .expect("RedDB did not return the real vector source");
                Some((turn, position, reply.sources_flat.len()))
            })
            .unwrap();
        if let Some(answer) = answer {
            break answer;
        }
        assert!(Instant::now() < deadline, "Ask sources did not load");
        cx.background_executor()
            .timer(Duration::from_millis(50))
            .await;
    };

    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window
                .within(("ask-turn", turn))
                .click(("ask-citation", position), cx);
            window.render_frame(cx);
            assert_eq!(page.read(cx).source, Some((turn, Some(position))));
            window
                .within("ask-source-list")
                .find(("ask-source", position));
            window
                .render_to_image()
                .unwrap()
                .save(output.join("gpui-ask-sources.png"))
                .unwrap();
            window.click("close-ask-sources", cx);
        })
        .unwrap();
    const PLANNER_QUESTION: &str = "Who owns incident DS-GPUI-423?";
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click("ask-via-sql", cx);
            window.click("ask-question", cx);
            window.input(PLANNER_QUESTION, cx);
            window.click("send-ask", cx);
        })
        .unwrap();

    let deadline = Instant::now() + Duration::from_secs(15);
    let canonical = loop {
        let answer = handle
            .update(cx, |_, window, cx| {
                let view = page.read(cx);
                let turn = view.messages.len() - 1;
                let entry = &view.messages[turn];
                assert_eq!(entry.question, PLANNER_QUESTION);
                let reply = entry
                    .response
                    .as_ref()?
                    .as_ref()
                    .expect("canonical ASK reply");
                let sql = reply.sql().expect("executed SQL from RedDB").to_owned();
                let answer = reply.answer.clone();
                assert!(
                    answer.contains("Maria") && answer.contains("[^1]"),
                    "{answer}"
                );
                assert!(
                    reply
                        .validation
                        .as_ref()
                        .is_some_and(|validation| validation.ok)
                );
                assert_eq!(reply.citations.len(), 1);
                let links = reply.source_links();
                let [(1, position)] = links.as_slice() else {
                    panic!("expected one grounded citation")
                };
                let position = *position;
                let source = &reply.sources_flat[position];
                let urn = source.urn.clone();
                assert!(urn.starts_with("urn:reddb:ask-row:"), "{urn}");
                let payload: Value =
                    serde_json::from_str(&source.content).expect("ASK cited row is JSON");
                assert_eq!(payload["payload"]["collection"], "verification_ask_planner");
                assert_eq!(payload["payload"]["owner"], "Maria");
                window.render_frame(cx);
                let mut turn_view = window.within(("ask-turn", turn));
                if !turn_view.find(("ask-citation", 0_usize)).visible() {
                    return None;
                }
                assert!(turn_view.find("ask-generated-sql").visible());
                turn_view.click(("ask-citation", 0_usize), cx);
                window.render_frame(cx);
                assert_eq!(page.read(cx).source, Some((turn, Some(position))));
                assert!(
                    window
                        .within("ask-source-list")
                        .find(("ask-source", position))
                        .visible()
                );
                window
                    .render_to_image()
                    .unwrap()
                    .save(output.join("gpui-ask-grounded-sql.png"))
                    .unwrap();
                Some(
                    json!({"answer": answer, "sql": sql, "citation": 1, "urn": urn,
                "source_collection": payload["payload"]["collection"], "opened_source": true}),
                )
            })
            .unwrap();
        if let Some(answer) = answer {
            break answer;
        }
        assert!(Instant::now() < deadline, "canonical ASK did not load");
        cx.background_executor()
            .timer(Duration::from_millis(50))
            .await;
    };
    json!({"count": count, "vector_source": true, "opened_source": true, "canonical": canonical})
}
