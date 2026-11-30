mod discovery;
mod entry;
mod form;
mod links;
mod store;
#[cfg(test)]
mod tests;
mod vault;

use crate::{SqlWorkspace, bar, query};
use form::ProfileForm;
use gpui_kit::component::{
    Disableable, WindowExt as _,
    input::{InputEvent, InputState},
};
use gpui_kit::prelude::FluentBuilder as _;
use gpui_kit::{
    AnyElement, AppContext, Context, Entity, Focusable, InteractiveElement, ParentElement, Role,
    SharedString, StatefulInteractiveElement, Styled, Subscription, TestSupportExt, Window, div,
    px,
};
use reddb_gpui::{
    Appearance, ButtonStyle, Density, TextRole,
    app::{ApplicationWorkspace, SidebarPanel, Toolbar, ToolbarItem},
    data::{DataColumn, DataTable, TableExplorer},
};
use std::collections::HashMap;
pub(crate) use store::ProfileStore;
use store::{Profile, ProfileDraft};
use url::Url;

fn matching_http_host(wire: &Url, http: &Url) -> bool {
    if wire.scheme() == "red+unix" {
        matches!(http.host_str(), Some("localhost" | "127.0.0.1" | "[::1]"))
    } else {
        wire.host_str() == http.host_str()
    }
}

#[derive(Clone, Copy)]
enum Action {
    New,
    Link,
    Capabilities,
    Edit,
    Test,
    Use,
    Remove,
}

struct LinkIntent {
    destination: links::Destination,
    credential: Option<vault::Credential>,
    draft: Option<ProfileDraft>,
}

pub(crate) const EXPLORER_ID: &str = "connections-explorer";

#[cfg(any(test, feature = "visual-check"))]
pub(crate) fn open_manager_from_ui(window: &mut Window, cx: &mut gpui_kit::App) {
    use gpui_kit::test::TestWindowExt as _;

    window.render_frame(cx);
    if window.try_find("new-connection").is_some() {
        return;
    }
    if window.try_find("open-connection-entry").is_some() {
        window.click("open-connection-entry", cx);
    }
    window.click("manage-connections", cx);
}

pub(crate) struct Connections {
    workspace: ApplicationWorkspace,
    actions: Toolbar,
    store: Result<ProfileStore, String>,
    profiles: Vec<Profile>,
    explorer: TableExplorer,
    _search_observer: Subscription,
    health: HashMap<u64, Result<(), String>>,
    session_tokens: HashMap<u64, String>,
    notice: Option<(String, bool)>,
    pending: Option<u64>,
    active: Option<u64>,
    entry_address: Entity<InputState>,
    _entry_events: Subscription,
    pub(super) managing: bool,
}

impl Connections {
    pub(crate) fn new(
        store: Result<ProfileStore, String>,
        window: &mut Window,
        cx: &mut Context<SqlWorkspace>,
    ) -> Self {
        let saved = store.as_ref().map(ProfileStore::list).unwrap_or_default();
        let grid = DataTable::new(
            "connections-grid",
            "Perfis de conexão",
            ["Nome", "Endereço RedWire", "Estado"]
                .map(DataColumn::new)
                .into(),
            vec![],
            cx,
        )
        .expect("connection columns");
        let explorer =
            TableExplorer::new(EXPLORER_ID, grid, vec![], "Buscar conexões…", window, cx)
                .expect("empty connections grid");
        let search_observer = cx.observe(explorer.search_state(), |view, search, cx| {
            view.connections
                .explorer
                .set_search(search.read(cx).value().as_str());
            cx.notify();
        });
        let entry_address =
            cx.new(|cx| InputState::new(window, cx).placeholder("red://localhost:5050"));
        let entry_events =
            cx.subscribe_in(
                &entry_address,
                window,
                |view, _, event, window, cx| match event {
                    InputEvent::Change => cx.notify(),
                    InputEvent::PressEnter { .. } => view.submit_connection_entry(window, cx),
                    _ => {}
                },
            );
        let mut state = Self {
            workspace: ApplicationWorkspace::new(
                "connections-workspace",
                "Conexões",
                "Conexões",
                cx,
            ),
            actions: Toolbar::new("connections-actions", "Ações das conexões"),
            store,
            profiles: saved,
            explorer,
            _search_observer: search_observer,
            health: HashMap::new(),
            session_tokens: HashMap::new(),
            notice: None,
            pending: None,
            active: None,
            entry_address,
            _entry_events: entry_events,
            managing: false,
        };
        state.refresh_rows();
        if let Some(profile) = state.profiles.first() {
            state.explorer.select_key(&profile.id.to_string());
        }
        state
    }

