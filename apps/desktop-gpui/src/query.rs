use reddb_client::redwire::{Auth, ConnectOptions, RedWireClient, TlsConfig};
use serde_json::Value;
use std::sync::{Arc, OnceLock};
use std::time::{Duration, Instant};
use std::{collections::HashMap, path::Path};
use tokio::{runtime::Runtime, sync::Mutex, time::timeout};
use url::Url;

pub const DEFAULT_SQL: &str =
    "SELECT name, model, entities\nFROM red.collections\nWHERE internal = false\nORDER BY name;";
const TIMEOUT: Duration = Duration::from_secs(8);
const ROW_LIMIT: usize = 200;
const COLLECTION_LIMIT: usize = 100;
const COLUMN_LIMIT: usize = 100;

pub struct QueryResult {
    pub columns: Vec<String>,
    pub capability: Option<String>,
    pub graph_records: Vec<(usize, Value)>,
    pub rows: Vec<Vec<String>>,
    pub records: Vec<Vec<Value>>,
    pub truncated: bool,
    pub elapsed: Duration,
    pub affected: Option<u64>,
}

pub(crate) struct SchemaTable {
    pub name: String,
    pub model: String,
    pub internal: bool,
    pub entities: Option<u64>,
    pub columns: Vec<(String, String)>,
}

impl SchemaTable {
    pub(crate) fn preview_sql(&self) -> String {
        let name = quoted_identifier(&self.name);
        match self.model.as_str() {
            "queue" => return format!("QUEUE PEEK {name} 25"),
            "hll" => return format!("HLL INFO {name}"),
            "sketch" => return format!("SKETCH INFO {name}"),
            "filter" => return format!("FILTER INFO {name}"),
            "vector" | "graph" | "time_series" | "timeseries" | "hypertable" => {
                return format!("SELECT * FROM {name} LIMIT {ROW_LIMIT}");
            }
            _ => {}
        }
        let model = match self.model.as_str() {
            "kv" => Some("KV"),
            "config" => Some("CONFIG"),
            "vault" => Some("VAULT"),
            _ => None,
        };
        if let Some(model) = model {
            return format!("LIST {model} {name} LIMIT {ROW_LIMIT}");
        }
        let projection = if self.columns.is_empty() || self.model == "document" {
            "*".to_owned()
        } else {
            let columns = self
                .columns
                .iter()
                .map(|(column, _)| quoted_identifier(column))
                .collect::<Vec<_>>()
                .join(", ");
            if self.model == "table" && !self.columns.iter().any(|(name, _)| name == "rid") {
                format!("{columns}, rid")
            } else {
                columns
            }
        };
        format!("SELECT {projection} FROM {name} LIMIT {ROW_LIMIT}")
    }
}

pub(crate) fn quoted_identifier(identifier: &str) -> String {
    format!("\"{}\"", identifier.replace('"', "\"\""))
}

pub(crate) fn quoted_text(value: &str) -> String {
    format!("'{}'", value.replace('\'', "''"))
}

#[derive(Clone)]
pub(crate) struct Database(Arc<Mutex<Option<RedWireClient>>>);

pub(crate) struct OpenedDatabase {
    pub db: Database,
    pub schema: Result<Vec<SchemaTable>, String>,
}

pub(crate) fn worker() -> &'static Runtime {
    static WORKER: OnceLock<Runtime> = OnceLock::new();
    WORKER.get_or_init(|| {
        tokio::runtime::Builder::new_multi_thread()
            .worker_threads(1)
            .enable_all()
            .build()
            .expect("start the RedWire runtime")
    })
}

pub(crate) fn endpoint(address: &str) -> Result<Url, String> {
    let uri = Url::parse(address.trim()).map_err(|_| "Informe um endereço RedDB válido.")?;
    if uri.scheme() == "red+unix" {
        if !cfg!(all(feature = "local-socket", any(unix, windows))) {
            return Err(
                "Este build do RedWire usa TCP ou TLS. O link aponta para um socket local.".into(),
            );
        }
        socket_path(&uri)?;
        return Ok(uri);
    }
    if !matches!(uri.scheme(), "red" | "reds")
        || uri.host_str().is_none()
        || uri.port() == Some(0)
        || !matches!(uri.path(), "" | "/")
        || !uri.username().is_empty()
        || uri.password().is_some()
        || uri.query().is_some()
        || uri.fragment().is_some()
    {
        return Err(
            "Use red://servidor:5050 ou reds://servidor:5051, sem credenciais no endereço.".into(),
        );
    }
    Ok(uri)
}

