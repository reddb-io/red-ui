use crate::{
    api::ServerApi,
    query::{self, QueryResult},
};
use serde_json::{Value, json};
use std::io::{BufRead, BufReader};
use std::sync::{
    Arc, Mutex,
    atomic::{AtomicBool, Ordering},
};
use std::time::Instant;

const STREAM_LIMIT: usize = 10_000;
const UPDATE_ROWS: usize = 128;

struct Control {
    requested: AtomicBool,
    cursor: Mutex<Option<String>>,
}

#[derive(Clone)]
pub(crate) struct Cancellation {
    api: ServerApi,
    control: Arc<Control>,
}

impl Cancellation {
    pub(crate) fn new(api: ServerApi) -> Self {
        Self {
            api,
            control: Arc::new(Control {
                requested: AtomicBool::new(false),
                cursor: Mutex::new(None),
            }),
        }
    }

    pub(crate) fn requested(&self) -> bool {
        self.control.requested.load(Ordering::Acquire)
    }

    pub(crate) fn cancel(&self) {
        self.control.requested.store(true, Ordering::Release);
        self.release_cursor();
    }

    fn register(&self, token: &str) {
        *self.control.cursor.lock().expect("query cursor") = Some(token.to_owned());
        if self.requested() {
            self.release_cursor();
        }
    }

    fn release_cursor(&self) {
        if let Some(token) = self.control.cursor.lock().expect("query cursor").take() {
            let api = self.api.clone();
            query::worker().spawn_blocking(move || {
                let _ = api.post::<Value>("/query/stream/cancel", &json!({"cursor": token}));
            });
        }
    }
}

pub(crate) enum Outcome {
    Completed(QueryResult),
    Cancelled,
    Unsupported,
}

pub(crate) fn supports(sql: &str) -> bool {
    sql.split_ascii_whitespace()
        .next()
        .is_some_and(|word| word.eq_ignore_ascii_case("SELECT"))
}

pub(crate) fn run(
    sql: &str,
    control: &Cancellation,
    updates: tokio::sync::mpsc::Sender<QueryResult>,
) -> Result<Outcome, String> {
    let started = Instant::now();
    if control.requested() {
        return Ok(Outcome::Cancelled);
    }
    let sql = sql.trim().trim_end_matches(';').trim_end();
    let mut response = control.api.post_response(
        "/query/stream",
        &json!({"query": sql}),
        "application/x-ndjson",
    )?;
    let status = response.status();
    if !status.is_success() {
        let body = response
            .body_mut()
            .with_config()
            .limit(64 * 1024)
            .read_to_string()
            .unwrap_or_default();
        let error = serde_json::from_str::<Value>(&body).unwrap_or_default();
        if status.as_u16() == 404 || error["code"].as_str() == Some("stream_unsupported_statement")
        {
            return Ok(Outcome::Unsupported);
        }
        return Err(error["error"]
            .as_str()
            .map(str::to_owned)
            .unwrap_or_else(|| format!("Transmissão HTTP · {status}")));
    }
    let reader = BufReader::new(
        response
            .body_mut()
            .with_config()
            .limit(128 * 1024 * 1024)
            .reader(),
    );
    let mut columns = Vec::new();
    let mut capability = None;
    let mut records = Vec::new();
    let mut ended = false;
    for line in reader.lines() {
        let line = line.map_err(|error| error.to_string())?;
        if line.trim().is_empty() {
            continue;
        }
        let mut frame: Value = serde_json::from_str(&line)
            .map_err(|_| "Quadro inválido na transmissão do RedDB.".to_owned())?;
        if let Some(token) = frame["cursor"]["token"].as_str() {
            control.register(token);
        }
        if control.requested() || frame.get("cancelled").is_some() {
            return Ok(Outcome::Cancelled);
        }
        if let Some(descriptor) = frame.get("descriptor") {
            capability = descriptor["capability"].as_str().map(str::to_owned);
            columns = descriptor["columns"]
                .as_array()
                .into_iter()
                .flatten()
                .filter_map(|column| column.as_str().or_else(|| column["name"].as_str()))
                .map(str::to_owned)
                .collect();
        } else if frame.get("row").is_some() {
            records.push(frame["row"].take());
            if records.len() > STREAM_LIMIT {
                control.release_cursor();
                ended = true;
                break;
            }
            if (records.len() == 1 || records.len().is_multiple_of(UPDATE_ROWS))
                && updates
                    .blocking_send(snapshot(
                        &columns,
                        capability.as_deref(),
                        &records,
                        started,
                    )?)
                    .is_err()
            {
                control.cancel();
                return Ok(Outcome::Cancelled);
            }
        } else if frame.get("end").is_some() {
            ended = true;
            break;
        } else if let Some(error) = frame.get("error") {
            return Err(error
                .as_str()
                .or_else(|| error["message"].as_str())
                .unwrap_or("O RedDB interrompeu a transmissão.")
                .to_owned());
        }
    }
    if control.requested() {
        return Ok(Outcome::Cancelled);
    }
    if !ended {
        return Err("A transmissão fechou antes do quadro final.".into());
    }
    Ok(Outcome::Completed(snapshot(
        &columns,
        capability.as_deref(),
        &records,
        started,
    )?))
}

fn snapshot(
    columns: &[String],
    capability: Option<&str>,
    records: &[Value],
    started: Instant,
) -> Result<QueryResult, String> {
    query::snapshot(
        &json!({"columns": columns, "capability": capability, "records": records}),
        started.elapsed(),
        STREAM_LIMIT,
    )
}
