use super::vault::Credential;
use crate::{SqlWorkspace, api, query, renderers::Renderer};
use base64::{
    Engine,
    engine::general_purpose::{STANDARD, STANDARD_NO_PAD, URL_SAFE, URL_SAFE_NO_PAD},
};
use gpui_kit::component::{WindowExt, input::InputState};
use gpui_kit::{
    AppContext, Context, Entity, Focusable, InteractiveElement, IntoElement, ParentElement, Render,
    Styled, TestSupportExt, WeakEntity, Window, div,
};
use percent_encoding::percent_decode_str;
use reddb_gpui::{Appearance, ButtonStyle, TextRole};
use url::Url;

pub(super) enum Destination {
    Rail(usize),
    Collection(String, Option<Renderer>),
}

pub(super) struct Link {
    pub wire: Url,
    pub http: Option<Url>,
    pub wire_explicit: bool,
    pub http_explicit: bool,
    pub destination: Destination,
    pub credential: Option<Credential>,
}

impl Link {
    pub(super) fn parse(value: &str) -> Result<Self, String> {
        let value = value.trim();
        if value.len() > 16_384 {
            return Err("O link excede o tamanho aceito.".into());
        }
        let invalid = || "Informe um link RedDB ou um link da PWA com o parâmetro cs.".to_owned();
        let wrap = Url::parse(value).ok();
        let params = wrap
            .as_ref()
            .into_iter()
            .flat_map(|url| {
                url::form_urlencoded::parse(url.fragment().unwrap_or_default().as_bytes())
                    .chain(url.query_pairs())
            })
            .collect::<Vec<_>>();
        let get = |key| {
            params
                .iter()
                .find(|(name, _)| name == key)
                .map(|(_, value)| value.as_ref())
        };
        let wrapped = get("cs");
        let route = get("to")
            .or_else(|| wrapped.and_then(|_| wrap.as_ref().map(Url::path)))
            .unwrap_or("/query");
        let address = wrapped.unwrap_or(value);
        if address
            .split_once("://")
            .is_some_and(|(scheme, _)| matches!(scheme.to_ascii_lowercase().as_str(), "file"))
        {
            return Err("Informe um endereço RedWire no lugar do link file://.".into());
        }
        let mut source = connection_url(address).ok_or_else(invalid)?;
        if wrapped.is_none() {
            source.set_query(None);
            source.set_fragment(None);
        }
        if source.scheme() == "red+unix" {
            let wire = query::endpoint(source.as_str())?;
            let http = get("http").map(api::endpoint).transpose()?;
            if http
                .as_ref()
                .is_some_and(|http| !super::matching_http_host(&wire, http))
            {
                return Err("Use uma API HTTP local para este socket.".into());
            }
            return Ok(Self {
                wire,
                http_explicit: http.is_some(),
                http,
                wire_explicit: true,
                destination: destination(route)?,
                credential: None,
            });
        }
        let username = decode(source.username())?;
        let password = source.password().map(decode).transpose()?;
        let credential = match (username.is_empty(), password) {
            (true, None) => None,
            (false, Some(password)) if !password.is_empty() => {
                Some(Credential::Login { username, password })
            }
            _ => return Err("O link precisa informar usuário e senha juntos.".into()),
        };
        let _ = source.set_username("");
        let _ = source.set_password(None);
        let is_http = matches!(source.scheme(), "http" | "https");
        let encrypted = matches!(source.scheme(), "https" | "reds");
        let wire_explicit = get("wire").is_some() || !is_http;
        let host = source.host_str().ok_or_else(invalid)?;
        let http = if is_http {
            api::endpoint(source.as_str())?
        } else {
            query::endpoint(source.as_str())?;
            let scheme = if encrypted { "https" } else { "http" };
            let port = if credential.is_some() && encrypted {
                ""
            } else {
                ":5055"
            };
            api::endpoint(&format!("{scheme}://{host}{port}"))?
        };
        let wire = if let Some(address) = get("wire") {
            let normalized = connection_url(address).ok_or_else(invalid)?;
            query::endpoint(normalized.as_str())?
        } else if is_http {
            query::endpoint(&format!(
                "{}://{host}",
                if encrypted { "reds" } else { "red" }
            ))?
        } else {
            query::endpoint(source.as_str())?
        };
        if !super::matching_http_host(&wire, &http) {
            return Err("Use o mesmo host para HTTP e RedWire no link.".into());
        }
        if credential.is_some() {
            query::validate_token(&wire, "session")?;
            if !api::ServerApi::accepts_credentials(&http) {
                return Err("Use HTTPS para autenticar um RedDB remoto.".into());
            }
        }
        Ok(Self {
            wire,
            http: Some(http),
            wire_explicit,
            http_explicit: is_http,
            destination: destination(route)?,
            credential,
        })
    }
}