fn socket_path(uri: &Url) -> Result<std::path::PathBuf, String> {
    let invalid =
        || "Informe um socket local com caminho absoluto, sem host nem credenciais.".to_owned();
    if uri.host_str().is_some_and(|host| !host.is_empty())
        || !uri.username().is_empty()
        || uri.password().is_some()
        || uri.port().is_some()
        || uri.query().is_some()
        || uri.fragment().is_some()
        || uri.path().starts_with("//")
    {
        return Err(invalid());
    }
    let path = Url::parse(&format!("file://{}", uri.path()))
        .map_err(|_| invalid())?
        .to_file_path()
        .map_err(|_| invalid())?;
    if !path.is_absolute() || path.file_name().is_none() || path.to_string_lossy().contains('\0') {
        return Err(invalid());
    }
    #[cfg(windows)]
    if !matches!(path.components().next(), Some(std::path::Component::Prefix(prefix))
        if matches!(prefix.kind(), std::path::Prefix::Disk(_)))
    {
        return Err(invalid());
    }
    Ok(path)
}

pub(crate) fn validate_token(uri: &Url, token: &str) -> Result<(), String> {
    if !token.is_empty()
        && !matches!(uri.scheme(), "reds" | "red+unix")
        && !matches!(uri.host_str(), Some("localhost" | "127.0.0.1" | "[::1]"))
    {
        return Err("Use reds:// para enviar um token fora da máquina local.".into());
    }
    Ok(())
}

pub(crate) async fn open_database(
    address: &str,
    token: Option<String>,
    load_schema: bool,
    tls_ca: Option<&Path>,
) -> Result<OpenedDatabase, String> {
    let uri = endpoint(address)?;
    let encrypted = uri.scheme() == "reds";
    let token = token.unwrap_or_default();
    validate_token(&uri, &token)?;
    let mut options = ConnectOptions::new(
        uri.host_str()
            .filter(|host| !host.is_empty())
            .unwrap_or("localhost"),
        uri.port().unwrap_or(if encrypted { 5051 } else { 5050 }),
    )
    .with_client_name("RedDB GPUI");
    if encrypted {
        let host = uri
            .host_str()
            .expect("validated RedDB host")
            .trim_matches(['[', ']']);
        let tls =
            if let Some(path) = tls_ca {
                let read = || -> std::io::Result<Vec<u8>> {
                    use std::io::Read;
                    let file = std::fs::File::open(path)?;
                    if !file.metadata()?.is_file() {
                        return Err(std::io::Error::other("Informe um arquivo PEM."));
                    }
                    let mut pem = Vec::new();
                    file.take(1_048_577).read_to_end(&mut pem)?;
                    if pem.len() > 1_048_576 || pem.is_empty() {
                        return Err(std::io::Error::other("O PEM deve ter entre 1 B e 1 MiB."));
                    }
                    Ok(pem)
                };
                TlsConfig {
                    ca_pem: Some(read().map_err(|error| {
                        format!("Não foi possível ler a CA do RedWire. {error}")
                    })?),
                    ..TlsConfig::default()
                }
            } else {
                TlsConfig::new()
            };
        options = options.with_tls(tls.with_servername(host));
    }
    if !encrypted && tls_ca.is_some() {
        return Err("A CA do RedWire exige um endereço reds://.".into());
    }
    if !token.is_empty() {
        options = options.with_auth(Auth::Bearer(token));
    }
    timeout(TIMEOUT, async {
        #[cfg(all(feature = "local-socket", any(unix, windows)))]
        let connection = if uri.scheme() == "red+unix" {
            RedWireClient::connect_unix(&socket_path(&uri)?, options).await
        } else {
            RedWireClient::connect(options).await
        };
        #[cfg(not(all(feature = "local-socket", any(unix, windows))))]
        let connection = RedWireClient::connect(options).await;
        let mut client = connection.map_err(|error| error.to_string())?;
        client.ping().await.map_err(|error| error.to_string())?;
        let schema = if load_schema {
            match read_schema(&mut client, false).await {
                Err(error)
                    if error
                        .trim_start_matches("[ENGINE_ERROR] ")
                        .starts_with("query error: permission denied:") =>
                {
                    Err("A sessão conectou, mas não tem permissão para ler o catálogo.".into())
                }
                Err(error) => return Err(error),
                Ok(schema) => Ok(schema),
            }
        } else {
            Ok(Vec::new())
        };
        Ok(OpenedDatabase {
            db: Database(Arc::new(Mutex::new(Some(client)))),
            schema,
        })
    })
    .await
    .map_err(|_| "O RedDB não respondeu em 8 segundos.".to_owned())?
}

