use gpui_kit::{
    AppContext, Context, InteractiveElement, IntoElement, ParentElement, Render,
    StatefulInteractiveElement, Styled, TestSupportExt, Window, div, px,
};
use reddb_gpui::{Appearance, ButtonStyle, TextRole};
use serde_json::Value;
use std::collections::VecDeque;
use std::sync::Mutex;
use std::time::{Duration, Instant, SystemTime};
use ureq::http::HeaderMap;

const RETENTION: usize = 200;
const REDACTED: &str = "«oculto»";
const BODY_LIMIT: usize = 65_536;

#[derive(Clone, Default)]
struct Details {
    request_headers: Vec<String>,
    response_headers: Vec<String>,
    request_body: Option<String>,
    response_body: Option<String>,
}

#[derive(Clone)]
struct Request {
    id: u64,
    time: SystemTime,
    method: &'static str,
    route: String,
    outcome: String,
    duration: Duration,
    details: Details,
}

#[derive(Default)]
struct Log {
    generation: u64,
    next_id: u64,
    active: usize,
    completed: VecDeque<Request>,
}

static LOG: Mutex<Log> = Mutex::new(Log {
    generation: 0,
    next_id: 0,
    active: 0,
    completed: VecDeque::new(),
});

pub(crate) struct Track {
    id: u64,
    time: SystemTime,
    details: Details,
    method: &'static str,
    route: String,
    started: Instant,
    generation: u64,
    outcome: Option<String>,
}

impl Track {
    pub(crate) fn start(method: &'static str, route: &str) -> Self {
        let (generation, id) = {
            let mut log = LOG.lock().expect("request log");
            log.active += 1;
            log.next_id += 1;
            (log.generation, log.next_id)
        };
        Self {
            id,
            time: SystemTime::now(),
            details: Details::default(),
            method,
            route: route
                .split(['?', '#'])
                .next()
                .unwrap_or_default()
                .to_owned(),
            started: Instant::now(),
            generation,
            outcome: None,
        }
    }

    pub(crate) fn status(&mut self, outcome: impl Into<String>) {
        self.outcome = Some(outcome.into());
    }

    pub(crate) fn request(&mut self, accept: &str, authenticated: bool, body: Option<&[u8]>) {
        self.details
            .request_headers
            .push(format!("accept: {accept}"));
        if authenticated {
            self.details
                .request_headers
                .push(format!("authorization: {REDACTED}"));
        }
        if let Some(body) = body {
            self.details
                .request_headers
                .push("content-type: application/json".into());
            self.details.request_body = sanitize_bytes(body);
        }
    }

    pub(crate) fn response_headers(&mut self, headers: &HeaderMap) {
        self.details.response_headers = [
            "content-type",
            "content-length",
            "set-cookie",
            "authorization",
        ]
        .into_iter()
        .filter_map(|name| {
            let value = headers.get(name)?.to_str().ok()?;
            let safe = if sensitive(name) {
                REDACTED.into()
            } else {
                abbreviate(value, 256)
            };
            Some(format!("{name}: {safe}"))
        })
        .collect();
    }

    pub(crate) fn response_bytes(&mut self, body: &[u8]) {
        self.details.response_body = sanitize_bytes(body);
    }

    pub(crate) fn query(&mut self, params: usize) {
        self.details.request_body = Some(pretty(
            &serde_json::json!({"query": REDACTED, "parameters_count": params}),
        ));
    }

    pub(crate) fn query_result(&mut self, rows: usize, affected: Option<u64>) {
        self.details.response_body = Some(pretty(
            &serde_json::json!({"record_count": rows, "affected_rows": affected}),
        ));
    }
}

impl Drop for Track {
    fn drop(&mut self) {
        let mut log = LOG.lock().expect("request log");
        if self.generation != log.generation {
            return;
        }
        log.active -= 1;
        log.completed.push_front(Request {
            id: self.id,
            time: self.time,
            details: std::mem::take(&mut self.details),
            method: self.method,
            route: std::mem::take(&mut self.route),
            outcome: self.outcome.take().unwrap_or_else(|| "Interrompida".into()),
            duration: self.started.elapsed(),
        });
        log.completed.truncate(RETENTION);
    }
}

fn sensitive(name: &str) -> bool {
    let name = name.to_ascii_lowercase();
    [
        "pass",
        "secret",
        "token",
        "auth",
        "credential",
        "cookie",
        "session",
        "bearer",
        "certificate",
        "private_key",
        "private-key",
        "api_key",
        "api-key",
        "apikey",
        "mfa",
    ]
    .iter()
    .any(|fragment| name.contains(fragment))
}

