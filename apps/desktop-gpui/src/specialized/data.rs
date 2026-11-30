use crate::query::QueryResult;
use serde_json::Value;
use std::collections::{BTreeMap, BTreeSet};

pub(super) const TIME: &[&str] = &[
    "timestamp_ns",
    "time",
    "timestamp",
    "ts",
    "event_time",
    "bucket",
];
pub(super) const PAYLOAD: &[&str] = &["payload", "message", "body", "value", "data"];
pub(super) const CHANGE: &[&str] = &["change", "change_type", "operation", "op"];
pub(super) const BEFORE: &[&str] = &["before_state", "before_row", "before"];
pub(super) const AFTER: &[&str] = &["after_state", "after_row", "after"];

pub(super) fn cell<'a>(result: &'a QueryResult, index: usize, names: &[&str]) -> Option<&'a Value> {
    let row = result.records.get(index)?;
    names.iter().find_map(|name| {
        let column = result
            .columns
            .iter()
            .position(|column| column.eq_ignore_ascii_case(name))?;
        row.get(column).filter(|value| !value.is_null())
    })
}

pub(super) fn has(result: &QueryResult, names: &[&str]) -> bool {
    result
        .columns
        .iter()
        .any(|column| names.iter().any(|name| column.eq_ignore_ascii_case(name)))
}

pub(super) fn text(value: &Value) -> String {
    value
        .as_str()
        .map(str::to_owned)
        .unwrap_or_else(|| value.to_string())
}

pub(super) fn number(value: &Value) -> Option<f64> {
    value
        .as_f64()
        .or_else(|| value.as_str()?.trim().parse().ok())
        .filter(|value| value.is_finite())
}

pub(super) fn json_value(value: Option<&Value>) -> Value {
    let Some(value) = value else {
        return Value::Null;
    };
    if let Some(string) = value.as_str()
        && string.trim_start().starts_with(['{', '['])
        && let Ok(parsed) = serde_json::from_str(string)
    {
        return parsed;
    }
    value.clone()
}

pub(super) fn row_object(result: &QueryResult, index: usize) -> Value {
    Value::Object(
        result
            .columns
            .iter()
            .cloned()
            .zip(result.records[index].iter().cloned())
            .collect(),
    )
}

pub(super) fn timestamp(value: &Value) -> Option<i64> {
    if let Some(timestamp) = value
        .as_str()
        .and_then(|value| chrono::DateTime::parse_from_rfc3339(value).ok())
    {
        return Some(timestamp.timestamp_millis());
    }
    let value = value
        .as_i64()
        .or_else(|| value.as_str()?.parse().ok())
        .or_else(|| value["$uint"].as_str()?.parse::<i64>().ok())?;
    Some(match value.unsigned_abs() {
        100_000_000_000_000_000.. => value / 1_000_000,
        100_000_000_000_000.. => value / 1_000,
        100_000_000_000.. => value,
        _ => value.saturating_mul(1_000),
    })
}

pub(super) struct Sample {
    pub time: i64,
    pub value: f64,
    pub row: usize,
}

pub(super) fn series(result: &QueryResult, rows: &[usize]) -> BTreeMap<String, Vec<Sample>> {
    let mut groups = BTreeMap::<String, Vec<Sample>>::new();
    let long_format = has(result, &["metric"]) && has(result, &["value"]);
    for &row in rows {
        let Some(time) = cell(result, row, TIME).and_then(timestamp) else {
            continue;
        };
        if long_format {
            if let (Some(metric), Some(value)) = (
                cell(result, row, &["metric"]),
                cell(result, row, &["value"]).and_then(number),
            ) {
                groups
                    .entry(text(metric))
                    .or_default()
                    .push(Sample { time, value, row });
            }
            continue;
        }
        for (name, value) in result.columns.iter().zip(&result.records[row]) {
            if name.starts_with("red_")
                || TIME.contains(&name.as_str())
                || ["rid", "created_at", "updated_at", "tenant"].contains(&name.as_str())
            {
                continue;
            }
            if let Some(value) = number(value) {
                groups
                    .entry(name.clone())
                    .or_default()
                    .push(Sample { time, value, row });
            }
        }
    }
    for samples in groups.values_mut() {
        samples.sort_by_key(|sample| sample.time);
    }
    groups
}

pub(super) struct Node {
    pub label: String,
    pub kind: String,
    pub data: Value,
}
pub(super) struct Edge {
    pub id: String,
    pub from: String,
    pub to: String,
    pub label: String,
    pub data: Value,
}

#[derive(Default)]
pub(super) struct Graph {
    pub nodes: BTreeMap<String, Node>,
    pub edges: Vec<Edge>,
}

impl Graph {
    fn node(&mut self, value: &Value) {
        let Some(id) = pick(value, &["id", "rid", "node_id", "uid"]).map(text) else {
            return;
        };
        let label = pick(value, &["label", "name", "title"]).map_or_else(|| id.clone(), text);
        let kind = pick(value, &["node_type", "type"]).map_or_else(String::new, text);
        self.nodes.entry(id).or_insert_with(|| Node {
            label,
            kind,
            data: value.clone(),
        });
    }