async fn read_schema(
    client: &mut RedWireClient,
    internal: bool,
) -> Result<Vec<SchemaTable>, String> {
    let statement = format!(
        "SELECT name, model, entities FROM red.collections WHERE internal = {internal} ORDER BY name LIMIT {COLLECTION_LIMIT}"
    );
    let collections = fetch(client, &statement, &[], COLLECTION_LIMIT).await?;
    let mut tables: Vec<SchemaTable> = collections
        .records
        .iter()
        .filter_map(|row| {
            let [name, model, entities] = row.as_slice() else {
                return None;
            };
            Some(SchemaTable {
                name: name.as_str()?.to_owned(),
                model: model.as_str().unwrap_or_default().to_owned(),
                internal,
                entities: entities.as_u64(),
                columns: Vec::new(),
            })
        })
        .collect();
    if tables.is_empty() {
        return Ok(tables);
    }
    let conditions = (1..=tables.len())
        .map(|index| format!("collection = ${index}"))
        .collect::<Vec<_>>()
        .join(" OR ");
    let limit = COLLECTION_LIMIT * COLUMN_LIMIT;
    let sql = format!(
        "SELECT collection, name, type FROM red.columns WHERE {conditions} ORDER BY collection, name LIMIT {limit}"
    );
    let params: Vec<_> = tables
        .iter()
        .map(|table| reddb_client::Value::Text(table.name.clone()))
        .collect();
    let columns = fetch(client, &sql, &params, limit).await?;
    let mut by_collection: HashMap<&str, Vec<(String, String)>> = HashMap::new();
    for row in &columns.records {
        if let [collection, name, kind] = row.as_slice()
            && let (Some(collection), Some(name), Some(kind)) =
                (collection.as_str(), name.as_str(), kind.as_str())
        {
            let fields = by_collection.entry(collection).or_default();
            if fields.len() < COLUMN_LIMIT {
                fields.push((name.to_owned(), kind.to_owned()));
            }
        }
    }
    for table in &mut tables {
        table.columns = by_collection
            .remove(table.name.as_str())
            .unwrap_or_default();
    }
    Ok(tables)
}

impl Database {
    pub(crate) async fn system_schema(&self) -> Result<Vec<SchemaTable>, String> {
        let mut socket = self.0.lock().await;
        let client = socket
            .as_mut()
            .ok_or_else(|| "Reconecte ao RedDB para consultar o catálogo.".to_owned())?;
        match timeout(TIMEOUT, read_schema(client, true)).await {
            Ok(result) => result,
            Err(_) => {
                *socket = None;
                Err("O catálogo excedeu 8 segundos. Reconecte para continuar.".into())
            }
        }
    }
    pub(crate) async fn run(&self, sql: &str) -> Result<QueryResult, String> {
        let sql = sql.trim().trim_end_matches(';').trim_end();
        if sql.is_empty() {
            return Err("Digite uma consulta SQL para executar.".into());
        }
        let mut socket = self.0.lock().await;
        let client = socket
            .as_mut()
            .ok_or_else(|| "Reconecte ao RedDB para executar outra consulta.".to_owned())?;
        match timeout(TIMEOUT, fetch(client, sql, &[], ROW_LIMIT)).await {
            Ok(result) => result,
            Err(_) => {
                // A resposta ainda pode chegar depois do timeout.
                *socket = None;
                Err("A consulta excedeu 8 segundos. Reconecte para continuar.".into())
            }
        }
    }
}

async fn fetch(
    client: &mut RedWireClient,
    sql: &str,
    params: &[reddb_client::Value],
    limit: usize,
) -> Result<QueryResult, String> {
    let start = Instant::now();
    let mut trace = crate::requests::Track::start("RedWire", "QUERY");
    trace.query(params.len());
    let result = client
        .query_envelope_json(sql, params)
        .await
        .map_err(|error| error.to_string())
        .and_then(|reply| snapshot(&reply, start.elapsed(), limit));
    trace.status(if result.is_ok() { "Concluída" } else { "Erro" });
    if let Ok(result) = &result {
        trace.query_result(result.records.len(), result.affected);
    }
    result
}