    pub(crate) fn active(&self) -> Option<&Profile> {
        let id = self.active?;
        self.profiles.iter().find(|profile| profile.id == id)
    }

    #[cfg(feature = "visual-check")]
    pub(crate) fn selected_probe_error(&self) -> Option<&str> {
        self.health
            .get(&self.selected()?.id)?
            .as_ref()
            .err()
            .map(String::as_str)
    }

    pub(crate) fn active_http(&self) -> Option<crate::api::ServerApi> {
        let profile = self.active()?;
        self.http_for(profile)
    }

    pub(crate) fn cluster_profiles(&self) -> Vec<crate::cluster::ProfileEndpoint> {
        let mut endpoints: Vec<_> = self
            .profiles
            .iter()
            .filter_map(|profile| {
                let api = self.http_for(profile)?;
                Some(crate::cluster::ProfileEndpoint {
                    id: profile.id,
                    name: profile.name.clone(),
                    address: profile.http_address.clone()?,
                    api: api.with_timeout(std::time::Duration::from_secs(3)),
                })
            })
            .collect();
        endpoints.sort_by_key(|profile| Some(profile.id) != self.active);
        endpoints
    }

    #[cfg(feature = "visual-check")]
    pub(crate) fn add_cluster_fixture(
        &mut self,
        name: &str,
        wire: &str,
        http: &str,
    ) -> Result<(), String> {
        let draft = ProfileDraft::validate(name, wire, "")?.with_http(http)?;
        let store = self.store.as_ref().map_err(Clone::clone)?;
        store.save(None, &draft)?;
        self.profiles = store.list();
        self.refresh_rows();
        Ok(())
    }

    fn http_for(&self, profile: &Profile) -> Option<crate::api::ServerApi> {
        let http = crate::api::endpoint(profile.http_address.as_deref()?).ok()?;
        let wire = query::endpoint(&profile.address).ok()?;
        let trusted =
            matching_http_host(&wire, &http) && crate::api::ServerApi::accepts_credentials(&http);
        let token = self
            .session_tokens
            .get(&profile.id)
            .filter(|_| trusted)
            .cloned();
        crate::api::ServerApi::new(http, token)
            .with_ca_file(profile.http_tls_ca.as_deref())
            .ok()
    }

    pub(crate) fn focus_search(&self, window: &mut Window, cx: &mut Context<SqlWorkspace>) {
        self.explorer
            .search_state()
            .read(cx)
            .focus_handle(cx)
            .focus(window, cx);
    }

    pub(super) fn selected(&self) -> Option<&Profile> {
        let id: u64 = self.explorer.active_record()?.key.as_str().parse().ok()?;
        self.profiles.iter().find(|profile| profile.id == id)
    }