fn abbreviate(text: &str, limit: usize) -> String {
    let mut chars = text.chars();
    let mut preview: String = chars.by_ref().take(limit).collect();
    if chars.next().is_some() {
        preview.push('…');
    }
    preview
}

fn sanitize(value: &Value, depth: usize) -> Value {
    if depth == 6 {
        return Value::String("…".into());
    }
    match value {
        Value::Object(values) => Value::Object(
            values
                .iter()
                .take(24)
                .map(|(key, value)| {
                    let masked = sensitive(key)
                        || matches!(
                            key.to_ascii_lowercase().as_str(),
                            "query"
                                | "sql"
                                | "statement"
                                | "prompt"
                                | "question"
                                | "answer"
                                | "error"
                                | "message"
                                | "payload"
                                | "body"
                                | "value"
                                | "values"
                                | "records"
                                | "rows"
                                | "content"
                                | "dense"
                                | "sparse"
                                | "sources"
                                | "sources_flat"
                        );
                    (
                        abbreviate(key, 96),
                        if masked {
                            Value::String(REDACTED.into())
                        } else {
                            sanitize(value, depth + 1)
                        },
                    )
                })
                .collect(),
        ),
        Value::Array(values) => Value::Array(
            values
                .iter()
                .take(10)
                .map(|value| sanitize(value, depth + 1))
                .collect(),
        ),
        Value::String(value) => Value::String(abbreviate(value, 160)),
        value => value.clone(),
    }
}

fn pretty(value: &Value) -> String {
    abbreviate(
        &serde_json::to_string_pretty(value).unwrap_or_default(),
        4_000,
    )
}

fn sanitize_bytes(body: &[u8]) -> Option<String> {
    if body.len() > BODY_LIMIT {
        return Some(format!("Prévia omitida · {} bytes", body.len()));
    }
    serde_json::from_slice::<Value>(body)
        .ok()
        .map(|value| match value {
            Value::Object(_) => pretty(&sanitize(&value, 0)),
            _ => REDACTED.into(),
        })
}

pub(crate) struct Inspector {
    appearance: Appearance,
    selected: Option<u64>,
}

impl Inspector {
    pub(crate) fn open(
        appearance: Appearance,
        window: &mut Window,
        cx: &mut Context<crate::SqlWorkspace>,
    ) {
        let panel = cx.new(|cx: &mut Context<Self>| {
            cx.spawn(async move |owner, cx| {
                loop {
                    cx.background_executor().timer(Duration::from_secs(1)).await;
                    if owner.update(cx, |_, cx| cx.notify()).is_err() {
                        break;
                    }
                }
            })
            .detach();
            Self {
                appearance: appearance.clone(),
                selected: None,
            }
        });
        appearance.open_dialog(window, cx, "Requisições do workspace", move |_| {
            panel.clone()
        });
    }
}

impl Render for Inspector {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        let (active, requests) = {
            let log = LOG.lock().expect("request log");
            (log.active, log.completed.clone())
        };
        let selected = requests
            .iter()
            .find(|request| Some(request.id) == self.selected);
        div()
            .id("request-inspector")
            .test_support()
            .flex()
            .flex_col()
            .gap(a.spacing().layout_gap())
            .child(
                div()
                    .flex()
                    .items_center()
                    .justify_between()
                    .child(
                        a.text(TextRole::Caption)
                            .child(format!("{} concluídas · {active} ativas", requests.len())),
                    )
                    .child(
                        a.button("clear-requests", "Limpar", ButtonStyle::Outline, None)
                            .on_click(cx.listener(|view, _, _, cx| {
                                let mut log = LOG.lock().expect("request log");
                                log.completed.clear();
                                log.active = 0;
                                log.generation += 1;
                                view.selected = None;
                                cx.notify();
                            })),
                    ),
            )
            .child(
                div()
                    .id("request-inspector-rows")
                    .overflow_y_scroll()
                    .max_h(px(if selected.is_some() { 166. } else { 340. }))
                    .flex()
                    .flex_col()
                    .children(requests.iter().enumerate().map(|(index, request)| {
                        let id = request.id;
                        let label = format!(
                            "{} {} · {} · {:.1} ms",
                            request.method,
                            request.route,
                            request.outcome,
                            request.duration.as_secs_f64() * 1000.
                        );
                        a.button(
                            ("request-inspector-row", index),
                            label,
                            ButtonStyle::Segment {
                                selected: self.selected == Some(id),
                            },
                            None,
                        )
                        .on_click(cx.listener(move |view, _, _, cx| {
                            view.selected = (view.selected != Some(id)).then_some(id);
                            cx.notify();
                        }))
                    })),
            )
            .children(selected.map(|request| request_detail(a, request)))
    }
}

