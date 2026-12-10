use crate::api::ServerApi;
use gpui_kit::component::{Disableable, WindowExt, input::InputState};
use gpui_kit::{
    AnyElement, AppContext, Context, Entity, InteractiveElement, IntoElement, ParentElement,
    Render, StatefulInteractiveElement, Styled, TestSupportExt, Window, div, px,
};
use reddb_gpui::{Appearance, ButtonStyle, TextRole};
use serde_json::{Value, json};
use std::time::Duration;

#[derive(Clone, Copy, PartialEq, Eq)]
enum Pane {
    Config,
    AiModels,
    Vault,
}

impl Pane {
    fn title(self) -> &'static str {
        match self {
            Self::Config => "Configuração",
            Self::AiModels => "Modelos de IA",
            Self::Vault => "Cofre",
        }
    }
}

#[derive(Default)]
struct Grants {
    config_read: bool,
    config_write: bool,
    config_delete: bool,
    vault_metadata: bool,
    vault_write: bool,
    vault_read: bool,
}

impl Grants {
    fn load(api: &ServerApi, vault: &str) -> Result<Self, String> {
        let vault_scope = if vault == DEFAULT_VAULT {
            format!("{vault}/*")
        } else {
            format!("{vault}.*")
        };
        let checks: Vec<_> = [
            ("config:read", "config"),
            ("config:write", "config"),
            ("config:delete", "config"),
            ("vault:read_metadata", "vault"),
            ("vault:write", "vault"),
            ("vault:reveal", "vault"),
        ]
        .into_iter()
        .map(|(action, kind)| {
            let name = if kind == "vault" {
                vault_scope.as_str()
            } else {
                "*"
            };
            json!({ "action": action, "resource": { "kind": kind, "name": name }})
        })
        .collect();
        let result: Value = api.post("/auth/can", &json!({"checks": checks}))?;
        let decisions = result["results"]
            .as_array()
            .ok_or_else(|| "O RedDB não retornou as permissões.".to_owned())?;
        let allowed = |index: usize| {
            decisions
                .get(index)
                .and_then(|value| value["allowed"].as_bool())
                == Some(true)
        };
        Ok(Self {
            config_read: allowed(0),
            config_write: allowed(1),
            config_delete: allowed(2),
            vault_metadata: allowed(3),
            vault_write: allowed(4),
            vault_read: allowed(5),
        })
    }

    fn read(&self, pane: Pane) -> bool {
        match pane {
            Pane::Config | Pane::AiModels => self.config_read,
            Pane::Vault => self.vault_metadata,
        }
    }
    fn write(&self, pane: Pane) -> bool {
        match pane {
            Pane::Config | Pane::AiModels => self.config_write,
            Pane::Vault => self.vault_write,
        }
    }

    fn delete(&self, pane: Pane) -> bool {
        match pane {
            Pane::Config => self.config_delete,
            Pane::AiModels => false,
            Pane::Vault => self.vault_write,
        }
    }
}

#[derive(Clone)]
struct Entry {
    key: String,
    value: Value,
    kind: Option<String>,
    version: Option<u64>,
}

fn sql(api: &ServerApi, statement: &str) -> Result<Vec<Value>, String> {
    let mut envelope: Value = api.post("/query", &json!({"query": statement}))?;
    if envelope["ok"].as_bool() != Some(true) {
        return Err(envelope["error"]
            .as_str()
            .unwrap_or("O RedDB recusou a operação.")
            .to_owned());
    }
    let records = envelope["result"]["records"].take();
    Ok(records
        .as_array()
        .into_iter()
        .flatten()
        .map(|record| record["values"].clone())
        .collect())
}

const DEFAULT_VAULT: &str = "red.vault";

fn list(api: &ServerApi, pane: Pane, vault: &str) -> Result<Vec<Entry>, String> {
    let rows = if matches!(pane, Pane::Config | Pane::AiModels) {
        const PAGE: usize = 100;
        let mut rows = Vec::new();
        loop {
            let page = sql(
                api,
                &format!("LIST CONFIG red.config LIMIT {PAGE} OFFSET {}", rows.len()),
            )?;
            let done = page.len() < PAGE;
            rows.extend(page);
            if done {
                break rows;
            }
        }
    } else if vault == DEFAULT_VAULT {
        sql(api, "SHOW SECRETS")?
    } else {
        sql(
            api,
            &format!("LIST VAULT {}", crate::query::quoted_identifier(vault)),
        )?
    };
    let mut entries = Vec::new();
    for row in rows {
        let Some(key) = row["key"].as_str().filter(|key| !key.is_empty()) else {
            continue;
        };
        if row["tombstone"].as_bool() == Some(true) {
            continue;
        }
        let value = if pane == Pane::Vault {
            if row["collection"]
                .as_str()
                .is_some_and(|collection| collection != vault)
            {
                continue;
            }
            if !row["value"].is_null() && row["value"] != "***" {
                return Err(
                    "O servidor retornou um valor desmascarado no inventário do cofre.".into(),
                );
            }
            json!("***")
        } else {
            row["value"].clone()
        };
        entries.push(Entry {
            key: key.to_owned(),
            value,
            kind: row["value_type"]
                .as_str()
                .or(row["status"].as_str())
                .map(str::to_owned),
            version: row["version"].as_u64(),
        });
    }
    entries.sort_by(|left, right| left.key.cmp(&right.key));
    Ok(entries)
}