    fn status(&self, id: u64) -> &'static str {
        if self.pending == Some(id) {
            "Verificando…"
        } else if self.active == Some(id) {
            "Em uso"
        } else {
            match self.health.get(&id) {
                Some(Ok(())) => "Verificada",
                Some(Err(_)) => "Falha",
                None => "Sem teste",
            }
        }
    }

    fn refresh_rows(&mut self) {
        let rows = self
            .profiles
            .iter()
            .map(|profile| {
                vec![
                    profile.name.clone().into(),
                    profile.address.clone().into(),
                    self.status(profile.id).into(),
                ]
            })
            .collect();
        let keys = self
            .profiles
            .iter()
            .map(|profile| SharedString::from(profile.id.to_string()))
            .collect();
        self.explorer
            .replace_rows(rows, keys)
            .expect("connection profile rows and unique IDs");
    }

    pub(crate) fn render(
        &mut self,
        a: &Appearance,
        window: &Window,
        cx: &mut Context<SqlWorkspace>,
    ) -> AnyElement {
        let tiny = a.region(Some(Density::Tiny));
        let p = a.palette();
        let inset = a.spacing().cell_inset();
        let layout_gap = a.spacing().layout_gap();
        let selected = self.selected();
        let can_select = selected.is_some() && self.pending.is_none();
        let can_edit = can_select && self.store.is_ok();
        let actions = [
            (
                "new-connection",
                "Nova conexão",
                ButtonStyle::Primary,
                Action::New,
                self.store.is_ok() && self.pending.is_none(),
            ),
            (
                "connection-open-link",
                "Abrir link",
                ButtonStyle::Outline,
                Action::Link,
                self.store.is_ok() && self.pending.is_none(),
            ),
            (
                "test-connection",
                "Testar",
                ButtonStyle::Outline,
                Action::Test,
                can_select,
            ),
            (
                "use-connection",
                if selected.is_some_and(|profile| self.active == Some(profile.id)) {
                    "Reconectar"
                } else {
                    "Usar no console"
                },
                ButtonStyle::Outline,
                Action::Use,
                can_select,
            ),
            (
                "edit-connection",
                "Editar",
                ButtonStyle::Outline,
                Action::Edit,
                can_edit,
            ),
            (
                "connection-capabilities",
                "Capacidades",
                ButtonStyle::Outline,
                Action::Capabilities,
                can_select,
            ),
            (
                "remove-connection",
                "Remover",
                ButtonStyle::Outline,
                Action::Remove,
                can_edit,
            ),
        ]
        .into_iter()
        .enumerate()
        .map(|(index, (id, label, style, action, enabled))| {
            ToolbarItem::new(
                index,
                tiny.button(id, label, style, None).on_click(cx.listener(
                    move |view, _, window, cx| view.connection_action(action, window, cx),
                )),
            )
            .disabled(!enabled)
        })
        .collect();
        let toolbar = div()
            .flex_none()
            .flex()
            .flex_col()
            .bg(p.sunken.gpui())
            .child(
                bar(a, 36., 12., true)
                    .child(a.text(TextRole::Heading).child("Gerenciar conexões"))
                    .child(
                        tiny.button("back-to-connect", "Voltar", ButtonStyle::Outline, None)
                            .disabled(self.pending.is_some())
                            .on_click(cx.listener(|view, _, window, cx| {
                                view.open_connection_entry(window, cx);
                            })),
                    ),
            )
            .child(
                div()
                    .px(inset)
                    .py(tiny.spacing().gap())
                    .child(self.actions.render(a, actions, cx)),
            );

        let mut recent: Vec<_> = self
            .profiles
            .iter()
            .filter_map(|profile| profile.last_used_ms.map(|time| (time, profile)))
            .collect();
        recent.sort_by_key(|(time, _)| std::cmp::Reverse(*time));
        let details = div()
            .p(inset)
            .flex()
            .flex_col()
            .gap(layout_gap)
            .child(
                a.text(TextRole::Caption)
                    .text_color(p.muted.gpui())
                    .child("Conexão em uso"),
            )
            .child(
                a.text(TextRole::Heading).child(
                    self.active()
                        .map_or("Nenhuma conexão", |profile| profile.name.as_str())
                        .to_owned(),
                ),
            )
            .child(div().border_t_1().border_color(p.border.gpui()))
            .child(
                a.text(TextRole::Caption)
                    .text_color(p.muted.gpui())
                    .child("Perfil selecionado"),
            )
            .child(match selected {
                Some(profile) => div()
                    .flex()
                    .flex_col()
                    .gap(tiny.spacing().gap())
                    .child(a.text(TextRole::Body).child(profile.name.clone()))
                    .child(
                        a.text(TextRole::Caption)
                            .text_color(p.muted.gpui())
                            .child(profile.address.clone()),
                    )
                    .child(a.text(TextRole::Caption).child(self.status(profile.id)))
                    .when_some(
                        self.health
                            .get(&profile.id)
                            .and_then(|result| result.as_ref().err()),
                        |details, error| {
                            details.child(
                                a.text(TextRole::Caption)
                                    .text_color(p.danger.gpui())
                                    .child(error.clone()),
                            )
                        },
                    ),
                None => div().child(
                    a.text(TextRole::Caption)
                        .child(if self.profiles.is_empty() {
                            "Adicione um servidor RedDB para começar."
                        } else {
                            "Selecione uma conexão na lista."
                        }),
                ),
            })
            .children((!recent.is_empty()).then(|| {
                div()
                    .id("connection-history")
                    .test_support()
                    .flex()
                    .flex_col()
                    .gap(tiny.spacing().gap())
                    .child(a.text(TextRole::Caption).child("Conexões recentes"))
                    .children(recent.into_iter().take(8).map(|(time, profile)| {
                        let id = profile.id;
                        let timestamp = chrono::DateTime::from_timestamp_millis(time)
                            .map_or_else(String::new, |time| {
                                time.format("%d/%m %H:%M UTC").to_string()
                            });
                        div()
                            .flex()
                            .flex_col()
                            .child(
                                tiny.button(
                                    ("connection-recent", id as usize),
                                    profile.name.clone(),
                                    ButtonStyle::Outline,
                                    None,
                                )
                                .disabled(self.pending.is_some())
                                .on_click(cx.listener(
                                    move |view, _, window, cx| {
                                        let search =
                                            view.connections.explorer.search_state().clone();
                                        search.update(cx, |input, cx| {
                                            input.set_value("", window, cx)
                                        });
                                        view.connections.explorer.set_search("");
                                        view.connections.explorer.select_key(&id.to_string());
                                        cx.notify();
                                    },
                                )),
                            )
                            .child(a.text(TextRole::Caption).child(timestamp))
                    }))
            }));
        let sidebar = SidebarPanel::new("connection-details", "Detalhes da conexão", details)
            .header(bar(a, 36., 12., true).child(a.text(TextRole::Caption).child("Detalhes")))
            .render(a);

        let owner = cx.entity().downgrade();
        let table_appearance = a.region(Some(Density::Comfortable));
        let event_appearance = table_appearance.clone();
        let grid = self.explorer.grid().render(
            &table_appearance,
            "Nenhuma conexão encontrada.",
            window,
            move |event, _, cx| {
                let _ = owner.update(cx, |view, cx| {
                    view.connections
                        .explorer
                        .handle_event(event, &event_appearance);
                    cx.notify();
                });
            },
        );
        let notice = self
            .store
            .as_ref()
            .err()
            .map(|error| {
                (
                    format!("Não foi possível carregar os perfis. {error}"),
                    false,
                )
            })
            .or_else(|| self.notice.clone());
        let content =
            div()
                .size_full()
                .min_h_0()
                .flex()
                .flex_col()
                .child(
                    div()
                        .px(inset)
                        .py(tiny.spacing().gap())
                        .flex()
                        .items_center()
                        .gap(layout_gap)
                        .child(div().flex_1().min_w_0().child(tiny.field(
                            TableExplorer::search_id(EXPLORER_ID),
                            self.explorer.search_state(),
                            "Buscar conexões",
                        )))
                        .child(a.text(TextRole::Caption).text_color(p.muted.gpui()).child(
                            format!(
                                "{} de {}",
                                self.explorer.grid().visible_rows().len(),
                                self.profiles.len()
                            ),
                        )),
                )
                .when_some(notice, |content, (message, success)| {
                    content.child(
                        a.text(TextRole::Caption)
                            .id("connections-notice")
                            .test_support()
                            .role(if success { Role::Status } else { Role::Alert })
                            .aria_label(message.clone())
                            .px(inset)
                            .py(tiny.spacing().gap())
                            .text_color(if success {
                                p.success.gpui()
                            } else {
                                p.danger.gpui()
                            })
                            .child(message),
                    )
                })
                .child(
                    div()
                        .flex_1()
                        .min_h_0()
                        .flex()
                        .flex_col()
                        .p(inset)
                        .child(grid),
                );

        self.workspace
            .frame(a)
            .navigation("Detalhes da conexão", px(260.), sidebar)
            .toolbar(toolbar)
            .content(content)
    }
}