fn request_detail(a: &Appearance, request: &Request) -> impl IntoElement {
    let time: chrono::DateTime<chrono::Utc> = request.time.into();
    let part = |id, label, data: String| {
        div()
            .flex()
            .flex_col()
            .gap(a.spacing().gap())
            .child(a.text(TextRole::Caption).child(label))
            .child(a.text(TextRole::Code).id(id).test_support().child(data))
    };
    let details = &request.details;
    div()
        .id("request-details")
        .test_support()
        .overflow_y_scroll()
        .max_h(px(245.))
        .flex()
        .flex_col()
        .gap(a.spacing().gap())
        .child(a.text(TextRole::Heading).child(format!(
            "{} {} · {}",
            request.method,
            request.route,
            time.format("%H:%M:%S UTC")
        )))
        .children((!details.request_headers.is_empty()).then(|| {
            part(
                "request-headers",
                "Cabeçalhos da requisição",
                details.request_headers.join("\n"),
            )
        }))
        .children(
            details
                .request_body
                .as_ref()
                .map(|body| part("request-body", "Corpo da requisição", body.clone())),
        )
        .children((!details.response_headers.is_empty()).then(|| {
            part(
                "response-headers",
                "Cabeçalhos da resposta",
                details.response_headers.join("\n"),
            )
        }))
        .children(
            details
                .response_body
                .as_ref()
                .map(|body| part("response-body", "Corpo da resposta", body.clone())),
        )
}

#[cfg(feature = "visual-check")]
pub(crate) fn observed(method: &str, route: &str) -> bool {
    LOG.lock()
        .expect("request log")
        .completed
        .iter()
        .any(|request| request.method == method && request.route == route)
}

#[cfg(feature = "visual-check")]
pub(crate) fn redacted_exchange(route: &str, secret: &str) -> bool {
    let log = LOG.lock().expect("request log");
    let Some(request) = log
        .completed
        .iter()
        .find(|request| request.method == "POST" && request.route == route)
    else {
        return false;
    };
    request
        .details
        .request_body
        .as_ref()
        .zip(request.details.response_body.as_ref())
        .is_some_and(|(sent, received)| {
            sent.contains(REDACTED)
                && received.contains(REDACTED)
                && !sent.contains(secret)
                && !received.contains(secret)
        })
}

#[cfg(feature = "visual-check")]
pub(crate) async fn capture(
    handle: gpui_kit::AnyWindowHandle,
    view: &gpui_kit::Entity<crate::SqlWorkspace>,
    cx: &mut gpui_kit::AsyncApp,
    output: &std::path::Path,
) -> Value {
    use gpui_kit::component::WindowExt;
    use gpui_kit::test::TestWindowExt;
    use serde_json::json;

    const MARKER: &str = "prototype-request-redaction-fixture";
    let api = handle
        .update(cx, |_, _, cx| {
            view.read(cx).connections.active_http().unwrap()
        })
        .unwrap();
    crate::query::worker()
        .spawn_blocking(move || {
            let result: Value = api
                .post(
                    "/query",
                    &json!({"query": format!("SELECT '{MARKER}' AS password")}),
                )
                .unwrap();
            assert_eq!(result["result"]["records"][0]["values"]["password"], MARKER);
        })
        .await
        .unwrap();
    assert!(redacted_exchange("/query", MARKER));
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.press("ctrl-k", cx);
            window.render_frame(cx);
            window.click("command-search", cx);
            window.input("developer", cx);
        })
        .unwrap();
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click(("command-action", 10_usize), cx);
        })
        .unwrap();
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            assert!(window.has_active_dialog(cx));
            assert!(observed("POST", "/query/stream"));
            assert!(observed("RedWire", "QUERY"));
            window.click(("request-inspector-row", 0_usize), cx);
            window.render_frame(cx);
            window.find("request-details");
            window.find("request-body");
            window.find("response-body");
            window.find("response-headers");
            window
                .render_to_image()
                .expect("read request inspector")
                .save(output.join("gpui-requests.png"))
                .expect("save request inspector");
            window.click("clear-requests", cx);
            window.render_frame(cx);
            assert!(window.try_find("request-details").is_none());
            window.close_dialog(cx);
        })
        .unwrap();
    assert!(!observed("POST", "/query/stream"));
    json!({ "http": true, "redwire": true, "clear": true, "details": true, "sanitized": true })
}