fn fields(row: &Value) -> &Value {
    row.get("values").unwrap_or(row)
}

pub(crate) fn snapshot(
    reply: &Value,
    elapsed: Duration,
    limit: usize,
) -> Result<QueryResult, String> {
    if reply["ok"].as_bool() == Some(false) {
        return Err(reply["error"]
            .as_str()
            .unwrap_or("O RedDB rejeitou a consulta.")
            .into());
    }
    let result = reply.get("result").unwrap_or(reply);
    let mut columns: Vec<String> = result["columns"]
        .as_array()
        .into_iter()
        .flatten()
        .filter_map(Value::as_str)
        .map(str::to_owned)
        .collect();
    let records = result
        .get("records")
        .or_else(|| result.get("rows"))
        .and_then(Value::as_array);
    if columns.is_empty()
        && let Some(first) = records.and_then(|rows| rows.first())
        && let Some(values) = fields(first).as_object()
    {
        columns.extend(values.keys().cloned());
    }
    let affected = result["affected"]
        .as_u64()
        .or_else(|| result["affected_rows"].as_u64())
        .or_else(|| reply["affected"].as_u64())
        .or_else(|| reply["affected_rows"].as_u64())
        .or_else(|| {
            (reply["ok"] == true
                && matches!(
                    reply["statement_type"].as_str(),
                    Some("insert" | "update" | "delete")
                ))
            .then_some(0)
        });
    if columns.is_empty() && affected.is_none() {
        return Err("O RedDB não retornou um resultado tabular.".into());
    }
    let truncated = records.is_some_and(|rows| rows.len() > limit);
    let graph_records = records
        .into_iter()
        .flatten()
        .take(limit)
        .enumerate()
        .filter(|(_, row)| {
            ["nodes", "edges"].into_iter().any(|key| {
                row[key]
                    .as_object()
                    .is_some_and(|entries| !entries.is_empty())
            })
        })
        .map(|(index, row)| {
            (
                index,
                serde_json::json!({ "nodes": row["nodes"], "edges": row["edges"] }),
            )
        })
        .collect();
    let records: Vec<Vec<Value>> = records
        .into_iter()
        .flatten()
        .take(limit)
        .map(|row| {
            columns
                .iter()
                .map(|name| fields(row)[name].clone())
                .collect()
        })
        .collect();
    let rows = records
        .iter()
        .map(|row| {
            row.iter()
                .map(|value| match value {
                    Value::Null => "NULL".into(),
                    Value::String(text) => text.clone(),
                    value => value.to_string(),
                })
                .collect()
        })
        .collect();
    Ok(QueryResult {
        columns,
        graph_records,
        capability: result["capability"]
            .as_str()
            .or(reply["capability"].as_str())
            .map(str::to_owned),
        rows,
        records,
        truncated,
        elapsed,
        affected,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn accepts_native_reddb_addresses_and_rejects_uri_credentials() {
        for address in [
            "red://127.0.0.1:5050",
            "reds://red.example.org",
            "red://[::1]:5050",
        ] {
            assert!(endpoint(address).is_ok(), "{address}");
        }
        for address in [
            "file:///C:/data.rdb",
            "postgres://host",
            "red://user:secret@host",
            "red://host?token=secret",
            "red://host:0",
        ] {
            assert!(endpoint(address).is_err(), "{address}");
        }
        assert!(validate_token(&endpoint("red://red.example.org").unwrap(), "token").is_err());
    }

    #[test]
    fn keeps_reddb_column_order_and_typed_values() {
        let reply = serde_json::json!({"result":{
            "columns": ["z", "a", "i", "b"],
            "records": [{"values":{"a":{"tags":["reddb"]},"z":null,"i":9223372036854775807_i64,"b":true}}]
        }});
        let result = snapshot(&reply, Duration::ZERO, ROW_LIMIT).unwrap();
        assert_eq!(
            result.rows[0],
            [
                "NULL",
                "{\"tags\":[\"reddb\"]}",
                "9223372036854775807",
                "true"
            ]
        );
        assert_eq!(result.records[0][1], serde_json::json!({"tags":["reddb"]}));
        assert_eq!(result.records[0][2], Value::from(i64::MAX));
    }
}