impl SqlWorkspace {
    #[cfg(any(test, feature = "visual-check"))]
    pub(super) fn load_reference(
        &mut self,
        address: &str,
        http: Option<&str>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) -> Result<(), String> {
        use crate::document::SqlDocument;

        self.save_profile(
            None,
            ProfileDraft::validate("RedDB de teste", address, "")?
                .with_http(http.unwrap_or_default())?,
            cx,
        )?;
        let id = self
            .connections
            .selected()
            .ok_or("Perfil de teste ausente.")?
            .id;
        let database = query::worker().block_on(query::open_database(address, None, true, None))?;
        self.switch_database(Some((id, database)), cx);
        self.connections.notice = None;
        self.connections.refresh_rows();
        let db = self.db.as_ref().expect("connected to the reference server");
        let queries = [
            (
                "database_instances.sql",
                include_str!("../reference.sql").trim_end(),
            ),
            (
                "status.sql",
                "SELECT status, connections AS instancias,\n       json_object('instancias', connections, 'status', status) AS detalhe\nFROM database_instances\nWHERE name IN ('orders-primary', 'sandbox')\nORDER BY status;",
            ),
        ];
        self.documents = queries
            .into_iter()
            .enumerate()
            .map(|(id, (name, sql))| {
                let result = query::worker().block_on(db.run(sql))?;
                let mut document = SqlDocument::new(id, name, sql, window, cx);
                document.set_result(Ok(result), window, cx);
                Ok(document)
            })
            .collect::<Result<Vec<_>, String>>()?;
        self.next_document = self.documents.len();
        self.show_connections = false;
        Ok(())
    }