    fn edge(&mut self, value: &Value, keys: &mut BTreeSet<String>) {
        let Some(from) = pick(value, &["from_rid", "source", "from", "src"]).map(text) else {
            return;
        };
        let Some(to) = pick(value, &["to_rid", "target", "to", "dst"]).map(text) else {
            return;
        };
        let label = pick(value, &["label", "edge_type", "type"]).map_or_else(String::new, text);
        let key = pick(value, &["rid", "id"]).map_or_else(|| format!("{from}>{to}:{label}"), text);
        if keys.insert(key.clone()) {
            self.edges.push(Edge {
                id: key,
                from,
                to,
                label,
                data: value.clone(),
            });
        }
    }
}

fn pick<'a>(value: &'a Value, names: &[&str]) -> Option<&'a Value> {
    names
        .iter()
        .find_map(|name| value.get(name).filter(|value| !value.is_null()))
}

pub(super) fn graph(result: &QueryResult, rows: &[usize]) -> Graph {
    let mut graph = Graph::default();
    let selected: BTreeSet<_> = rows.iter().copied().collect();
    let mut edges = BTreeSet::new();
    for (index, record) in &result.graph_records {
        if !selected.contains(index) {
            continue;
        }
        for node in record["nodes"]
            .as_object()
            .into_iter()
            .flat_map(|nodes| nodes.values())
        {
            graph.node(node);
        }
        for edge in record["edges"]
            .as_object()
            .into_iter()
            .flat_map(|edges| edges.values())
        {
            graph.edge(edge, &mut edges);
        }
    }
    for &index in rows {
        match cell(result, index, &["kind", "red_kind"]).and_then(Value::as_str) {
            Some("node" | "graph_node") => graph.node(&row_object(result, index)),
            Some("edge" | "graph_edge") => graph.edge(&row_object(result, index), &mut edges),
            _ => {}
        }
    }
    graph
}

pub(crate) fn diff_fields(
    before: &Value,
    after: &Value,
    include_unchanged: bool,
) -> Vec<(String, String, String)> {
    let before = before
        .get("row")
        .filter(|_| before.get("kind").and_then(Value::as_str) == Some("table"))
        .unwrap_or(before);
    let after = after
        .get("row")
        .filter(|_| after.get("kind").and_then(Value::as_str) == Some("table"))
        .unwrap_or(after);
    if before.is_object() || after.is_object() {
        let keys: BTreeSet<_> = [before, after]
            .into_iter()
            .flat_map(|value| {
                value
                    .as_object()
                    .into_iter()
                    .flat_map(|fields| fields.keys())
            })
            .collect();
        return keys
            .into_iter()
            .filter_map(|key| {
                let old = before.get(key);
                let new = after.get(key);
                (include_unchanged || old != new).then(|| {
                    (
                        key.clone(),
                        old.map_or_else(|| "∅".into(), text),
                        new.map_or_else(|| "∅".into(), text),
                    )
                })
            })
            .collect();
    }
    if include_unchanged || before != after {
        vec![("Valor".into(), text(before), text(after))]
    } else {
        Vec::new()
    }
}

pub(super) fn stats(result: &QueryResult, rows: &[usize]) -> Vec<(usize, String, String)> {
    let mut metrics = Vec::new();
    for &row in rows {
        let names = ["metric", "stat", "key", "name"];
        let values = [
            "value", "count", "total", "avg", "rate", "p50", "p95", "p99",
        ];
        let unit = cell(result, row, &["unit", "units"]).and_then(Value::as_str);
        if let (Some(label), Some(value)) = (cell(result, row, &names), cell(result, row, &values))
            && (has(result, &["metric", "stat", "key"])
                || !has(result, &["precision", "memory_bytes"]))
            && value.is_number()
        {
            let label = text(label);
            let entity = cell(result, row, &["entity"]).map(text);
            let display = match entity {
                Some(entity) => format!("{entity} · {label}"),
                None => label.clone(),
            };
            metrics.push((row, display, stat_value(value, &label, unit)));
            continue;
        }
        for (name, value) in result.columns.iter().zip(&result.records[row]) {
            if value.is_number() {
                metrics.push((row, name.clone(), stat_value(value, name, unit)));
            }
        }
    }
    metrics
}

fn stat_value(value: &Value, name: &str, unit: Option<&str>) -> String {
    let unit = unit.unwrap_or_else(|| {
        if name.ends_with("_bytes") {
            "bytes"
        } else if name.ends_with("_ms") {
            "ms"
        } else if name.ends_with("_per_second") || name.ends_with("_rps") {
            "/s"
        } else if name.ends_with("_percent") {
            "%"
        } else {
            ""
        }
    });
    if unit.is_empty() {
        text(value)
    } else {
        format!("{value} {unit}")
    }
}