#[derive(Clone, Debug, PartialEq, Eq)]
struct AiModelUpdate {
    provider: String,
    prompt_model: String,
    embedding_model: String,
    endpoint: Option<String>,
    api_key: Option<String>,
}

#[derive(Clone, Debug, Default, PartialEq, Eq)]
struct AiModelConfig {
    provider: String,
    prompt_model: String,
    embedding_model: String,
    endpoint: String,
}

fn validate_provider(value: &str) -> Result<String, String> {
    let value = value.trim().to_ascii_lowercase();
    let valid = !value.is_empty()
        && value.len() <= 32
        && value.bytes().next().is_some_and(|b| b.is_ascii_lowercase())
        && value
            .bytes()
            .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'_' || b == b'-');
    valid
        .then_some(value)
        .ok_or_else(|| "Informe um provedor válido (ex.: openai).".to_owned())
}

fn validate_model_id(value: &str, label: &str) -> Result<String, String> {
    let value = value.trim();
    let valid = !value.is_empty()
        && value.len() <= 200
        && value.bytes().all(|b| {
            b.is_ascii_alphanumeric()
                || matches!(b, b'.' | b'_' | b':' | b'/' | b'@' | b'+' | b'-')
        });
    valid
        .then(|| value.to_owned())
        .ok_or_else(|| format!("Informe um identificador de modelo válido para {label}."))
}

fn validate_endpoint(value: &str) -> Result<Option<String>, String> {
    let value = value.trim();
    if value.is_empty() {
        return Ok(None);
    }
    if !(value.starts_with("https://") || value.starts_with("http://"))
        || value.len() > 512
        || value.bytes().any(|b| b.is_ascii_control() || b.is_ascii_whitespace())
    {
        return Err("Endpoint base deve começar com http:// ou https:// sem espaços.".to_owned());
    }
    Ok(Some(value.to_owned()))
}

fn ai_model_statements(update: &AiModelUpdate) -> Vec<String> {
    let p = &update.provider;
    let mut statements = vec![
        format!("SET CONFIG ai.default_provider = {}", quote(p)),
        format!(
            "SET CONFIG ai.providers.{p}.models.prompt = {}",
            quote(&update.prompt_model)
        ),
        format!(
            "SET CONFIG ai.providers.{p}.models.embeddings = {}",
            quote(&update.embedding_model)
        ),
    ];
    if let Some(endpoint) = &update.endpoint {
        statements.push(format!(
            "SET CONFIG ai.providers.{p}.base_url = {}",
            quote(endpoint)
        ));
    }
    statements
}

fn extract_ai_config(entries: &[Entry]) -> AiModelConfig {
    let find_str = |key: &str| {
        entries
            .iter()
            .find(|entry| entry.key == key)
            .and_then(|entry| entry.value.as_str())
            .unwrap_or("")
            .to_owned()
    };
    let provider = {
        let raw = find_str("ai.default_provider");
        if raw.is_empty() {
            "openai".to_owned()
        } else {
            raw
        }
    };
    AiModelConfig {
        prompt_model: find_str(&format!("ai.providers.{provider}.models.prompt")),
        embedding_model: find_str(&format!("ai.providers.{provider}.models.embeddings")),
        endpoint: find_str(&format!("ai.providers.{provider}.base_url")),
        provider,
    }
}

#[derive(Clone)]
enum Operation {
    SaveConfig(String),
    SaveAiModels(AiModelUpdate),
    SaveSecret(String, String),
    Delete(Pane, String),
    Reveal(String),
}

impl Operation {
    fn run(&self, api: &ServerApi, vault: &str) -> Result<Option<String>, String> {
        let target =
            |key: &str| format!("{}.{}", crate::query::quoted_identifier(vault), quote(key));
        match self {
            Self::SaveConfig(statement) => {
                sql(api, statement)?;
            }
            Self::SaveAiModels(update) => {
                for statement in ai_model_statements(update) {
                    sql(api, &statement)?;
                }
                if let Some(api_key) = &update.api_key {
                    let mut payload = json!({
                        "provider": update.provider,
                        "alias": "default",
                        "api_key": api_key,
                        "default": true,
                        "model": update.prompt_model,
                    });
                    if let Some(endpoint) = &update.endpoint {
                        payload["endpoint"] = json!(endpoint);
                    }
                    let response: Value = api.post("/ai/credentials", &payload).map_err(|_| {
                        "Os modelos foram salvos em red.config, mas o RedDB recusou a atualização da credencial em /ai/credentials.".to_owned()
                    })?;
                    if response["ok"].as_bool() != Some(true) {
                        return Err(response["error"]
                            .as_str()
                            .unwrap_or("O RedDB não confirmou a gravação da credencial de IA.")
                            .to_owned());
                    }
                }
            }
            Self::SaveSecret(key, value) => {
                let value = quote(value);
                let statement = if vault == DEFAULT_VAULT {
                    format!("SET SECRET {key} = {value}")
                } else {
                    format!("VAULT PUT {} = {value}", target(key))
                };
                sql(api, &statement).map_err(|_| {
                    "O RedDB recusou a gravação do segredo. Verifique o acesso ao cofre.".to_owned()
                })?;
            }
            Self::Delete(Pane::Config, key) => {
                sql(api, &format!("DELETE CONFIG red.config {key}"))?;
                let rows = sql(api, &format!("GET CONFIG red.config {key}"))?;
                if !rows
                    .iter()
                    .any(|row| row["key"] == *key && row["tombstone"] == true)
                {
                    return Err("O RedDB não confirmou a remoção desta chave.".into());
                }
            }
            Self::Delete(Pane::AiModels, _) => {}
            Self::Delete(Pane::Vault, key) => {
                let statement = if vault == DEFAULT_VAULT {
                    format!("DELETE SECRET {key}")
                } else {
                    format!("DELETE VAULT {}", target(key))
                };
                sql(api, &statement)?;
            }
            Self::Reveal(key) => {
                let rows = sql(api, &format!("UNSEAL VAULT {}", target(key)))
                    .map_err(|_| "O RedDB recusou a revelação do segredo.".to_owned())?;
                let value = rows
                    .iter()
                    .filter(|row| {
                        row["key"].as_str().is_none_or(|row_key| row_key == key)
                            && row["collection"]
                                .as_str()
                                .is_none_or(|collection| collection == vault)
                    })
                    .find_map(|row| {
                        ["value", "plaintext", "secret"]
                            .into_iter()
                            .find_map(|field| row[field].as_str())
                    });
                return value
                    .map(|value| Some(value.to_owned()))
                    .ok_or_else(|| "O RedDB não retornou o segredo selecionado.".to_owned());
            }
        }
        Ok(None)
    }
}