    fn connection_action(&mut self, action: Action, window: &mut Window, cx: &mut Context<Self>) {
        if self.connections.pending.is_some() {
            return;
        }
        let selected = self.connections.selected().cloned();
        match action {
            Action::New => ProfileForm::open(None, self.appearance.clone(), window, cx),
            Action::Link => links::Form::open(self.appearance.clone(), window, cx),
            Action::Capabilities => {
                if let Some(profile) = selected {
                    let api = self.connections.http_for(&profile);
                    let db = self
                        .db
                        .clone()
                        .filter(|_| self.connections.active == Some(profile.id));
                    discovery::View::open(self, profile.name, api, db, window, cx);
                }
            }
            Action::Edit => {
                if let Some(profile) = selected {
                    ProfileForm::open(Some(profile), self.appearance.clone(), window, cx);
                }
            }
            Action::Test | Action::Use => {
                if let Some(profile) = selected {
                    let activate = matches!(action, Action::Use);
                    self.probe_profile(profile, activate, window, cx);
                }
            }
            Action::Remove => {
                if let Some(profile) = selected {
                    self.confirm_remove_profile(profile, window, cx);
                }
            }
        }
    }

    fn probe_profile(
        &mut self,
        profile: Profile,
        activate: bool,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        self.probe_with_intent(profile, activate, None, window, cx);
    }

    pub(crate) fn open_link(&mut self, value: &str, window: &mut Window, cx: &mut Context<Self>) {
        if let Err(error) =
            links::Link::parse(value).and_then(|link| self.activate_link(link, window, cx))
        {
            self.connections.notice = Some((error, false));
            cx.notify();
        }
    }

    pub(crate) fn reopen_workspace(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        let Some(navigation) = &self.restored_navigation else {
            return;
        };
        if let Some(profile) = self
            .connections
            .profiles
            .iter()
            .find(|profile| profile.id == navigation.profile)
            .cloned()
        {
            self.connections
                .explorer
                .select_key(&profile.id.to_string());
            self.probe_profile(profile, true, window, cx);
        } else {
            self.restored_navigation = None;
        }
    }

    fn activate_link(
        &mut self,
        link: links::Link,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) -> Result<(), String> {
        if self.connections.pending.is_some() {
            return Err("Aguarde a conexão em andamento.".into());
        }
        let wire = link.wire.as_str();
        let http = link.http.as_ref().map(Url::as_str).unwrap_or_default();
        let profile = self
            .connections
            .profiles
            .iter()
            .find(|profile| {
                let same_http = profile
                    .http_address
                    .as_deref()
                    .and_then(|address| crate::api::endpoint(address).ok())
                    .as_ref()
                    == link.http.as_ref();
                let same_wire = query::endpoint(&profile.address).ok().as_ref() == Some(&link.wire);
                if !link.http_explicit && link.wire_explicit {
                    same_wire
                } else {
                    same_http && (!link.wire_explicit || same_wire)
                }
            })
            .cloned();
        let (profile, draft) = match profile {
            Some(profile) => (profile, None),
            None => {
                self.connections.store.as_ref().map_err(Clone::clone)?;
                let host = link.wire.host_str().unwrap_or("RedDB");
                let name: String = host.chars().take(80).collect();
                let draft = ProfileDraft::validate(&name, wire, "")?.with_http(http)?;
                (Profile::from_draft(0, &draft), Some(draft))
            }
        };
        self.probe_with_intent(
            profile,
            true,
            Some(LinkIntent {
                destination: link.destination,
                credential: link.credential,
                draft,
            }),
            window,
            cx,
        );
        Ok(())
    }