fn connection_url(source: &str) -> Option<Url> {
    let parse = |value: &str| {
        let (scheme, rest) = value.split_once("://")?;
        let scheme = match scheme.to_ascii_lowercase().as_str() {
            "red" | "red+tcp" | "red+wire" => "red",
            "reds" | "red+tls" => "reds",
            "red+unix" | "unix" => "red+unix",
            "http" | "red+http" => "http",
            "https" | "red+https" => "https",
            _ => return None,
        };
        Url::parse(&format!("{scheme}://{rest}")).ok()
    };
    parse(source).or_else(|| {
        let encoded = source.strip_prefix("base64:").unwrap_or(source);
        [STANDARD, STANDARD_NO_PAD, URL_SAFE, URL_SAFE_NO_PAD]
            .into_iter()
            .find_map(|engine| {
                let decoded = engine.decode(encoded).ok()?;
                parse(std::str::from_utf8(&decoded).ok()?)
            })
    })
}

fn decode(source: &str) -> Result<String, String> {
    percent_decode_str(source)
        .decode_utf8()
        .map(|value| value.into_owned())
        .map_err(|_| "O link contém texto inválido.".into())
}

fn destination(route: &str) -> Result<Destination, String> {
    let route = route.trim_end_matches('/');
    let rail = match route {
        "" | "/query" | "/collections" => Some(0),
        "/connections" => Some(2),
        "/cluster" => Some(3),
        "/security" => Some(4),
        "/analytics" => Some(5),
        "/ask" => Some(6),
        "/settings" | "/config" => Some(7),
        _ => None,
    };
    if let Some(rail) = rail {
        return Ok(Destination::Rail(rail));
    }
    if let Some(collection) = route.strip_prefix("/c/") {
        let (name, page) = collection
            .split_once("/p/")
            .map_or((collection, None), |(name, page)| (name, Some(page)));
        if !name.is_empty() && !name.contains('/') {
            let renderer = match page {
                Some("table") => Some(Renderer::Table),
                Some("document") => Some(Renderer::Document),
                Some("kv") => Some(Renderer::KeyValue),
                Some("json") => Some(Renderer::Json),
                Some("hypertable") => Some(Renderer::Series),
                Some("queue") => Some(Renderer::Queue),
                Some("graph") => Some(Renderer::Graph),
                Some("svg") => Some(Renderer::GraphSvg),
                Some("vector") => Some(Renderer::Vector),
                Some("stats") => Some(Renderer::Stats),
                Some("diff") => Some(Renderer::Diff),
                _ => None,
            };
            return Ok(Destination::Collection(decode(name)?, renderer));
        }
    }
    Err("A rota do link ainda não existe no desktop.".into())
}

pub(super) struct Form {
    appearance: Appearance,
    owner: WeakEntity<SqlWorkspace>,
    input: Entity<InputState>,
    error: Option<String>,
}

impl Form {
    pub(super) fn open(
        appearance: Appearance,
        window: &mut Window,
        cx: &mut Context<SqlWorkspace>,
    ) {
        let owner = cx.entity().downgrade();
        let form = cx.new(|cx| Self {
            appearance: appearance.clone(),
            owner,
            input: cx.new(|cx| InputState::new(window, cx).masked(true)),
            error: None,
        });
        let focus = form.read(cx).input.read(cx).focus_handle(cx);
        appearance.open_dialog(window, cx, "Abrir link RedDB", move |_| form.clone());
        focus.focus(window, cx);
    }
}

impl Render for Form {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        div()
            .flex()
            .flex_col()
            .gap(a.spacing().gap())
            .child(a.field("connection-link", &self.input, "Link RedDB ou da PWA"))
            .children(self.error.iter().map(|error| {
                a.text(TextRole::Body)
                    .id("connection-link-error")
                    .test_support()
                    .text_color(a.palette().danger.gpui())
                    .child(error.clone())
            }))
            .child(
                a.button("open-connection-link", "Abrir", ButtonStyle::Primary, None)
                    .on_click(cx.listener(|view, _, window, cx| {
                        let link = Link::parse(view.input.read(cx).value().as_str());
                        let result = link.and_then(|link| {
                            view.owner
                                .update(cx, |workspace, cx| {
                                    workspace.activate_link(link, window, cx)
                                })
                                .map_err(|error| error.to_string())?
                        });
                        match result {
                            Ok(()) => window.close_dialog(cx),
                            Err(error) => {
                                view.error = Some(error);
                                cx.notify();
                            }
                        }
                    })),
            )
    }
}