fn key(value: &str) -> Result<String, String> {
    let value = value.trim();
    let valid = value.split('.').all(|part| {
        let mut bytes = part.bytes();
        bytes
            .next()
            .is_some_and(|byte| byte.is_ascii_alphabetic() || byte == b'_')
            && bytes.all(|byte| byte.is_ascii_alphanumeric() || byte == b'_')
    });
    valid.then(|| value.to_owned()).ok_or_else(|| {
        "Informe uma chave com segmentos alfanuméricos separados por pontos.".to_owned()
    })
}

fn quote(value: &str) -> String {
    format!("'{}'", value.replace('\'', "''"))
}

fn config_statement(key: &str, input: &str) -> Result<String, String> {
    let value = serde_json::from_str::<Value>(input.trim())
        .map_err(|_| "Informe um valor JSON. Use aspas duplas para texto.".to_owned())?;
    let literal = match value {
        Value::String(text) => quote(&text),
        Value::Array(_) => {
            return Ok(format!("PUT CONFIG red.config {key} = {value} TYPE array"));
        }
        Value::Object(_) => {
            return Err(
                "Valores de configuração aceitam texto, número, booleano, lista ou null.".into(),
            );
        }
        value => value.to_string(),
    };
    Ok(format!("SET CONFIG {key} = {literal}"))
}

pub(crate) struct View {
    appearance: Appearance,
    api: Option<ServerApi>,
    grants: Option<Result<Grants, String>>,
    pane: Pane,
    vault: String,
    vault_input: Entity<InputState>,
    entries: Option<Result<Vec<Entry>, String>>,
    selection: Option<String>,
    key: Entity<InputState>,
    value: Entity<InputState>,
    secret: Entity<InputState>,
    ai_provider: Entity<InputState>,
    ai_prompt_model: Entity<InputState>,
    ai_embedding_model: Entity<InputState>,
    ai_endpoint: Entity<InputState>,
    ai_api_key: Entity<InputState>,
    search: Entity<InputState>,
    _search_observer: gpui_kit::Subscription,
    request: u64,
    disclosure: u64,
    applying: bool,
    notice: Option<Result<String, String>>,
    revealed: Option<(String, String)>,
}

impl View {
    pub(crate) fn new(
        appearance: Appearance,
        api: Option<ServerApi>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) -> Self {
        let search = cx.new(|cx| InputState::new(window, cx));
        let observer = cx.observe(&search, |_, _, cx| cx.notify());
        Self {
            appearance,
            api,
            grants: None,
            pane: Pane::Config,
            vault: DEFAULT_VAULT.into(),
            vault_input: cx.new(|cx| InputState::new(window, cx).default_value(DEFAULT_VAULT)),
            entries: None,
            selection: None,
            key: cx.new(|cx| InputState::new(window, cx)),
            value: cx.new(|cx| InputState::new(window, cx)),
            secret: cx.new(|cx| InputState::new(window, cx).masked(true)),
            ai_provider: cx.new(|cx| InputState::new(window, cx).default_value("openai")),
            ai_prompt_model: cx.new(|cx| InputState::new(window, cx)),
            ai_embedding_model: cx.new(|cx| InputState::new(window, cx)),
            ai_endpoint: cx.new(|cx| InputState::new(window, cx)),
            ai_api_key: cx.new(|cx| InputState::new(window, cx).masked(true)),
            search,
            _search_observer: observer,
            request: 0,
            disclosure: 0,
            applying: false,
            notice: None,
            revealed: None,
        }
    }