    fn probe_with_intent(
        &mut self,
        profile: Profile,
        activate: bool,
        intent: Option<LinkIntent>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        self.connections.pending = Some(profile.id);
        self.connections.notice = None;
        self.connections.refresh_rows();
        cx.notify();
        let token = self.connections.session_tokens.get(&profile.id).cloned();
        let attempt = profile.clone();
        let (destination, credentials, draft) = intent.map_or((None, None, None), |intent| {
            (Some(intent.destination), intent.credential, intent.draft)
        });
        let task = query::worker().spawn(async move {
            let stored = match credentials {
                Some(credential) => Some(credential),
                None => attempt.credential()?,
            };
            let token = match stored {
                Some(vault::Credential::Token(token)) => Some(token),
                Some(vault::Credential::Login { username, password }) => {
                    let wire = query::endpoint(&attempt.address)?;
                    query::validate_token(&wire, "session")?;
                    let http =
                        crate::api::endpoint(attempt.http_address.as_deref().unwrap_or_default())?;
                    if !matching_http_host(&wire, &http) {
                        return Err("Os endereços do cofre precisam usar o mesmo host.".to_owned());
                    }
                    let api = crate::api::ServerApi::new(http, None)
                        .with_ca_file(attempt.http_tls_ca.as_deref())?;
                    Some(
                        query::worker()
                            .spawn_blocking(move || api.login(&username, &password))
                            .await
                            .map_err(|_| "A sessão foi interrompida.".to_owned())??,
                    )
                }
                None => token,
            };
            let database = query::open_database(
                &attempt.address,
                token.clone(),
                activate,
                attempt.tls_ca.as_deref(),
            )
            .await?;
            Ok::<_, String>((database, token))
        });
        cx.spawn_in(window, async move |owner, cx| {
            let result = task
                .await
                .map_err(|error| error.to_string())
                .and_then(|result| result);
            let _ = cx.update(|window, cx| {
                owner.update(cx, |view, cx| {
                    view.connections.pending = None;
                    match result {
                        Ok((database, token)) => {
                            let profile = if let Some(draft) = draft {
                                match view.save_profile(None, draft, cx).and_then(|_| {
                                    view.connections.selected().cloned().ok_or_else(|| {
                                        "A conexão importada não pôde ser selecionada.".to_owned()
                                    })
                                }) {
                                    Ok(profile) => profile,
                                    Err(error) => {
                                        view.connections.notice = Some((error, false));
                                        cx.notify();
                                        return;
                                    }
                                }
                            } else {
                                profile
                            };
                            if let Some(token) = token {
                                view.connections.session_tokens.insert(profile.id, token);
                            }
                            view.connections.health.insert(profile.id, Ok(()));
                            let mut history_error = None;
                            if activate {
                                view.connections
                                    .entry_address
                                    .update(cx, |input, cx| input.set_value("", window, cx));
                                if let Ok(store) = &view.connections.store {
                                    let time = std::time::SystemTime::now()
                                        .duration_since(std::time::UNIX_EPOCH)
                                        .map_or(0, |value| value.as_millis() as i64);
                                    match store.record_use(profile.id, time) {
                                        Ok(()) => view.connections.profiles = store.list(),
                                        Err(error) => history_error = Some(error),
                                    }
                                }
                                if view.connections.active == Some(profile.id)
                                    && view.restored_navigation.is_none()
                                    && destination.is_none()
                                {
                                    view.restored_navigation =
                                        Some(view.collection_navigation(profile.id));
                                }
                                view.switch_database(Some((profile.id, database)), cx);
                                view.open_query_screen(window, cx);
                                if destination.is_none() {
                                    view.restore_collection_tabs(profile.id, window, cx);
                                } else {
                                    view.restored_navigation = None;
                                }
                                view.schedule_persistence(cx);
                            }
                            view.connections.notice = Some(match history_error {
                                Some(error) => (
                                    format!(
                                        "{} conectada. O histórico não foi salvo. {error}",
                                        profile.name
                                    ),
                                    false,
                                ),
                                None if activate => (format!("{} conectada.", profile.name), true),
                                None => (format!("{} verificada.", profile.name), true),
                            });
                            match destination {
                                Some(links::Destination::Rail(rail)) => {
                                    view.navigate(rail, window, cx)
                                }
                                Some(links::Destination::Collection(name, renderer)) => {
                                    if !view.open_named_collection(&name, renderer, window, cx) {
                                        view.connections.notice = Some((
                                            format!(
                                                "Coleção {name} ausente do catálogo acessível."
                                            ),
                                            false,
                                        ));
                                        view.navigate(2, window, cx);
                                    }
                                }
                                None => {}
                            }
                        }
                        Err(error) => {
                            if draft.is_none() {
                                view.connections
                                    .health
                                    .insert(profile.id, Err(error.clone()));
                            }
                            view.connections.notice =
                                Some((format!("{} · {error}", profile.name), false));
                        }
                    }
                    view.connections.refresh_rows();
                    cx.notify();
                })
            });
        })
        .detach();
    }

