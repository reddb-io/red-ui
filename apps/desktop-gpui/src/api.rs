use crate::requests::Track;
use serde::{Serialize, de::DeserializeOwned};
use serde_json::Value;
use std::time::Duration;
use std::{fs::File, io::Read, path::Path};
use ureq::tls::{PemItem, RootCerts, TlsConfig, parse_pem};
use url::Url;

#[derive(Clone)]
pub(crate) struct ServerApi {
    origin: Url,
    token: Option<String>,
    agent: ureq::Agent,
}

pub(crate) fn endpoint(address: &str) -> Result<Url, String> {
    let error =
        || "Informe a origem HTTP do RedDB, sem credenciais, caminho ou parâmetros.".to_owned();
    let url = Url::parse(address).map_err(|_| error())?;
    if !matches!(url.scheme(), "http" | "https")
        || url.host_str().is_none()
        || !url.username().is_empty()
        || url.password().is_some()
        || url.path() != "/"
        || url.query().is_some()
        || url.fragment().is_some()
    {
        return Err(error());
    }
    Ok(url)
}

impl ServerApi {
    pub(crate) fn accepts_credentials(origin: &Url) -> bool {
        origin.scheme() == "https"
            || matches!(origin.host_str(), Some("localhost" | "127.0.0.1" | "[::1]"))
    }

    pub(crate) fn login(&self, username: &str, password: &str) -> Result<String, String> {
        if !Self::accepts_credentials(&self.origin) {
            return Err("Use HTTPS para entrar em um RedDB remoto.".into());
        }
        let session: Value = self
            .post(
                "/auth/login",
                &serde_json::json!({"username": username, "password": password}),
            )
            .map_err(|_| {
                "O RedDB recusou o login. Confira as credenciais e tente novamente.".to_owned()
            })?;
        if session["ok"].as_bool() == Some(true)
            && let Some(token) = session["token"].as_str().filter(|token| !token.is_empty())
        {
            return Ok(token.to_owned());
        }
        Err("O RedDB não retornou um token de sessão.".into())
    }

    pub(crate) fn new(origin: Url, token: Option<String>) -> Self {
        Self {
            origin,
            token,
            agent: Self::agent(Duration::from_secs(20), TlsConfig::default()),
        }
    }

    pub(crate) fn with_ca_file(mut self, path: Option<&Path>) -> Result<Self, String> {
        let Some(path) = path else {
            return Ok(self);
        };
        if self.origin.scheme() != "https" {
            return Err("A CA da API exige um endereço HTTPS.".into());
        }
        const MAX_CA_BYTES: u64 = 1024 * 1024;
        let mut pem = Vec::new();
        File::open(path)
            .and_then(|file| file.take(MAX_CA_BYTES + 1).read_to_end(&mut pem))
            .map_err(|error| format!("Não foi possível ler a CA da API HTTPS. {error}"))?;
        if pem.len() as u64 > MAX_CA_BYTES {
            return Err("O arquivo PEM da CA HTTPS excede 1 MiB.".into());
        }
        let certificates = parse_pem(&pem)
            .filter_map(|item| match item {
                Ok(PemItem::Certificate(certificate)) => Some(Ok(certificate)),
                Ok(_) => None,
                Err(error) => Some(Err(error)),
            })
            .collect::<Result<Vec<_>, _>>()
            .ok()
            .filter(|certificates| !certificates.is_empty())
            .ok_or_else(|| {
                "O arquivo da CA HTTPS precisa conter certificados PEM válidos.".to_owned()
            })?;
        let tls = TlsConfig::builder()
            .root_certs(RootCerts::from(certificates))
            .build();
        self.agent = Self::agent(Duration::from_secs(20), tls);
        Ok(self)
    }

    pub(crate) fn with_timeout(mut self, timeout: Duration) -> Self {
        self.agent = Self::agent(timeout, self.agent.config().tls_config().clone());
        self
    }

    fn agent(timeout: Duration, tls: TlsConfig) -> ureq::Agent {
        ureq::Agent::config_builder()
            .timeout_global(Some(timeout))
            .tls_config(tls)
            .max_redirects(0)
            .http_status_as_error(false)
            .build()
            .new_agent()
    }

    pub(crate) fn get<T: DeserializeOwned>(&self, path: &str) -> Result<T, String> {
        self.get_with_query(path, &[])
    }

    pub(crate) fn get_with_query<T: DeserializeOwned>(
        &self,
        path: &str,
        query: &[(&str, &str)],
    ) -> Result<T, String> {
        let mut url = self.origin.join(path).map_err(|error| error.to_string())?;
        if !query.is_empty() {
            url.query_pairs_mut().extend_pairs(query);
        }
        let mut request = self
            .agent
            .get(url.as_str())
            .header("Accept", "application/json");
        if let Some(token) = &self.token {
            request = request.header("Authorization", format!("Bearer {token}"));
        }
        let mut trace = Track::start("GET", path);
        trace.request("application/json", self.token.is_some(), None);
        let response = request.call().map_err(|error| format!("{path} · {error}"));
        decode(response, path, trace)
    }