    pub(crate) fn refresh(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        let Some(api) = self.api.clone() else { return };
        let selected = self.pane;
        let vault = self.vault.clone();
        self.grants = None;
        self.entries = None;
        self.clear_disclosure();
        self.request += 1;
        let generation = self.request;
        cx.notify();
        let result = crate::query::worker().spawn_blocking(move || {
            let grants = Grants::load(&api, &vault);
            let pane = if selected == Pane::Config
                && grants
                    .as_ref()
                    .is_ok_and(|grants| !grants.config_read && grants.vault_metadata)
            {
                Pane::Vault
            } else {
                selected
            };
            let entries = grants
                .as_ref()
                .ok()
                .filter(|g| g.read(pane))
                .map(|_| list(&api, pane, &vault));
            (grants, pane, entries)
        });
        cx.spawn_in(window, async move |owner, cx| {
            let (grants, pane, entries) = result
                .await
                .unwrap_or_else(|error| (Err(error.to_string()), selected, None));
            let _ = cx.update(|window, cx| {
                let _ = owner.update(cx, |view, cx| {
                    if view.request != generation {
                        return;
                    }
                    view.grants = Some(grants);
                    view.pane = pane;
                    if pane == Pane::AiModels
                        && let Some(Ok(rows)) = &entries
                    {
                        let cfg = extract_ai_config(rows);
                        view.ai_provider
                            .update(cx, |state, cx| state.set_value(cfg.provider, window, cx));
                        view.ai_prompt_model
                            .update(cx, |state, cx| state.set_value(cfg.prompt_model, window, cx));
                        view.ai_embedding_model
                            .update(cx, |state, cx| state.set_value(cfg.embedding_model, window, cx));
                        view.ai_endpoint
                            .update(cx, |state, cx| state.set_value(cfg.endpoint, window, cx));
                        view.ai_api_key
                            .update(cx, |state, cx| state.set_value("", window, cx));
                    }
                    view.entries = entries;
                    cx.notify();
                });
            });
        })
        .detach();
    }

    fn clear_disclosure(&mut self) {
        self.disclosure += 1;
        self.revealed = None;
    }

    fn select(&mut self, entry: Entry, window: &mut Window, cx: &mut Context<Self>) {
        self.clear_disclosure();
        self.selection = Some(entry.key.clone());
        self.key
            .update(cx, |state, cx| state.set_value(entry.key, window, cx));
        self.value.update(cx, |state, cx| {
            state.set_value(entry.value.to_string(), window, cx)
        });
        self.secret
            .update(cx, |state, cx| state.set_value("", window, cx));
        self.ai_api_key
            .update(cx, |state, cx| state.set_value("", window, cx));
        cx.notify();
    }

    fn change_pane(&mut self, pane: Pane, window: &mut Window, cx: &mut Context<Self>) {
        if self.pane == pane || self.applying {
            return;
        }
        self.pane = pane;
        self.selection = None;
        self.notice = None;
        for field in [&self.key, &self.value, &self.secret, &self.search] {
            field.update(cx, |state, cx| state.set_value("", window, cx));
        }
        self.refresh(window, cx);
    }

    fn open_vault(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        if self.applying {
            return;
        }
        let input = self.vault_input.read(cx).value();
        let input = input.trim();
        let vault = if input.eq_ignore_ascii_case(DEFAULT_VAULT) {
            DEFAULT_VAULT.to_owned()
        } else if let Ok(name) = key(input)
            && !name.contains('.')
        {
            name
        } else {
            self.notice = Some(Err("Informe o nome do cofre.".into()));
            cx.notify();
            return;
        };
        self.vault = vault;
        self.selection = None;
        self.notice = None;
        for field in [&self.key, &self.secret, &self.search] {
            field.update(cx, |state, cx| state.set_value("", window, cx));
        }
        self.refresh(window, cx);
    }

    fn save_ai_models(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        let operation = (|| {
            let provider = validate_provider(self.ai_provider.read(cx).value().as_str())?;
            let prompt_model = validate_model_id(
                self.ai_prompt_model.read(cx).value().as_str(),
                "geração (Ask)",
            )?;
            let embedding_model = validate_model_id(
                self.ai_embedding_model.read(cx).value().as_str(),
                "embeddings",
            )?;
            let endpoint = validate_endpoint(self.ai_endpoint.read(cx).value().as_str())?;
            let raw_key = self.ai_api_key.read(cx).value().trim().to_owned();
            let api_key = (!raw_key.is_empty()).then_some(raw_key);
            Ok::<_, String>(Operation::SaveAiModels(AiModelUpdate {
                provider,
                prompt_model,
                embedding_model,
                endpoint,
                api_key,
            }))
        })();
        match operation {
            Ok(operation) => self.apply(operation, window, cx),
            Err(error) => {
                self.notice = Some(Err(error));
                cx.notify();
            }
        }
    }

    fn save(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        let operation = (|| {
            let key = key(self.key.read(cx).value().as_str())?;
            if self.pane == Pane::Config {
                return config_statement(&key, self.value.read(cx).value().as_str())
                    .map(Operation::SaveConfig);
            }
            let value = self.secret.read(cx).value().to_string();
            if value.is_empty() {
                return Err("Informe o valor do segredo.".to_owned());
            }
            Ok(Operation::SaveSecret(key, value))
        })();
        match operation {
            Ok(operation) => self.apply(operation, window, cx),
            Err(error) => {
                self.notice = Some(Err(error));
                cx.notify();
            }
        }
    }