    fn save_profile(
        &mut self,
        id: Option<u64>,
        draft: ProfileDraft,
        cx: &mut Context<Self>,
    ) -> Result<(), String> {
        let previous = id.and_then(|id| {
            self.connections
                .profiles
                .iter()
                .find(|profile| profile.id == id)
        });
        let address_changed = previous.is_some_and(|profile| {
            profile.address != draft.address || profile.http_address != draft.http_address
        });
        let trust_changed = previous.is_some_and(|profile| {
            profile.tls_ca != draft.tls_ca || profile.http_tls_ca != draft.http_tls_ca
        });
        let credentials_changed = draft.token.as_ref().is_some_and(|token| {
            id.and_then(|id| self.connections.session_tokens.get(&id)) != Some(token)
        });
        let saved = self
            .connections
            .store
            .as_ref()
            .map_err(Clone::clone)?
            .save(id, &draft)?;
        let saved_id = saved.id;
        self.connections.profiles = self
            .connections
            .store
            .as_ref()
            .expect("profile store")
            .list();
        if address_changed {
            self.connections.session_tokens.remove(&saved_id);
        }
        if let Some(token) = draft.token {
            self.connections.session_tokens.insert(saved_id, token);
        }
        if address_changed || trust_changed || credentials_changed {
            self.connections.health.remove(&saved_id);
            if self.connections.active == Some(saved_id) {
                self.switch_database(None, cx);
            }
        }
        self.connections.notice = Some(("Conexão salva.".into(), true));
        self.connections.refresh_rows();
        self.connections.explorer.select_key(&saved_id.to_string());
        cx.notify();
        Ok(())
    }

    fn confirm_remove_profile(
        &self,
        profile: Profile,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        let owner = cx.entity().downgrade();
        self.appearance
            .open_dialog(window, cx, "Remover conexão?", move |a| {
                let owner = owner.clone();
                let id = profile.id;
                div()
                    .flex()
                    .flex_col()
                    .gap(a.spacing().layout_gap())
                    .child(format!(
                        "Remover o perfil \"{}\" deste console?",
                        profile.name
                    ))
                    .child(
                        div()
                            .flex()
                            .justify_end()
                            .gap(a.spacing().gap())
                            .child(
                                a.button(
                                    "cancel-remove-connection",
                                    "Cancelar",
                                    ButtonStyle::Outline,
                                    None,
                                )
                                .on_click(|_, window, cx| window.close_dialog(cx)),
                            )
                            .child(
                                a.button(
                                    "confirm-remove-connection",
                                    "Remover perfil",
                                    ButtonStyle::Primary,
                                    None,
                                )
                                .on_click(move |_, window, cx| {
                                    let _ =
                                        owner.update(cx, |view, cx| view.remove_profile(id, cx));
                                    window.close_dialog(cx);
                                }),
                            ),
                    )
            });
    }

    fn remove_profile(&mut self, id: u64, cx: &mut Context<Self>) {
        let result = (|| {
            self.connections
                .store
                .as_ref()
                .map_err(Clone::clone)?
                .remove(id)?;
            if self.connections.active == Some(id) {
                self.switch_database(None, cx);
            }
            self.connections.profiles.retain(|profile| profile.id != id);
            self.connections.health.remove(&id);
            self.connections.session_tokens.remove(&id);
            if self
                .restored_navigation
                .as_ref()
                .is_some_and(|navigation| navigation.profile == id)
            {
                self.restored_navigation = None;
            }
            self.schedule_persistence(cx);
            Ok::<(), String>(())
        })();
        self.connections.notice = Some(match result {
            Ok(()) => ("Perfil removido.".into(), true),
            Err(error) => (error, false),
        });
        self.connections.refresh_rows();
        cx.notify();
    }

    pub(super) fn set_active_profile(&mut self, id: Option<u64>) {
        self.connections.active = id;
    }
}