    pub(crate) fn post<T: DeserializeOwned>(
        &self,
        path: &str,
        payload: &impl Serialize,
    ) -> Result<T, String> {
        let (response, trace) = self.write_tracked("POST", path, payload, "application/json")?;
        decode(response, path, trace)
    }

    pub(crate) fn post_response(
        &self,
        path: &str,
        payload: &impl Serialize,
        accept: &str,
    ) -> Result<ureq::http::Response<ureq::Body>, String> {
        let (response, mut trace) = self.write_tracked("POST", path, payload, accept)?;
        record_headers(&response, &mut trace);
        response
    }

    pub(crate) fn compare_vector_field(
        &self,
        collection: &str,
        rid: u64,
        field: &str,
        before: &Value,
        after: &Value,
    ) -> Result<Option<u64>, String> {
        let path = vector_entity_path(collection, rid);
        let field = format!("/fields/{field}");
        let payload = serde_json::json!({"operations": [
            {"op":"test", "path": field, "value":before},
            {"op":"replace", "path": field, "value":after}
        ]});
        let (response, trace) = self.write_tracked("PATCH", &path, &payload, "application/json")?;
        let stale = response
            .as_ref()
            .is_ok_and(|response| matches!(response.status().as_u16(), 404 | 409));
        let result = decode::<Value>(response, &path, trace);
        if stale {
            return Ok(Some(0));
        }
        let result = result?;
        Ok((result["ok"] == true && result["rid"].as_u64() == Some(rid)).then_some(1))
    }

    pub(crate) fn vector_field(
        &self,
        collection: &str,
        rid: u64,
        field: &str,
    ) -> Result<Value, String> {
        let entity: Value = self.get(&vector_entity_path(collection, rid))?;
        if entity["id"].as_u64() != Some(rid) || entity["kind"] != "vector" {
            return Err("O RedDB não retornou o vetor esperado.".into());
        }
        entity["data"]
            .get(field)
            .cloned()
            .ok_or_else(|| "O RedDB não retornou o campo solicitado.".into())
    }

    fn write_tracked(
        &self,
        method: &'static str,
        path: &str,
        payload: &impl Serialize,
        accept: &str,
    ) -> Result<(Result<ureq::http::Response<ureq::Body>, String>, Track), String> {
        let url = self.origin.join(path).map_err(|error| error.to_string())?;
        let body = serde_json::to_vec(payload).map_err(|error| error.to_string())?;
        let request = if method == "PATCH" {
            self.agent.patch(url.as_str())
        } else {
            self.agent.post(url.as_str())
        };
        let mut request = request
            .header("Content-Type", "application/json")
            .header("Accept", accept);
        if let Some(token) = &self.token {
            request = request.header("Authorization", format!("Bearer {token}"));
        }
        let mut trace = Track::start(method, path);
        trace.request(accept, self.token.is_some(), Some(&body));
        let response = request
            .send(body.as_slice())
            .map_err(|error| format!("{path} · {error}"));
        Ok((response, trace))
    }
}

fn vector_entity_path(collection: &str, rid: u64) -> String {
    const PATH_SEGMENT: &percent_encoding::AsciiSet = &percent_encoding::NON_ALPHANUMERIC
        .remove(b'_')
        .remove(b'.')
        .remove(b'-')
        .remove(b'~');
    let collection = percent_encoding::utf8_percent_encode(collection, PATH_SEGMENT);
    format!("/collections/{collection}/entities/{rid}")
}

fn record_headers(response: &Result<ureq::http::Response<ureq::Body>, String>, trace: &mut Track) {
    match response {
        Ok(response) => {
            trace.status(format!("HTTP {}", response.status().as_u16()));
            trace.response_headers(response.headers());
        }
        Err(_) => trace.status("Falha de transporte"),
    }
}

fn decode<T: DeserializeOwned>(
    response: Result<ureq::http::Response<ureq::Body>, String>,
    path: &str,
    mut trace: Track,
) -> Result<T, String> {
    record_headers(&response, &mut trace);
    let mut response = response?;
    let status = response.status();
    let bytes = response
        .body_mut()
        .with_config()
        .limit(4 * 1024 * 1024)
        .read_to_vec()
        .map_err(|error| format!("{path} · {error}"))?;
    trace.response_bytes(&bytes);
    if !status.is_success() {
        let detail = serde_json::from_slice::<Value>(&bytes).ok();
        let message = detail
            .as_ref()
            .and_then(|value| value["error"].as_str())
            .unwrap_or("O RedDB recusou a solicitação.");
        return Err(format!("{path} · HTTP {} · {message}", status.as_u16()));
    }
    serde_json::from_slice(&bytes).map_err(|error| format!("{path} · Resposta inválida. {error}"))
}