    fn confirm_delete(&self, window: &mut Window, cx: &mut Context<Self>) {
        let Some(selected) = self.selection.as_deref().and_then(|name| key(name).ok()) else {
            return;
        };
        let owner = cx.entity().downgrade();
        let pane = self.pane;
        let vault = self.vault.clone();
        let label = if pane == Pane::Vault {
            format!("{vault} · {selected}")
        } else {
            selected.clone()
        };
        self.appearance
            .open_dialog(window, cx, format!("Remover {label}?"), move |a| {
                let (owner, key, vault) = (owner.clone(), selected.clone(), vault.clone());
                div()
                    .flex()
                    .justify_end()
                    .gap(a.spacing().gap())
                    .child(
                        a.button(
                            "cancel-settings-delete",
                            "Cancelar",
                            ButtonStyle::Outline,
                            None,
                        )
                        .on_click(|_, window, cx| window.close_dialog(cx)),
                    )
                    .child(
                        a.button(
                            "confirm-settings-delete",
                            "Remover",
                            ButtonStyle::Primary,
                            None,
                        )
                        .on_click(move |_, window, cx| {
                            let _ = owner.update(cx, |view, cx| {
                                if view.pane == pane
                                    && view.selection.as_deref() == Some(&key)
                                    && (pane == Pane::Config || view.vault == vault)
                                {
                                    window.close_dialog(cx);
                                    view.apply(Operation::Delete(pane, key.clone()), window, cx);
                                }
                            });
                        }),
                    )
            });
    }

    fn apply(&mut self, operation: Operation, window: &mut Window, cx: &mut Context<Self>) {
        let Some(api) = self.api.clone().filter(|_| !self.applying) else {
            return;
        };
        let Some(Ok(grants)) = &self.grants else {
            return;
        };
        let reveal = match &operation {
            Operation::Reveal(key)
                if self.pane == Pane::Vault && grants.vault_read && grants.vault_metadata =>
            {
                Some(key.clone())
            }
            Operation::SaveConfig(_)
                if self.pane == Pane::Config && grants.config_write && grants.config_read =>
            {
                None
            }
            Operation::SaveAiModels(_)
                if self.pane == Pane::AiModels && grants.config_write && grants.config_read =>
            {
                None
            }
            Operation::SaveSecret(_, _)
                if self.pane == Pane::Vault && grants.vault_write && grants.vault_metadata =>
            {
                None
            }
            Operation::Delete(pane, _)
                if *pane == self.pane && grants.delete(*pane) && grants.read(*pane) =>
            {
                None
            }
            _ => return,
        };
        self.clear_disclosure();
        self.notice = None;
        self.applying = true;
        self.secret
            .update(cx, |state, cx| state.set_value("", window, cx));
        self.ai_api_key
            .update(cx, |state, cx| state.set_value("", window, cx));
        cx.notify();
        let generation = self.disclosure;
        let vault = self.vault.clone();
        let task = crate::query::worker().spawn_blocking(move || operation.run(&api, &vault));
        cx.spawn_in(window, async move |owner, cx| {
            let result = task
                .await
                .map_err(|error| error.to_string())
                .and_then(|result| result);
            let _ = cx.update(|window, cx| {
                owner.update(cx, |view, cx| {
                    view.applying = false;
                    match result {
                        Ok(Some(value)) => {
                            if view.disclosure == generation
                                && view.selection == reveal
                                && let Some(key) = reveal
                            {
                                view.revealed = Some((key, value));
                                cx.spawn(async move |owner, cx| {
                                    cx.background_executor()
                                        .timer(Duration::from_secs(30))
                                        .await;
                                    let _ = owner.update(cx, |view, cx| {
                                        if view.disclosure == generation {
                                            view.clear_disclosure();
                                            cx.notify();
                                        }
                                    });
                                })
                                .detach();
                            }
                        }
                        Ok(None) => {
                            view.notice = Some(Ok("Alteração aplicada pelo RedDB.".into()));
                            view.refresh(window, cx);
                        }
                        Err(error) => view.notice = Some(Err(error)),
                    }
                    cx.notify();
                })
            });
        })
        .detach();
    }

    #[cfg(feature = "visual-check")]
    pub(crate) fn evidence(&self) -> Option<Value> {
        let rows = self.entries.as_ref();
        if self.applying || rows.is_none() {
            return None;
        }
        Some(
            json!({ "pane": self.pane.title(), "count": rows.and_then(|value| value.as_ref().ok()).map(Vec::len),
            "check_value": rows.and_then(|value| value.as_ref().ok()).and_then(|rows| rows.iter().find(|row| row.key == "prototype.check")).map(|row| &row.value),
            "error": rows.and_then(|value| value.as_ref().err()), "changed": self.notice.as_ref().is_some_and(Result::is_ok) }),
        )
    }

    #[cfg(feature = "visual-check")]
    pub(crate) fn fill_check(&self, window: &mut Window, cx: &mut Context<Self>) {
        self.key.update(cx, |field, cx| {
            field.set_value("prototype.check", window, cx)
        });
        self.value
            .update(cx, |field, cx| field.set_value("true", window, cx));
    }

    #[cfg(feature = "visual-check")]
    pub(crate) fn config_check(&self, name: &str) -> Option<(Value, Option<&str>)> {
        if self.pane != Pane::Config || self.applying {
            return None;
        }
        let rows = self
            .entries
            .as_ref()?
            .as_ref()
            .expect("configuration inventory");
        let entry = rows.iter().find(|entry| entry.key == name);
        let error = self
            .notice
            .as_ref()
            .and_then(|notice| notice.as_ref().err())
            .map(String::as_str);
        Some((
            entry.map_or(Value::Null, |entry| entry.value.clone()),
            error,
        ))
    }

    #[cfg(feature = "visual-check")]
    pub(crate) fn fill_vault_check(
        &self,
        key: &str,
        value: &str,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        self.key
            .update(cx, |field, cx| field.set_value(key, window, cx));
        self.secret
            .update(cx, |field, cx| field.set_value(value, window, cx));
        self.search
            .update(cx, |field, cx| field.set_value(key, window, cx));
    }

    #[cfg(feature = "visual-check")]
    pub(crate) fn vault_grants(&self, vault: &str) -> Option<(bool, bool, bool)> {
        if self.pane != Pane::Vault || self.vault != vault || self.applying {
            return None;
        }
        let grants = self.grants.as_ref()?.as_ref().expect("vault scope grants");
        if grants.vault_metadata && self.entries.is_none() {
            return None;
        }
        Some((grants.vault_metadata, grants.vault_write, grants.vault_read))
    }

    #[cfg(feature = "visual-check")]
    pub(crate) fn vault_check(&self, name: &str, expected: &str) -> Option<(bool, bool)> {
        if self.pane != Pane::Vault || self.applying {
            return None;
        }
        if let Some(Err(error)) = &self.notice {
            panic!("vault operation failed: {error}");
        }
        let entries = self
            .entries
            .as_ref()?
            .as_ref()
            .expect("vault inventory joins the authenticated session");
        let entry = entries.iter().find(|entry| entry.key == name);
        if let Some(entry) = entry {
            assert_eq!(entry.value, "***");
        }
        let revealed = self
            .revealed
            .as_ref()
            .is_some_and(|(key, value)| key == name && value == expected);
        Some((entry.is_some(), revealed))
    }
}

impl Render for View {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spacing();
        let grants = self.grants.as_ref().and_then(|grants| grants.as_ref().ok());
        let toolbar = div()
            .flex()
            .flex_wrap()
            .gap(s.gap())
            .children(
                [Pane::Config, Pane::AiModels, Pane::Vault]
                    .into_iter()
                    .enumerate()
                    .filter(|(_, pane)| match pane {
                        Pane::Config | Pane::AiModels => {
                            grants.is_some_and(|grants| grants.config_read)
                        }
                        Pane::Vault => self.api.is_some(),
                    })
                    .map(|(index, pane)| {
                        a.button(
                            ("settings-pane", index),
                            pane.title(),
                            ButtonStyle::Segment {
                                selected: self.pane == pane,
                            },
                            None,
                        )
                        .disabled(self.applying)
                        .on_click(cx.listener(
                            move |view, _, window, cx| view.change_pane(pane, window, cx),
                        ))
                    }),
            )
            .child(
                a.button("settings-refresh", "Atualizar", ButtonStyle::Outline, None)
                    .disabled(self.api.is_none() || self.applying)
                    .on_click(cx.listener(|view, _, window, cx| view.refresh(window, cx))),
            );
        let body = match (&self.api, &self.grants, &self.entries) {
            (None, _, _) => a
                .text(TextRole::Body)
                .child("Conecte um perfil com a API HTTP para abrir Configurações.")
                .into_any_element(),
            (_, Some(Err(error)), _) | (_, _, Some(Err(error))) => a
                .text(TextRole::Body)
                .text_color(a.palette().danger.gpui())
                .child(error.clone())
                .into_any_element(),
            (_, Some(Ok(grants)), _) if !grants.read(self.pane) => a
                .text(TextRole::Body)
                .id("settings-read-denied")
                .test_support()
                .child(if self.pane == Pane::Vault {
                    "A sessão não pode listar este cofre."
                } else {
                    "A sessão não pode ler configurações."
                })
                .into_any_element(),
            (_, _, None) => a
                .text(TextRole::Body)
                .child("Carregando permissões e chaves…")
                .into_any_element(),
            (_, Some(Ok(grants)), Some(Ok(entries))) => {
                if self.pane == Pane::AiModels {
                    self.ai_models_panel(grants, entries, cx)
                } else {
                    self.entries_panel(grants, entries, cx)
                }
            }
            _ => div().into_any_element(),
        };
        div()
            .id("settings-overview")
            .test_support()
            .size_full()
            .flex()
            .flex_col()
            .gap(s.layout_gap())
            .p(s.section_inset())
            .child(toolbar)
            .children((self.pane == Pane::Vault).then(|| {
                div()
                    .flex()
                    .items_center()
                    .gap(s.gap())
                    .child(div().w(px(270.)).child(a.field(
                        "settings-vault-name",
                        &self.vault_input,
                        "Nome do cofre",
                    )))
                    .child(
                        a.button(
                            "settings-open-vault",
                            "Abrir cofre",
                            ButtonStyle::Outline,
                            None,
                        )
                        .disabled(self.applying)
                        .on_click(cx.listener(|view, _, window, cx| view.open_vault(window, cx))),
                    )
                    .child(a.text(TextRole::Caption).child(self.vault.clone()))
            }))
            .children(self.notice.iter().map(|notice| {
                a.text(TextRole::Body)
                    .text_color(
                        if notice.is_ok() {
                            a.palette().success
                        } else {
                            a.palette().danger
                        }
                        .gpui(),
                    )
                    .child(match notice {
                        Ok(message) | Err(message) => message.clone(),
                    })
            }))
            .child(body)
    }
}

impl View {
    fn entries_panel(
        &self,
        grants: &Grants,
        entries: &[Entry],
        cx: &mut Context<Self>,
    ) -> AnyElement {
        let a = &self.appearance;
        let s = a.spacing();
        let filter = self.search.read(cx).value().trim().to_lowercase();
        let list = div()
            .id("settings-entries")
            .test_support()
            .overflow_y_scroll()
            .flex()
            .flex_col()
            .gap(s.gap())
            .w(px(360.))
            .child(a.field("settings-search", &self.search, "Filtrar chaves"))
            .children(
                entries
                    .iter()
                    .filter(|entry| entry.key.to_lowercase().contains(&filter))
                    .enumerate()
                    .map(|(i, entry)| {
                        let style = ButtonStyle::Segment {
                            selected: self.selection.as_ref() == Some(&entry.key),
                        };
                        let entry = entry.clone();
                        a.button(("settings-entry", i), entry.key.clone(), style, None)
                            .disabled(self.applying)
                            .on_click(cx.listener(move |view, _, window, cx| {
                                view.select(entry.clone(), window, cx)
                            }))
                    }),
            );
        let mut panel = a
            .panel()
            .flex_1()
            .min_w_0()
            .p(s.section_inset())
            .gap(s.layout_gap());
        if let Some(entry) = entries
            .iter()
            .find(|entry| self.selection.as_ref() == Some(&entry.key))
        {
            panel =
                panel
                    .child(a.text(TextRole::Heading).child(entry.key.clone()))
                    .children(
                        entry
                            .kind
                            .iter()
                            .map(|kind| a.text(TextRole::Caption).child(kind.clone())),
                    )
                    .children(entry.version.map(|version| {
                        a.text(TextRole::Caption).child(format!("Versão {version}"))
                    }))
                    .child(a.text(TextRole::Code).child(entry.value.to_string()));
        }
        if grants.write(self.pane) {
            let (field, label) = if self.pane == Pane::Config {
                (&self.value, "Valor JSON")
            } else {
                (&self.secret, "Valor do segredo")
            };
            panel = panel
                .child(a.field("settings-key", &self.key, "Chave"))
                .child(a.field("settings-value", field, label))
                .child(
                    div().flex().gap(s.gap()).child(
                        a.button("settings-save", "Salvar", ButtonStyle::Primary, None)
                            .disabled(self.applying)
                            .on_click(cx.listener(|view, _, window, cx| view.save(window, cx))),
                    ),
                );
        }
        if grants.delete(self.pane) {
            panel = panel.child(
                a.button(
                    "settings-delete",
                    "Remover selecionado",
                    ButtonStyle::Outline,
                    None,
                )
                .disabled(self.applying || self.selection.is_none())
                .on_click(cx.listener(|view, _, window, cx| view.confirm_delete(window, cx))),
            );
        }
        if self.pane == Pane::Vault && grants.vault_read && self.selection.is_some() {
            panel = panel.child(
                a.button(
                    "settings-reveal",
                    "Revelar por 30 segundos",
                    ButtonStyle::Outline,
                    None,
                )
                .disabled(self.applying)
                .on_click(cx.listener(|view, _, window, cx| {
                    if let Some(key) = view.selection.as_deref().and_then(|value| key(value).ok()) {
                        view.apply(Operation::Reveal(key), window, cx);
                    }
                })),
            );
        }
        if let Some((_, value)) = &self.revealed {
            panel = panel
                .child(a.text(TextRole::Code).child(value.clone()))
                .child(
                    a.button(
                        "settings-hide-secret",
                        "Ocultar",
                        ButtonStyle::Outline,
                        None,
                    )
                    .on_click(cx.listener(|view, _, _, cx| {
                        view.clear_disclosure();
                        cx.notify();
                    })),
                );
        }
        div()
            .flex()
            .gap(s.layout_gap())
            .min_h_0()
            .flex_1()
            .child(list)
            .child(panel)
            .into_any_element()
    }

    fn ai_models_panel(
        &self,
        grants: &Grants,
        entries: &[Entry],
        cx: &mut Context<Self>,
    ) -> AnyElement {
        let a = &self.appearance;
        let s = a.spacing();
        let current = extract_ai_config(entries);
        let ai_entries: Vec<_> = entries
            .iter()
            .filter(|entry| entry.key.starts_with("ai."))
            .collect();

        let summary = a
            .panel()
            .w(px(360.))
            .p(s.section_inset())
            .gap(s.gap())
            .child(a.text(TextRole::Heading).child("Configuração atual no engine"))
            .child(
                a.text(TextRole::Caption)
                    .child("Leitura direta de red.config (SET CONFIG / VAULT)."),
            )
            .child(a.text(TextRole::Code).child(format!(
                "provider:   {}\nprompt:     {}\nembeddings: {}\nbase_url:   {}",
                current.provider,
                if current.prompt_model.is_empty() {
                    "(não definido)"
                } else {
                    &current.prompt_model
                },
                if current.embedding_model.is_empty() {
                    "(não definido)"
                } else {
                    &current.embedding_model
                },
                if current.endpoint.is_empty() {
                    "(padrão)"
                } else {
                    &current.endpoint
                }
            )))
            .children(ai_entries.into_iter().map(|entry| {
                a.text(TextRole::Caption)
                    .child(format!("{} = {}", entry.key, entry.value))
            }));

        let mut editor = a
            .panel()
            .flex_1()
            .min_w_0()
            .p(s.section_inset())
            .gap(s.layout_gap())
            .child(a.text(TextRole::Heading).child("Editar modelos de IA do banco"))
            .child(a.text(TextRole::Caption).child(
                "Aplica SET CONFIG ai.* diretamente neste RedDB. Se informar uma chave de API, atualiza também /ai/credentials no cofre nativo.",
            ));

        if grants.write(Pane::AiModels) {
            editor = editor
                .child(a.field("settings-ai-provider", &self.ai_provider, "Provedor (ex.: openai)"))
                .child(a.field(
                    "settings-ai-prompt-model",
                    &self.ai_prompt_model,
                    "Modelo de geração / Ask (ex.: google/gemini-2.5-flash-lite)",
                ))
                .child(a.field(
                    "settings-ai-embedding-model",
                    &self.ai_embedding_model,
                    "Modelo de embeddings (ex.: openai/text-embedding-3-small)",
                ))
                .child(a.field(
                    "settings-ai-endpoint",
                    &self.ai_endpoint,
                    "Endpoint base da API (opcional, https://...)",
                ))
                .child(a.field(
                    "settings-ai-api-key",
                    &self.ai_api_key,
                    "Chave de API no cofre (opcional — deixe em branco para manter a atual)",
                ))
                .child(
                    div().flex().gap(s.gap()).child(
                        a.button(
                            "settings-ai-save",
                            "Salvar modelos de IA",
                            ButtonStyle::Primary,
                            None,
                        )
                        .disabled(self.applying)
                        .on_click(
                            cx.listener(|view, _, window, cx| view.save_ai_models(window, cx)),
                        ),
                    ),
                );
        } else {
            editor = editor.child(
                a.text(TextRole::Body)
                    .child("A sessão atual tem permissão somente leitura em red.config."),
            );
        }

        div()
            .id("settings-ai-models")
            .test_support()
            .flex()
            .gap(s.layout_gap())
            .min_h_0()
            .flex_1()
            .child(summary)
            .child(editor)
            .into_any_element()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn validates_ai_model_inputs_and_builds_set_config_statements() {
        assert_eq!(validate_provider("OpenAI").unwrap(), "openai");
        assert!(validate_provider("open ai").is_err());
        assert_eq!(
            validate_model_id("google/gemini-2.5-flash-lite", "geração").unwrap(),
            "google/gemini-2.5-flash-lite"
        );
        assert!(validate_model_id("bad; DROP TABLE", "geração").is_err());
        assert_eq!(
            validate_endpoint("https://openrouter.ai/api/v1").unwrap(),
            Some("https://openrouter.ai/api/v1".to_owned())
        );
        assert!(validate_endpoint("ftp://invalid").is_err());

        let statements = ai_model_statements(&AiModelUpdate {
            provider: "openai".into(),
            prompt_model: "google/gemini-2.5-flash".into(),
            embedding_model: "openai/text-embedding-3-small".into(),
            endpoint: Some("https://api.openai.com/v1".into()),
            api_key: None,
        });
        assert_eq!(
            statements,
            vec![
                "SET CONFIG ai.default_provider = 'openai'",
                "SET CONFIG ai.providers.openai.models.prompt = 'google/gemini-2.5-flash'",
                "SET CONFIG ai.providers.openai.models.embeddings = 'openai/text-embedding-3-small'",
                "SET CONFIG ai.providers.openai.base_url = 'https://api.openai.com/v1'",
            ]
        );
    }

    #[test]
    fn extracts_current_ai_config_from_red_config_entries() {
        let entries = vec![
            Entry {
                key: "ai.default_provider".into(),
                value: json!("openai"),
                kind: None,
                version: Some(1),
            },
            Entry {
                key: "ai.providers.openai.models.prompt".into(),
                value: json!("anthropic/claude-sonnet-4"),
                kind: None,
                version: Some(2),
            },
            Entry {
                key: "ai.providers.openai.models.embeddings".into(),
                value: json!("openai/text-embedding-3-large"),
                kind: None,
                version: Some(2),
            },
            Entry {
                key: "ai.providers.openai.base_url".into(),
                value: json!("https://ai.reddb.io/v1"),
                kind: None,
                version: Some(1),
            },
        ];
        assert_eq!(
            extract_ai_config(&entries),
            AiModelConfig {
                provider: "openai".into(),
                prompt_model: "anthropic/claude-sonnet-4".into(),
                embedding_model: "openai/text-embedding-3-large".into(),
                endpoint: "https://ai.reddb.io/v1".into(),
            }
        );
    }
}
