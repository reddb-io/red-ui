#![cfg_attr(windows, windows_subsystem = "windows")]

mod agent_mode;
mod analytics;
mod api;
mod ask;
#[cfg(feature = "visual-check")]
mod auth_check;
mod catalog;
mod changes;
mod charts;
mod cluster;
mod commands;
mod connections;
mod document;
mod edits;
mod persistence;
mod query;
mod renderers;
mod requests;
mod security;
mod settings;
mod specialized;
mod stream;

#[cfg(test)]
mod ui_test;

use connections::{Connections, ProfileStore};
use document::SqlDocument;
use gpui_kit::component::{Disableable as _, WindowExt as _, input::InputState};
use gpui_kit::prelude::FluentBuilder as _;
use gpui_kit::*;
use query::DEFAULT_SQL;
use reddb_gpui::app::{
    ApplicationWorkspace, SidebarPanel, SidebarRail, SidebarRailItem, SplitView, Toolbar,
    ToolbarItem, WorkspaceDocuments, WorkspaceTab, WorkspaceTabEvent,
};
use reddb_gpui::base::{Combobox, SelectOption};
use reddb_gpui::data::{JsonTree, TreeNode, TreeView};
use reddb_gpui::{Appearance, ButtonStyle, Density, IconName, Scheme, TextRole};
use serde::Deserialize;

actions!(sql_workspace, [ExecuteQuery, OpenCommands]);

enum Administration {
    Security(Entity<security::View>),
    Analytics(Entity<analytics::View>),
    Ask(Entity<ask::View>),
    Settings(Entity<settings::View>),
}

impl Administration {
    fn destination(&self) -> usize {
        match self {
            Self::Security(_) => 4,
            Self::Analytics(_) => 5,
            Self::Ask(_) => 6,
            Self::Settings(_) => 7,
        }
    }

    fn title(&self) -> &'static str {
        match self {
            Self::Security(_) => "Segurança",
            Self::Analytics(_) => "Analytics",
            Self::Ask(_) => "Ask",
            Self::Settings(_) => "Configurações",
        }
    }

    fn content(&self) -> AnyElement {
        match self {
            Self::Security(view) => view.clone().into_any_element(),
            Self::Analytics(view) => view.clone().into_any_element(),
            Self::Ask(view) => view.clone().into_any_element(),
            Self::Settings(view) => view.clone().into_any_element(),
        }
    }
}

#[derive(Deserialize)]
struct Layout {
    capture_width: f32,
    capture_height: f32,
    nav: f32,
    status: f32,
    rail: f32,
    schema: f32,
    section: f32,
    tabs: f32,
    toolbar: f32,
    editor: f32,
    editor_inset: f32,
    results: f32,
    filters: f32,
    fields: f32,
    footer: f32,
    inset: f32,
    table_inset: f32,
}

impl Layout {
    fn load() -> Self {
        serde_json::from_str(include_str!("../assets/workspace-layout.json"))
            .expect("workspace layout")
    }
}

struct SqlWorkspace {
    appearance: Appearance,
    agent_mode: agent_mode::Mode,
    table_density: Option<Density>,
    documents: Vec<SqlDocument>,
    edits: Entity<edits::Queue>,
    edits_observer: Subscription,
    active: Option<usize>,
    next_document: usize,
    connections: Connections,
    show_connections: bool,
    cluster: Option<cluster::Page>,
    administration: Option<Administration>,
    cluster_request: u64,
    cluster_live: bool,
    cluster_node: Option<String>,
    cluster_profile: Option<u64>,
    cluster_profile_picker: Combobox,
    _cluster_profile_selection: Subscription,
    cluster_viewport: cluster::Viewport,
    workspace: ApplicationWorkspace,
    new_query_focus: FocusHandle,
    rail: SidebarRail,
    editor_actions: Toolbar,
    result_actions: Toolbar,
    schema_search: Entity<InputState>,
    schema_tree: Entity<TreeView>,
    _schema_observer: Subscription,
    schema_tree_observer: Subscription,
    schema_extent: Pixels,
    editor_extent: Option<Pixels>,
    editor_divider: FocusHandle,
    show_filters: bool,
    show_columns: bool,
    db: Option<query::Database>,
    database_revision: usize,
    schema: Vec<query::SchemaTable>,
    schema_error: Option<String>,
    show_system: bool,
    system_request: u64,
    system_loading: bool,
    system_error: Option<String>,
    layout: Layout,
    draft_store: Option<persistence::Store>,
    restored_navigation: Option<persistence::Navigation>,
    persistence_generation: u64,
    persistence_error: Option<String>,
}

impl SqlWorkspace {
    fn new(
        window: &mut Window,
        cx: &mut Context<Self>,
        appearance: Appearance,
        profile_store: Result<ProfileStore, String>,
    ) -> Self {
        let layout = Layout::load();
        let store = profile_store
            .as_ref()
            .ok()
            .and_then(ProfileStore::workspace_path)
            .map(persistence::Store::open)
            .transpose();
        let (draft_store, persistence_error) = match store {
            Ok(store) => (store, None),
            Err(error) => (None, Some(error)),
        };
        let saved = draft_store.as_ref().and_then(persistence::Store::saved);
        if let Some(scheme) = saved.and_then(persistence::WorkspaceState::scheme) {
            appearance.set_scheme(scheme, cx);
        }
        let table_density = saved.and_then(persistence::WorkspaceState::density);
        let schema_extent = saved.map_or(px(layout.schema - 1.), |state| px(state.schema_width));
        let editor_extent = saved.and_then(|state| state.editor_height).map(px);
        let schema_search =
            cx.new(|cx| InputState::new(window, cx).placeholder("Buscar coleções…"));
        let schema = Vec::new();
        let schema_tree = create_schema_tree(&appearance, &schema, cx);
        let schema_tree_observer = cx.observe(&schema_tree, |_, _, cx| cx.notify());
        let schema_observer = cx.observe(&schema_search, |workspace, state, cx| {
            let text = state.read(cx).value();
            workspace
                .schema_tree
                .update(cx, |tree, cx| tree.set_filter(text.as_str(), cx));
        });
        let documents = if let Some(state) = saved {
            state
                .drafts
                .iter()
                .map(|draft| SqlDocument::restore(draft, window, cx))
                .collect::<Vec<_>>()
        } else {
            vec![SqlDocument::new(0, "colecoes.sql", DEFAULT_SQL, window, cx)]
        };
        let active = saved
            .and_then(|state| state.active)
            .filter(|id| documents.iter().any(|doc| doc.id == *id))
            .or_else(|| documents.first().map(|doc| doc.id));
        let next_document = documents
            .iter()
            .map(|doc| doc.id)
            .max()
            .map_or(0, |id| id + 1);
        let restored_navigation = saved.and_then(|state| state.navigation.clone());
        let edits = cx.new(|_| edits::Queue::default());
        let edits_observer = cx.observe(&edits, |view, _, cx| view.refresh_edit_previews(cx));
        let cluster_profile_picker = Combobox::new(&appearance, [], window, cx);
        let cluster_profile_selection =
            cluster_profile_picker
                .selection()
                .on_change(window, cx, |view, value, window, cx| {
                    if let Some(id) = value.and_then(|value| value.parse::<u64>().ok()) {
                        view.select_cluster_profile(id, window, cx);
                    }
                });
        Self {
            appearance,
            agent_mode: agent_mode::Mode::default(),
            table_density,
            documents,
            edits,
            edits_observer,
            active,
            next_document,
            connections: Connections::new(profile_store, window, cx),
            show_connections: true,
            cluster: None,
            administration: None,
            cluster_request: 0,
            cluster_live: false,
            cluster_node: None,
            cluster_profile: None,
            cluster_profile_picker,
            _cluster_profile_selection: cluster_profile_selection,
            cluster_viewport: cluster::Viewport::default(),
            workspace: ApplicationWorkspace::new(
                "application-workspace",
                "Console SQL",
                "Consultas abertas",
                cx,
            ),
            new_query_focus: cx.focus_handle().tab_index(0).tab_stop(true),
            rail: SidebarRail::new("workspace-rail", "Workspace", px(layout.rail)),
            editor_actions: Toolbar::new("editor-actions", "Ações da consulta"),
            result_actions: Toolbar::new("result-actions", "Ações dos resultados"),
            schema_search,
            schema_tree,
            _schema_observer: schema_observer,
            schema_tree_observer,
            schema_extent,
            editor_extent,
            editor_divider: cx.focus_handle(),
            show_filters: true,
            show_columns: false,
            db: None,
            database_revision: 0,
            schema,
            show_system: false,
            system_request: 0,
            system_loading: false,
            system_error: None,
            schema_error: None,
            layout,
            draft_store,
            restored_navigation,
            persistence_generation: 0,
            persistence_error,
        }
    }

    fn schedule_persistence(&mut self, cx: &mut Context<Self>) {
        if self.draft_store.is_none() {
            return;
        }
        self.persistence_generation += 1;
        let generation = self.persistence_generation;
        cx.spawn(async move |owner, cx| {
            cx.background_executor()
                .timer(std::time::Duration::from_millis(150))
                .await;
            let _ = owner.update(cx, |view, cx| {
                if view.persistence_generation == generation {
                    view.persist_workspace(cx);
                }
            });
        })
        .detach();
    }

    fn persist_workspace(&mut self, cx: &mut Context<Self>) {
        if self.draft_store.is_none() {
            return;
        }
        let drafts: Vec<_> = self
            .documents
            .iter()
            .filter_map(|document| document.draft(cx))
            .collect();
        let active = self
            .active
            .filter(|active| drafts.iter().any(|doc| doc.id == *active));
        let mut state = persistence::WorkspaceState::new(
            drafts,
            active,
            self.appearance.scheme(),
            self.table_density,
            self.schema_extent.as_f32(),
            self.editor_extent.map(|height| height.as_f32()),
        );
        state.navigation = self
            .connections
            .active()
            .map(|profile| self.collection_navigation(profile.id))
            .or_else(|| self.restored_navigation.clone());
        let error = self
            .draft_store
            .as_mut()
            .expect("workspace store")
            .save(state)
            .err();
        if error != self.persistence_error {
            self.persistence_error = error;
            cx.notify();
        }
    }

    fn collection_navigation(&self, profile: u64) -> persistence::Navigation {
        persistence::Navigation {
            profile,
            page: if self.cluster.is_some() {
                Some(persistence::Page::Cluster)
            } else {
                self.administration
                    .as_ref()
                    .and_then(|page| persistence::Page::for_destination(page.destination()))
            },
            tabs: self
                .documents
                .iter()
                .filter_map(|doc| {
                    doc.collection
                        .as_ref()
                        .map(|name| persistence::CollectionTab {
                            name: name.clone(),
                            renderer: doc.renderer,
                        })
                })
                .collect(),
            active: self
                .active_document()
                .and_then(|doc| doc.collection.clone()),
        }
    }

    fn open_query_screen(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        self.show_connections = false;
        self.connections.managing = false;
        self.cluster = None;
        self.administration = None;
        if let Some(doc) = self.active_document() {
            doc.editor.read(cx).focus_handle(cx).focus(window, cx);
        } else {
            self.new_query_focus.focus(window, cx);
        }
        cx.notify();
    }

    fn select_cluster_profile(&mut self, id: u64, window: &mut Window, cx: &mut Context<Self>) {
        self.cluster_profile = Some(id);
        self.cluster_node = None;
        self.sync_cluster_profile_picker(window, cx);
        cx.notify();
    }

    fn sync_cluster_profile_picker(&self, window: &mut Window, cx: &mut Context<Self>) {
        let selection = self.cluster_profile_picker.selection();
        let value = self.cluster_profile.map(|id| id.to_string());
        if selection.value(cx).map(SharedString::as_str) != value.as_deref() {
            selection.set_value(value.as_deref(), window, cx);
        }
    }

    fn apply_cluster_fleet(
        &mut self,
        fleet: cluster::Fleet,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        let choices_unchanged = match &self.cluster {
            Some(cluster::Page::Ready(previous)) => {
                previous.profile_choices().eq(fleet.profile_choices())
            }
            _ => false,
        };
        if !choices_unchanged {
            self.cluster_profile_picker.selection().set_options(
                fleet.profile_choices().map(|(id, name, status)| {
                    SelectOption::new(id.to_string(), format!("{name} · {status}"))
                }),
                window,
                cx,
            );
        }
        let selected = fleet.selection(self.cluster_profile);
        if selected != self.cluster_profile {
            self.cluster_node = None;
        }
        self.cluster_profile = selected;
        self.sync_cluster_profile_picker(window, cx);
        self.cluster = Some(cluster::Page::Ready(fleet));
        cx.notify();
    }

    fn open_cluster(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        self.show_connections = false;
        self.administration = None;
        let endpoints = self.connections.cluster_profiles();
        if self.cluster.is_none() {
            self.cluster_node = None;
            self.cluster_profile = self.connections.active().and_then(|active| {
                endpoints
                    .iter()
                    .any(|endpoint| endpoint.id == active.id)
                    .then_some(active.id)
            });
            self.cluster_viewport = cluster::Viewport::default();
        }
        self.cluster_request += 1;
        let request = self.cluster_request;
        if endpoints.is_empty() {
            self.cluster = Some(cluster::Page::MissingEndpoint);
            cx.notify();
            return;
        }
        if !matches!(self.cluster, Some(cluster::Page::Ready(_))) {
            self.cluster = Some(cluster::Page::Loading);
        }
        let task = query::worker().spawn(cluster::load(endpoints));
        cx.spawn_in(window, async move |owner, cx| {
            let Ok(result) = task.await else { return };
            let live = cx
                .update(|window, cx| {
                    owner
                        .update(cx, |view, cx| {
                            if view.cluster_request != request || view.cluster.is_none() {
                                return false;
                            }
                            view.apply_cluster_fleet(result, window, cx);
                            view.cluster_live
                        })
                        .unwrap_or(false)
                })
                .unwrap_or(false);
            if live {
                cx.background_executor()
                    .timer(std::time::Duration::from_secs(3))
                    .await;
                let _ = cx.update(|window, cx| {
                    let _ = owner.update(cx, |view, cx| {
                        if view.cluster_live
                            && view.cluster_request == request
                            && view.cluster.is_some()
                        {
                            view.open_cluster(window, cx);
                        }
                    });
                });
            }
        })
        .detach();
        cx.notify();
    }

    fn open_administration(
        &mut self,
        destination: usize,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        if self
            .administration
            .as_ref()
            .is_some_and(|view| view.destination() == destination)
        {
            return;
        }
        self.show_connections = false;
        self.cluster = None;
        let appearance = self.appearance.clone();
        let api = self.connections.active_http();
        self.administration = Some(match destination {
            4 => Administration::Security(cx.new(|cx| {
                let mut view = security::View::new(appearance, api);
                view.refresh(window, cx);
                view
            })),
            5 => Administration::Analytics(cx.new(|cx| {
                let mut view = analytics::View::new(appearance, api);
                view.refresh(window, cx);
                view
            })),
            6 => Administration::Ask(cx.new(|cx| ask::View::new(appearance, api, window, cx))),
            7 => Administration::Settings(cx.new(|cx| {
                let mut view = settings::View::new(appearance, api, window, cx);
                view.refresh(window, cx);
                view
            })),
            _ => return,
        });
        cx.notify();
    }

    fn switch_database(
        &mut self,
        connection: Option<(u64, query::OpenedDatabase)>,
        cx: &mut Context<Self>,
    ) {
        self.set_active_profile(connection.as_ref().map(|(id, _)| *id));
        self.edits = cx.new(|_| edits::Queue::default());
        self.edits_observer = cx.observe(&self.edits, |view, _, cx| view.refresh_edit_previews(cx));
        let (db, schema) = connection.map_or((None, Ok(Vec::new())), |(_, database)| {
            (Some(database.db), database.schema)
        });
        self.db = db;
        self.cluster = None;
        self.administration = None;
        (self.schema, self.schema_error) = match schema {
            Ok(schema) => (schema, None),
            Err(error) => (Vec::new(), Some(error)),
        };
        self.database_revision += 1;
        self.show_system = false;
        self.system_loading = false;
        self.system_error = None;
        self.rebuild_schema(cx);
        for document in &mut self.documents {
            document.clear_result();
        }
        self.documents
            .retain(|document| document.collection.is_none());
        if self.active_document().is_none() {
            self.active = self.documents.first().map(|document| document.id);
        }
        cx.notify();
    }

    fn rebuild_schema(&mut self, cx: &mut Context<Self>) {
        self.schema_tree = create_schema_tree(&self.appearance, &self.schema, cx);
        self.schema_tree_observer = cx.observe(&self.schema_tree, |_, _, cx| cx.notify());
        let search = self.schema_search.read(cx).value();
        self.schema_tree
            .update(cx, |tree, cx| tree.set_filter(search.as_str(), cx));
    }

    fn toggle_system(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        let Some(db) = self.db.clone() else {
            return;
        };
        self.system_request += 1;
        let request = self.system_request;
        let revision = self.database_revision;
        self.show_system = !self.show_system;
        self.system_error = None;
        self.system_loading = self.show_system;
        if !self.show_system {
            self.schema.retain(|table| !table.internal);
            self.rebuild_schema(cx);
            cx.notify();
            return;
        }
        let task = query::worker().spawn(async move { db.system_schema().await });
        cx.spawn_in(window, async move |owner, cx| {
            let outcome = task
                .await
                .map_err(|error| error.to_string())
                .and_then(|result| result);
            let _ = owner.update(cx, |workspace, cx| {
                if workspace.database_revision != revision || workspace.system_request != request {
                    return;
                }
                workspace.system_loading = false;
                match outcome {
                    Ok(tables) => {
                        workspace.schema.extend(tables);
                        workspace.rebuild_schema(cx);
                    }
                    Err(error) => workspace.system_error = Some(error),
                }
                cx.notify();
            });
        })
        .detach();
        cx.notify();
    }

    fn active_document(&self) -> Option<&SqlDocument> {
        self.documents
            .iter()
            .find(|doc| Some(doc.id) == self.active)
    }

    fn active_document_mut(&mut self) -> Option<&mut SqlDocument> {
        self.documents
            .iter_mut()
            .find(|doc| Some(doc.id) == self.active)
    }

    fn set_explorer_open(&mut self, open: bool, window: &mut Window, cx: &mut Context<Self>) {
        if let Some(doc) = self.active_document_mut() {
            doc.explorer_open = open && doc.explorer.is_some();
            if doc.explorer_open
                && let Some(explorer) = &doc.explorer
            {
                explorer
                    .search_state()
                    .read(cx)
                    .focus_handle(cx)
                    .focus(window, cx);
            }
            cx.notify();
        }
    }

    fn inspect_result(&mut self, _: &ClickEvent, window: &mut Window, cx: &mut Context<Self>) {
        let Some((title, data)) = self.active_document().and_then(SqlDocument::inspection) else {
            return;
        };
        self.open_inspector(title, data, window, cx);
    }

    fn open_inspector(
        &self,
        title: String,
        data: serde_json::Value,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        let tree = JsonTree::create(
            "json-inspector",
            "Conteúdo JSON",
            self.appearance.region(Some(Density::Compact)),
            &data,
            cx,
        );
        self.appearance
            .open_dialog(window, cx, title, move |a| match &tree {
                Ok(tree) => div().h(px(300.)).child(tree.clone()),
                Err(error) => div().child(
                    a.text(TextRole::Body)
                        .child(format!("Não foi possível abrir a árvore. {error}")),
                ),
            });
    }

    fn new_document(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        let id = self.next_document;
        self.next_document += 1;
        let document = SqlDocument::new(id, format!("consulta-{}.sql", id + 1), "", window, cx);
        document.editor.read(cx).focus_handle(cx).focus(window, cx);
        self.documents.push(document);
        self.active = Some(id);
        self.schedule_persistence(cx);
        cx.notify();
    }

    fn selected_collection(&self, cx: &App) -> Option<&query::SchemaTable> {
        self.schema.get(self.schema_tree.read(cx).selected()?)
    }

    fn open_collection(&mut self, _: &ClickEvent, window: &mut Window, cx: &mut Context<Self>) {
        if let Some(name) = self.selected_collection(cx).map(|table| table.name.clone()) {
            self.open_named_collection(&name, None, window, cx);
        }
    }

    fn open_named_collection(
        &mut self,
        name: &str,
        renderer: Option<renderers::Renderer>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) -> bool {
        let Some(id) = self.install_collection(name, renderer, window, cx) else {
            return false;
        };
        self.select_document(id, window, cx);
        true
    }

    fn install_collection(
        &mut self,
        name: &str,
        renderer: Option<renderers::Renderer>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) -> Option<usize> {
        let table = self
            .schema
            .iter()
            .find(|table| table.name == name)
            .filter(|_| self.db.is_some())?;
        if let Some(document) = self
            .documents
            .iter_mut()
            .find(|document| document.collection.as_deref() == Some(name))
        {
            if let Some(renderer) = renderer {
                document.renderer = Some(renderer);
            }
            return Some(document.id);
        }
        let sql = table.preview_sql();
        let model = table.model.clone();
        let internal = table.internal;
        let id = self.next_document;
        self.next_document += 1;
        let mut document = SqlDocument::new(id, name.to_owned(), &sql, window, cx);
        document.collection = Some(name.to_owned());
        document.renderer = renderer;
        document.collection_model = Some(model);
        document.system_collection = internal;
        self.documents.push(document);
        Some(id)
    }

    fn select_document(&mut self, id: usize, window: &mut Window, cx: &mut Context<Self>) {
        self.active = Some(id);
        if self
            .active_document()
            .is_some_and(|doc| doc.collection.is_some() && doc.result.is_none() && !doc.running)
        {
            self.execute(window, cx);
        }
        self.schedule_persistence(cx);
        cx.notify();
    }

    fn restore_collection_tabs(
        &mut self,
        profile: u64,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        let Some(navigation) = self
            .restored_navigation
            .take()
            .filter(|navigation| navigation.profile == profile)
        else {
            return;
        };
        let mut selected = None;
        for tab in navigation.tabs {
            if let Some(id) = self.install_collection(&tab.name, tab.renderer, window, cx)
                && navigation.active.as_deref() == Some(&tab.name)
            {
                selected = Some(id);
            }
        }
        if let Some(id) = selected {
            self.select_document(id, window, cx);
        }
        if let Some(page) = navigation.page {
            self.navigate(page.destination(), window, cx);
        }
        self.schedule_persistence(cx);
    }

    fn tab_event(&mut self, event: WorkspaceTabEvent, window: &mut Window, cx: &mut Context<Self>) {
        match event {
            WorkspaceTabEvent::Select(id) => {
                self.select_document(id, window, cx);
            }
            WorkspaceTabEvent::Close(id) => {
                if window.has_active_dialog(cx) {
                    return;
                }
                let Some(doc) = self.documents.iter().find(|doc| doc.id == id) else {
                    return;
                };
                if !doc.dirty(cx) {
                    self.close_document(id, window, cx);
                    return;
                }
                let filename = doc.filename.clone();
                let owner = cx.entity().downgrade();
                self.appearance
                    .open_dialog(window, cx, "Descartar alterações?", move |a| {
                        let owner = owner.clone();
                        div()
                            .flex()
                            .flex_col()
                            .gap(a.spacing().layout_gap())
                            .child(
                                a.text(TextRole::Body).child(format!(
                                    "A consulta {filename} tem alterações pendentes."
                                )),
                            )
                            .child(
                                div()
                                    .flex()
                                    .justify_end()
                                    .gap(a.spacing().gap())
                                    .child(
                                        a.button(
                                            "cancel-close",
                                            "Cancelar",
                                            ButtonStyle::Outline,
                                            None,
                                        )
                                        .on_click(|_, window, cx| window.close_dialog(cx)),
                                    )
                                    .child(
                                        a.button(
                                            "discard-query",
                                            "Descartar",
                                            ButtonStyle::Primary,
                                            None,
                                        )
                                        .on_click(
                                            move |_, window, cx| {
                                                window.close_dialog(cx);
                                                let _ = owner.update(cx, |view, cx| {
                                                    view.close_document(id, window, cx)
                                                });
                                            },
                                        ),
                                    ),
                            )
                    });
            }
        }
    }

    fn close_document(&mut self, id: usize, window: &mut Window, cx: &mut Context<Self>) {
        let Some(index) = self.documents.iter().position(|doc| doc.id == id) else {
            return;
        };
        let document = self.documents.remove(index);
        if let Some(stream) = document.stream {
            stream.cancel();
        }
        if self.active == Some(id) {
            self.active = self
                .documents
                .get(index)
                .or_else(|| self.documents.last())
                .map(|doc| doc.id);
        }
        if let Some(active) = self.active {
            self.workspace.focus_document(active, window, cx);
        } else {
            self.new_query_focus.focus(window, cx);
        }
        self.schedule_persistence(cx);
        cx.notify();
    }

    fn refresh_edit_previews(&mut self, cx: &mut Context<Self>) {
        let queue = self.edits.read(cx);
        for doc in &mut self.documents {
            doc.refresh_edit_preview(queue);
        }
        cx.notify();
    }

    fn table_appearance(&self) -> Appearance {
        self.appearance.region(self.table_density)
    }

    fn control_appearance(&self) -> Appearance {
        self.appearance.region(Some(Density::Tiny))
    }

    fn execute(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        let Some(db) = self.db.clone().filter(|_| {
            !self.show_connections && self.cluster.is_none() && self.administration.is_none()
        }) else {
            return;
        };
        let api = self.connections.active_http();
        let revision = self.database_revision;
        let Some(doc) = self.active_document_mut().filter(|doc| !doc.running) else {
            return;
        };
        let id = doc.id;
        let sql = doc.editor.read(cx).value();
        doc.cancelled = false;
        doc.streamed = false;
        doc.result_page = 0;
        if let Some(api) = api.filter(|_| stream::supports(sql.as_str())) {
            doc.result = None;
            doc.running = true;
            let cancellation = stream::Cancellation::new(api);
            doc.stream = Some(cancellation.clone());
            self.execute_streaming(id, revision, sql, db, cancellation, window, cx);
            return;
        }
        doc.running = true;
        let task = query::worker().spawn(async move { db.run(sql.as_str()).await });
        cx.spawn_in(window, async move |owner, cx| {
            let result = task
                .await
                .map_err(|error| error.to_string())
                .and_then(|result| result);
            let _ = cx.update(|window, cx| {
                owner.update(cx, |view, cx| {
                    if view.database_revision == revision
                        && let Some(doc) = view.documents.iter_mut().find(|doc| doc.id == id)
                    {
                        doc.running = false;
                        doc.set_result(result, window, cx);
                        view.refresh_edit_previews(cx);
                    }
                })
            });
        })
        .detach();
        cx.notify();
    }

    fn execute_streaming(
        &mut self,
        id: usize,
        revision: usize,
        sql: SharedString,
        db: query::Database,
        cancellation: stream::Cancellation,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        let (updates, mut incoming) = tokio::sync::mpsc::channel(2);
        let worker_control = cancellation.clone();
        let query = sql.clone();
        let task = query::worker()
            .spawn_blocking(move || stream::run(query.as_str(), &worker_control, updates));
        cx.spawn_in(window, async move |owner, cx| {
            while let Some(progress) = incoming.recv().await {
                if cancellation.requested() {
                    continue;
                }
                let _ = cx.update(|window, cx| {
                    owner.update(cx, |view, cx| {
                        if view.database_revision == revision
                            && let Some(document) =
                                view.documents.iter_mut().find(|document| document.id == id)
                        {
                            document.set_result(Ok(progress), window, cx);
                            view.refresh_edit_previews(cx);
                        }
                    })
                });
            }
            let outcome = task
                .await
                .map_err(|error| error.to_string())
                .and_then(|result| result);
            let result = if cancellation.requested() {
                Ok(None)
            } else {
                match outcome {
                    Ok(stream::Outcome::Cancelled) => Ok(None),
                    Ok(stream::Outcome::Completed(result)) => Ok(Some((result, true))),
                    Ok(stream::Outcome::Unsupported) => query::worker()
                        .spawn(async move { db.run(sql.as_str()).await })
                        .await
                        .map_err(|error| error.to_string())
                        .and_then(|result| result)
                        .map(|result| Some((result, false))),
                    Err(error) => Err(error),
                }
            };
            let _ = cx.update(|window, cx| {
                owner.update(cx, |view, cx| {
                    if view.database_revision == revision
                        && let Some(document) =
                            view.documents.iter_mut().find(|document| document.id == id)
                    {
                        document.running = false;
                        document.stream = None;
                        if cancellation.requested() {
                            document.cancelled = true;
                        } else {
                            match result {
                                Ok(Some((result, streamed))) => {
                                    document.streamed = streamed;
                                    document.set_result(Ok(result), window, cx);
                                }
                                Ok(None) => document.cancelled = true,
                                Err(error) => document.set_result(Err(error), window, cx),
                            }
                        }
                        view.refresh_edit_previews(cx);
                    }
                })
            });
        })
        .detach();
        cx.notify();
    }

    fn show_schema(&mut self, _: &ClickEvent, window: &mut Window, cx: &mut Context<Self>) {
        let Some(profile) = self.connections.active() else {
            return;
        };
        let tree = create_schema_tree(&self.appearance, &self.schema, cx);
        let title = format!("Esquema · {}", profile.name);
        self.appearance.open_dialog(window, cx, title, move |_| {
            div().h(px(320.)).child(tree.clone())
        });
    }

    fn top_bar(&self, cx: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        let p = a.palette();
        let l = &self.layout;
        let controls = self.control_appearance();
        bar(a, l.nav, l.inset, false)
            .child(
                div()
                    .flex()
                    .items_center()
                    .gap(px(l.inset))
                    .child(a.brand_mark())
                    .child(
                        tech_text(a, "RedWire")
                            .px(a.spacing().gap())
                            .h(px(24.))
                            .flex()
                            .items_center()
                            .border_1()
                            .border_color(a.workspace_colors().edge.gpui())
                            .rounded(a.radius()),
                    ),
            )
            .children((!self.show_connections).then(|| {
                controls
                    .button(
                        "open-connection-entry",
                        if self.db.is_some() {
                            "Trocar conexão"
                        } else {
                            "Conectar"
                        },
                        ButtonStyle::Outline,
                        None,
                    )
                    .on_click(
                        cx.listener(|view, _, window, cx| view.open_connection_entry(window, cx)),
                    )
            }))
            .child(
                div()
                    .flex()
                    .items_center()
                    .gap(controls.spacing().gap())
                    .child(self.agent_mode.controls(&controls, cx))
                    .child(
                        controls
                            .button(
                                "application-settings",
                                "Configurações do app",
                                ButtonStyle::Outline,
                                None,
                            )
                            .on_click(cx.listener(|view, _, window, cx| {
                                view.open_application_settings(window, cx)
                            })),
                    ),
            )
            .bg(p.canvas.gpui())
    }

    fn open_application_settings(&self, window: &mut Window, cx: &mut Context<Self>) {
        if window.has_active_dialog(cx) {
            return;
        }
        let owner = cx.entity().downgrade();
        self.appearance
            .open_dialog(window, cx, "Configurações do aplicativo", move |a| {
                let buttons = Scheme::ALL.map(|scheme| {
                    let owner = owner.clone();
                    a.button(
                        scheme.key(),
                        scheme.label(),
                        ButtonStyle::Segment {
                            selected: a.scheme() == scheme,
                        },
                        None,
                    )
                    .on_click(move |_, _, cx| {
                        let _ = owner.update(cx, |view, cx| {
                            view.appearance.set_scheme(scheme, cx);
                            view.schedule_persistence(cx);
                            cx.notify();
                        });
                        cx.refresh_windows();
                    })
                });
                div()
                    .flex()
                    .flex_col()
                    .gap(a.spacing().layout_gap())
                    .child(a.text(TextRole::Body).child("Aparência"))
                    .child(
                        a.segments()
                            .id("appearance")
                            .role(Role::Group)
                            .aria_label("Tema")
                            .children(buttons),
                    )
            });
    }

    fn rail(&self, cx: &mut Context<Self>) -> AnyElement {
        let doc = self.active_document();
        let selected = if self.cluster.is_some() {
            Some(3)
        } else if let Some(view) = &self.administration {
            Some(view.destination())
        } else {
            Some(doc.map_or(0, |doc| {
                usize::from(doc.explorer_open && doc.explorer.is_some())
            }))
        };
        let items = vec![
            SidebarRailItem::new(0, "Consulta", IconName::Code.render(px(14.))),
            SidebarRailItem::new(1, "Resultados", IconName::Database.render(px(14.)))
                .disabled(doc.is_none_or(|doc| doc.explorer.is_none())),
            SidebarRailItem::new(3, "Cluster", IconName::Database.render(px(14.))),
            SidebarRailItem::new(4, "Segurança", IconName::Plug.render(px(14.))),
            SidebarRailItem::new(5, "Analytics", IconName::Database.render(px(14.))),
            SidebarRailItem::new(6, "Ask", IconName::Code.render(px(14.))),
            SidebarRailItem::new(7, "Config", IconName::Plug.render(px(14.))),
        ];
        let select = cx.listener(|view, destination: &usize, window, cx| {
            view.navigate(*destination, window, cx)
        });
        self.rail.render(
            &self.control_appearance(),
            items,
            selected,
            move |destination, window, cx| select(&destination, window, cx),
            cx,
        )
    }

    fn navigate(&mut self, destination: usize, window: &mut Window, cx: &mut Context<Self>) {
        match destination {
            2 => {
                self.show_connections = true;
                self.connections.managing = true;
                self.cluster = None;
                self.administration = None;
                self.connections.focus_search(window, cx);
                cx.notify();
            }
            3 => self.open_cluster(window, cx),
            4..=7 => self.open_administration(destination, window, cx),
            0..=1 => {
                self.open_query_screen(window, cx);
                self.set_explorer_open(destination == 1, window, cx);
            }
            _ => return,
        }
        self.schedule_persistence(cx);
    }

    fn open_commands(&self, window: &mut Window, cx: &mut Context<Self>) {
        commands::Palette::open(cx.entity().downgrade(), self.appearance.clone(), window, cx);
    }

    fn render_administration(&mut self, cx: &mut Context<Self>) -> AnyElement {
        let rail = self.rail(cx);
        let view = self.administration.as_ref().expect("administration page");
        let a = &self.appearance;
        let toolbar = bar(a, self.layout.toolbar, self.layout.inset, true)
            .child(a.text(TextRole::Heading).child(view.title()));
        self.workspace
            .frame(a)
            .rail(rail)
            .toolbar(toolbar)
            .content(view.content())
    }

    fn render_cluster(&mut self, cx: &mut Context<Self>) -> AnyElement {
        let rail = self.rail(cx);
        let a = &self.appearance;
        let page = self.cluster.as_ref().expect("cluster screen");
        let refresh = self
            .control_appearance()
            .button("refresh-cluster", "Atualizar", ButtonStyle::Outline, None)
            .disabled(matches!(
                page,
                cluster::Page::Loading | cluster::Page::MissingEndpoint
            ))
            .on_click(cx.listener(|view, _, window, cx| view.open_cluster(window, cx)));
        let toolbar = bar(a, self.layout.toolbar, self.layout.inset, true)
            .child(a.text(TextRole::Heading).child("Cluster"))
            .child(
                a.button(
                    "toggle-cluster-live",
                    if self.cluster_live {
                        "Pausar atualização"
                    } else {
                        "Atualizar ao vivo"
                    },
                    ButtonStyle::Segment {
                        selected: self.cluster_live,
                    },
                    None,
                )
                .disabled(matches!(page, cluster::Page::MissingEndpoint))
                .on_click(cx.listener(|view, _, window, cx| {
                    view.cluster_live = !view.cluster_live;
                    if view.cluster_live {
                        view.open_cluster(window, cx);
                    } else {
                        cx.notify();
                    }
                })),
            )
            .child(refresh);
        let content = div()
            .id("cluster-overview")
            .test_support()
            .size_full()
            .overflow_y_scroll()
            .p(a.spacing().section_inset())
            .child(
                page.render(
                    a,
                    self.cluster_profile,
                    self.cluster_node.as_deref(),
                    &self.cluster_viewport,
                    div()
                        .max_w(px(360.))
                        .child(self.cluster_profile_picker.render(
                            a,
                            "cluster-profile",
                            "Perfil do cluster",
                        )),
                    cx,
                ),
            );
        self.workspace
            .frame(a)
            .rail(rail)
            .toolbar(toolbar)
            .content(content)
    }

    fn sidebar(&self, cx: &mut Context<Self>) -> impl IntoElement + use<> {
        let a = &self.appearance;
        let controls = self.control_appearance();
        let p = a.palette();
        let l = &self.layout;
        SidebarPanel::new("schema-panel", "Esquema", self.schema_tree.clone())
            .header(
                bar(a, l.section, l.inset, true)
                    .child(
                        div()
                            .flex()
                            .items_center()
                            .gap_2()
                            .child(IconName::Database.render(px(14.)).text_color(p.ink.gpui()))
                            .child(
                                a.text(TextRole::Caption)
                                    .font_weight(FontWeight::MEDIUM)
                                    .child("Esquema"),
                            ),
                    )
                    .child(
                        controls
                            .button("schema", "Ver esquema", ButtonStyle::Outline, None)
                            .min_w(px(93.))
                            .disabled(self.db.is_none())
                            .on_click(cx.listener(Self::show_schema)),
                    ),
            )
            .controls(
                div()
                    .p(px(l.editor_inset))
                    .flex()
                    .flex_col()
                    .gap(controls.spacing().gap())
                    .child(controls.field("schema-search", &self.schema_search, "Buscar coleções"))
                    .children(
                        self.schema_error
                            .iter()
                            .map(|error| a.text(TextRole::Caption).child(error.clone())),
                    )
                    .child(
                        controls
                            .button(
                                "schema-system",
                                "Coleções de sistema",
                                ButtonStyle::Segment {
                                    selected: self.show_system,
                                },
                                None,
                            )
                            .disabled(self.db.is_none())
                            .on_click(
                                cx.listener(|view, _, window, cx| view.toggle_system(window, cx)),
                            ),
                    )
                    .children(
                        self.system_loading
                            .then(|| a.text(TextRole::Caption).child("Carregando catálogo…")),
                    )
                    .children(
                        self.system_error
                            .iter()
                            .map(|error| a.text(TextRole::Caption).child(error.clone())),
                    )
                    .when(self.selected_collection(cx).is_some(), |panel| {
                        panel.child(
                            controls
                                .button(
                                    "open-collection",
                                    "Abrir coleção",
                                    ButtonStyle::Outline,
                                    None,
                                )
                                .on_click(cx.listener(Self::open_collection)),
                        )
                    }),
            )
            .render(a)
    }

    fn editor_panel(
        &self,
        doc: &SqlDocument,
        height: Pixels,
        window: &Window,
        cx: &mut Context<Self>,
    ) -> impl IntoElement + use<> {
        let a = &self.appearance;
        let p = a.palette();
        let l = &self.layout;
        let execute = self
            .control_appearance()
            .button(
                "execute",
                "Executar",
                ButtonStyle::Primary,
                Some(IconName::Play.render(px(12.))),
            )
            .min_w(px(86.))
            .on_click(cx.listener(|view, _, window, cx| view.execute(window, cx)));
        div()
            .flex_none()
            .flex()
            .flex_col()
            .bg(p.sunken.gpui())
            .child(
                bar(a, l.toolbar, l.inset, true)
                    .child(
                        div()
                            .flex()
                            .items_center()
                            .gap_2()
                            .child(tech_text(a, "Consulta SQL").font_weight(FontWeight::MEDIUM))
                            .child(tech_text(a, "· RedDB").text_color(p.muted.gpui())),
                    )
                    .child(
                        div()
                            .flex()
                            .items_center()
                            .gap_2()
                            .child(
                                a.text(TextRole::Caption)
                                    .text_color(p.muted.gpui())
                                    .child("Ctrl + Enter"),
                            )
                            .child(self.editor_actions.render(
                                a,
                                vec![
                                        ToolbarItem::new(0, execute)
                                            .disabled(self.db.is_none() || doc.running),
                                    ],
                                cx,
                            )),
                    ),
            )
            .child(div().p(px(l.editor_inset)).child(a.code_editor(
                "sql-editor",
                &doc.editor,
                "Consulta SQL",
                height,
                window,
                cx,
            )))
    }

    fn results_panel(
        &self,
        doc: &SqlDocument,
        window: &Window,
        cx: &mut Context<Self>,
    ) -> impl IntoElement + use<> {
        let a = &self.appearance;
        let controls = self.control_appearance();
        let table = self.table_appearance();
        let p = a.palette();
        let l = &self.layout;
        let buttons = Density::ALL.map(|density| {
            let selected = table.density() == density;
            controls
                .button(
                    density.key(),
                    density.label(),
                    ButtonStyle::Segment { selected },
                    None,
                )
                .min_w(px(match density {
                    Density::Tiny => 53.,
                    Density::Compact => 71.,
                    Density::Comfortable => 80.,
                    Density::Spacious => 67.,
                }))
                .on_click(cx.listener(move |view, _, _, cx| {
                    view.table_density = Some(density);
                    view.schedule_persistence(cx);
                    cx.notify();
                }))
        });
        let filter_toggle = controls
            .button("filters", "Filtros", ButtonStyle::Outline, None)
            .min_w(px(54.))
            .on_click(cx.listener(|view, _, _, cx| {
                view.show_filters = !view.show_filters;
                cx.notify();
            }));
        let column_toggle = controls
            .button("columns", "Colunas", ButtonStyle::Outline, None)
            .toggled(self.show_columns)
            .on_click(cx.listener(|view, _, _, cx| {
                view.show_columns = !view.show_columns;
                cx.notify();
            }));
        let segment = a
            .segments()
            .id("table-density")
            .role(Role::Group)
            .aria_label("Densidade da tabela")
            .children(buttons);
        let action_bar = self.result_actions.render(
            a,
            vec![
                ToolbarItem::new(0, filter_toggle),
                ToolbarItem::new(1, column_toggle).disabled(doc.explorer.is_none()),
            ],
            cx,
        );
        let explorer_toggle = controls
            .button("explore-results", "Explorar", ButtonStyle::Outline, None)
            .disabled(doc.explorer.is_none())
            .toggled(doc.explorer_open)
            .on_click(cx.listener(|view, _, window, cx| {
                let open = view.active_document().is_some_and(|doc| !doc.explorer_open);
                view.set_explorer_open(open, window, cx);
            }));
        let count = doc.grid().map_or(0, |grid| grid.visible_rows().len());
        let row_label = if count == 1 {
            "1 linha".into()
        } else {
            format!("{count} linhas")
        };
        let total = doc
            .result
            .as_ref()
            .and_then(|result| result.as_ref().ok())
            .map_or(0, |result| result.rows.len());
        let visible_label = format!("{count} de {total} linhas");
        let typography = a.text(TextRole::Caption).font_weight(FontWeight::MEDIUM);
        let id = doc.id;
        let grid_owner = cx.entity().downgrade();
        let renderer = doc.renderer.unwrap_or_else(|| {
            renderers::Renderer::auto(
                doc.collection_model.as_deref(),
                doc.result.as_ref().and_then(|result| result.as_ref().ok()),
            )
        });
        let pending = self.edits.read(cx).len();
        let data = match (&doc.result, doc.grid()) {
            (None, _) if doc.running => a
                .text(TextRole::Caption)
                .id("query-running")
                .test_support()
                .p(px(l.inset))
                .role(Role::Status)
                .child("Executando no RedDB…")
                .into_any_element(),
            (Some(Ok(result)), Some(_)) if renderer.specialized() => {
                specialized::render(&controls, doc, result, renderer, cx)
            }
            (Some(Ok(result)), Some(_)) if renderer != renderers::Renderer::Table => {
                renderers::cards(&controls, doc, result, renderer, &self.edits, cx)
                    .into_any_element()
            }
            (_, Some(grid)) => grid
                .render(
                    &table,
                    "Nenhuma linha corresponde à consulta.",
                    window,
                    move |event, _, cx| {
                        let _ = grid_owner.update(cx, |view, cx| {
                            let appearance = view.table_appearance();
                            if let Some(explorer) = view
                                .documents
                                .iter_mut()
                                .find(|doc| doc.id == id)
                                .and_then(|doc| doc.explorer.as_mut())
                            {
                                explorer.handle_event(event, &appearance);
                                cx.notify();
                            }
                        });
                    },
                )
                .into_any_element(),
            (Some(Err(error)), _) => a
                .text(TextRole::Code)
                .id("query-error")
                .role(Role::Alert)
                .m(px(l.inset))
                .p(px(l.inset))
                .bg(p.danger_surface.gpui())
                .text_color(p.danger.gpui())
                .rounded(a.radius())
                .child(error.clone())
                .into_any_element(),
            (Some(Ok(result)), _) if result.affected.is_some() => a
                .text(TextRole::Caption)
                .id("query-affected")
                .test_support()
                .role(Role::Status)
                .p(px(l.inset))
                .child(format!(
                    "{} registros afetados",
                    result.affected.unwrap_or_default()
                ))
                .into_any_element(),
            _ if doc.cancelled => a
                .text(TextRole::Caption)
                .p(px(l.inset))
                .child("Consulta cancelada.")
                .into_any_element(),
            _ => a
                .text(TextRole::Caption)
                .p(px(l.inset))
                .child(if self.db.is_some() {
                    "Execute a consulta para ver os resultados."
                } else {
                    "Selecione um servidor RedDB em Conexões."
                })
                .into_any_element(),
        };
        let footer_label = match &doc.result {
            _ if doc.cancelled => format!("Consulta cancelada · {row_label}"),
            _ if doc.running && doc.stream.is_some() => format!("Recebendo linhas · {row_label}"),
            Some(Ok(result)) if result.truncated => format!("{row_label} · limite de exibição"),
            Some(Err(_)) => "Erro na consulta".into(),
            _ => row_label.clone(),
        };
        let timing = doc
            .result
            .as_ref()
            .and_then(|result| result.as_ref().ok())
            .map(|result| {
                if result.elapsed.as_millis() == 0 {
                    "< 1 ms".into()
                } else {
                    format!("{:.0} ms", result.elapsed.as_secs_f64() * 1000.)
                }
            })
            .unwrap_or_default();
        div()
            .flex_1()
            .min_h_0()
            .flex()
            .flex_col()
            .child(
                bar(a, l.results, l.inset, true)
                    .child(typography.child("Resultados da consulta"))
                    .child(
                        div()
                            .flex()
                            .items_center()
                            .gap(a.spacing().gap())
                            .child(
                                a.text(TextRole::Caption)
                                    .text_color(p.muted.gpui())
                                    .child(row_label),
                            )
                            .when(
                                matches!(
                                    doc.collection_model.as_deref(),
                                    Some("table" | "document" | "kv" | "graph" | "vector")
                                ) && renderer == renderers::Renderer::Table,
                                |toolbar| {
                                    toolbar.child(
                                        controls
                                            .button(
                                                "edit-cell",
                                                match doc.collection_model.as_deref() {
                                                    Some("document") => "Editar documento",
                                                    Some("kv") => "Editar valor",
                                                    _ => "Editar célula",
                                                },
                                                ButtonStyle::Outline,
                                                None,
                                            )
                                            .disabled(edits::Change::selection(doc).is_none())
                                            .on_click(cx.listener(|view, _, window, cx| {
                                                if let Some(change) = view
                                                    .active_document()
                                                    .and_then(edits::Change::selection)
                                                {
                                                    edits::open_editor(view, change, window, cx);
                                                }
                                            })),
                                    )
                                },
                            )
                            .when(
                                doc.collection_model.as_deref() == Some("vector")
                                    && renderer == renderers::Renderer::Table,
                                |toolbar| {
                                    toolbar.children(
                                        [
                                            ("dense", "edit-vector-dense", "Editar coordenadas"),
                                            ("sparse", "edit-vector-sparse", "Editar esparso"),
                                        ]
                                        .into_iter()
                                        .map(
                                            |(field, id, label)| {
                                                controls
                                                    .button(id, label, ButtonStyle::Outline, None)
                                                    .disabled(
                                                        edits::Change::vector_selection(doc, field)
                                                            .is_none(),
                                                    )
                                                    .on_click(cx.listener(
                                                        move |view, _, window, cx| {
                                                            if let Some(change) = view
                                                                .active_document()
                                                                .and_then(|doc| {
                                                                    edits::Change::vector_selection(
                                                                        doc, field,
                                                                    )
                                                                })
                                                            {
                                                                edits::open_editor(
                                                                    view, change, window, cx,
                                                                );
                                                            }
                                                        },
                                                    ))
                                            },
                                        ),
                                    )
                                },
                            )
                            .when(pending > 0, |toolbar| {
                                toolbar.child(
                                    controls
                                        .button(
                                            "open-edit-review",
                                            format!("Revisar · {pending}"),
                                            ButtonStyle::Outline,
                                            None,
                                        )
                                        .on_click(cx.listener(|view, _, window, cx| {
                                            edits::open_review(view, window, cx)
                                        })),
                                )
                            })
                            .when_some(doc.collection.clone(), |toolbar, collection| {
                                toolbar.child(
                                    controls
                                        .button(
                                            "collection-changes",
                                            "Alterações ao vivo",
                                            ButtonStyle::Outline,
                                            None,
                                        )
                                        .on_click(cx.listener(move |view, _, window, cx| {
                                            changes::View::open(
                                                view,
                                                Some(collection.clone()),
                                                window,
                                                cx,
                                            )
                                        })),
                                )
                            })
                            .when_some(doc.stream.as_ref(), |toolbar, stream| {
                                toolbar.child(
                                    controls
                                        .button(
                                            "cancel-query",
                                            "Cancelar consulta",
                                            ButtonStyle::Outline,
                                            None,
                                        )
                                        .disabled(stream.requested())
                                        .on_click(cx.listener(|view, _, _, cx| {
                                            if let Some(stream) = view
                                                .active_document()
                                                .and_then(|document| document.stream.as_ref())
                                            {
                                                stream.cancel();
                                                cx.notify();
                                            }
                                        })),
                                )
                            })
                            .child(explorer_toggle),
                    ),
            )
            .child(
                bar(a, l.filters, l.inset, true)
                    .id("results-toolbar")
                    .test_support()
                    .child(
                        div().flex().items_center().gap_2().child(action_bar).child(
                            a.text(TextRole::Caption)
                                .text_color(p.muted.gpui())
                                .child(visible_label),
                        ),
                    )
                    .child(
                        div()
                            .flex()
                            .items_center()
                            .gap_2()
                            .child(
                                a.text(TextRole::Caption)
                                    .text_color(p.muted.gpui())
                                    .child("Densidade"),
                            )
                            .child(segment),
                    ),
            )
            .when(doc.grid().is_some(), |panel| {
                panel.child(
                    bar(a, l.filters, l.inset, true).child(renderers::controls(&controls, doc, cx)),
                )
            })
            .when_some(doc.grid().filter(|_| self.show_filters), |panel, grid| {
                panel.child(bar(a, l.fields, l.inset, true).gap(px(4.)).children(
                    grid.columns().iter().zip(&doc.filters).enumerate().map(
                        |(index, (column, state))| {
                            let name = &column.label;
                            div()
                                .flex_1()
                                .min_w_0()
                                .flex()
                                .flex_col()
                                .gap(px(4.))
                                .mb(px(2.))
                                .child(
                                    a.text(TextRole::Caption)
                                        .truncate()
                                        .text_color(p.muted.gpui())
                                        .child(name.clone()),
                                )
                                .child(controls.field(
                                    ("filter-column", index),
                                    state,
                                    format!("Filtrar {name}"),
                                ))
                        },
                    ),
                ))
            })
            .when_some(doc.grid().filter(|_| self.show_columns), |panel, grid| {
                panel.child(
                    div()
                        .flex()
                        .flex_wrap()
                        .items_center()
                        .gap(controls.spacing().gap())
                        .px(px(l.inset))
                        .py(controls.spacing().gap())
                        .bg(p.sunken.gpui())
                        .border_b_1()
                        .border_color(p.border.gpui())
                        .children(grid.columns().iter().enumerate().map(|(index, column)| {
                            let selected = grid.visible_columns().contains(&index);
                            controls
                                .button(
                                    ("visible-column", index),
                                    column.label.clone(),
                                    ButtonStyle::Segment { selected },
                                    None,
                                )
                                .disabled(selected && grid.visible_columns().len() == 1)
                                .on_click(cx.listener(move |view, _, _, cx| {
                                    if let Some(explorer) = view
                                        .documents
                                        .iter_mut()
                                        .find(|doc| doc.id == id)
                                        .and_then(|doc| doc.explorer.as_mut())
                                    {
                                        explorer.set_column_visible(index, !selected);
                                        cx.notify();
                                    }
                                }))
                        })),
                )
            })
            .when_some(
                doc.explorer.as_ref().filter(|_| doc.explorer_open),
                |panel, explorer| {
                    panel.child(
                        bar(a, l.filters, l.inset, true).child(explorer.render_controls(
                            &controls,
                            "Buscar em todas as colunas",
                            "Inspecionar",
                            cx.listener(Self::inspect_result),
                        )),
                    )
                },
            )
            .child(
                div()
                    .p(px(l.table_inset))
                    .flex_1()
                    .min_h_0()
                    .flex()
                    .flex_col()
                    .child(data),
            )
            .child(
                bar(a, l.footer, l.inset, true)
                    .border_b_0()
                    .border_t_1()
                    .id("result-summary")
                    .test_support()
                    .role(Role::Status)
                    .aria_label(footer_label.clone())
                    .child(
                        a.text(TextRole::Caption)
                            .text_color(p.muted.gpui())
                            .child(footer_label),
                    )
                    .child(
                        a.text(TextRole::Caption)
                            .text_color(p.muted.gpui())
                            .child(timing),
                    ),
            )
    }

    fn document_body(
        &self,
        doc: &SqlDocument,
        window: &Window,
        cx: &mut Context<Self>,
    ) -> AnyElement {
        let l = &self.layout;
        if let Some(name) = doc.collection.as_ref() {
            let a = &self.appearance;
            let model = doc.collection_model.as_deref().unwrap_or("Coleção");
            let count = self
                .schema
                .iter()
                .find(|table| &table.name == name)
                .and_then(|table| table.entities);
            let metadata = count.map_or_else(
                || model.to_owned(),
                |count| format!("{model} · {count} registros no catálogo"),
            );
            let controls = self.control_appearance();
            return div()
                .size_full()
                .flex()
                .flex_col()
                .child(
                    bar(a, l.toolbar, l.inset, true)
                        .id("collection-preview")
                        .test_support()
                        .child(
                            div()
                                .flex()
                                .items_center()
                                .gap(a.spacing().gap())
                                .child(tech_text(a, name.clone()))
                                .child(a.text(TextRole::Caption).child(metadata)),
                        )
                        .child(
                            div()
                                .flex()
                                .items_center()
                                .gap(a.spacing().gap())
                                .child(
                                    controls
                                        .button(
                                            "collection-metadata",
                                            "Metadados",
                                            ButtonStyle::Outline,
                                            None,
                                        )
                                        .on_click(cx.listener(|view, _, window, cx| {
                                            catalog::View::open(
                                                view,
                                                catalog::Page::Metadata,
                                                window,
                                                cx,
                                            )
                                        })),
                                )
                                .child(
                                    controls
                                        .button(
                                            "collection-history",
                                            "Histórico",
                                            ButtonStyle::Outline,
                                            None,
                                        )
                                        .on_click(cx.listener(|view, _, window, cx| {
                                            catalog::View::open(
                                                view,
                                                catalog::Page::History,
                                                window,
                                                cx,
                                            )
                                        })),
                                )
                                .child(
                                    controls
                                        .button(
                                            "refresh-collection",
                                            "Atualizar",
                                            ButtonStyle::Outline,
                                            None,
                                        )
                                        .disabled(doc.running)
                                        .on_click(cx.listener(|view, _, window, cx| {
                                            view.execute(window, cx)
                                        })),
                                ),
                        ),
                )
                .child(self.results_panel(doc, window, cx))
                .into_any_element();
        }
        let height = window.viewport_size().height.as_f32();
        let extra = l.toolbar + 2. * l.editor_inset + 2.;
        let minimum = 96. + extra;
        let maximum = (height - l.nav - l.status - l.section - l.tabs - 195.).max(minimum);
        let initial = (height - l.capture_height + l.editor).clamp(112., l.editor) + extra;
        let extent = self
            .editor_extent
            .unwrap_or(px(initial))
            .clamp(px(minimum), px(maximum));
        let resize = cx.listener(|view, extent: &Pixels, _, cx| {
            view.editor_extent = Some(*extent);
            view.schedule_persistence(cx);
            cx.notify();
        });
        SplitView::new(
            "editor-results-split",
            "Altura do editor",
            Axis::Vertical,
            extent,
            px(minimum)..=px(maximum),
            self.editor_divider.clone(),
        )
        .render(
            self.editor_panel(doc, extent - px(extra), window, cx),
            self.results_panel(doc, window, cx),
            move |extent, window, cx| resize(&extent, window, cx),
        )
        .into_any_element()
    }

    fn document_toolbar(&self, cx: &mut Context<Self>) -> impl IntoElement + use<> {
        let a = &self.appearance;
        let l = &self.layout;
        let new = self
            .control_appearance()
            .button("new-query", "Nova consulta", ButtonStyle::Outline, None)
            .track_focus(&self.new_query_focus)
            .on_click(cx.listener(|view, _, window, cx| view.new_document(window, cx)));
        let count = self.documents.len();
        let count = if count == 1 {
            "1 documento".to_owned()
        } else {
            format!("{count} documentos")
        };
        bar(a, l.section, l.inset, true)
            .child(tech_text(a, "Consultas"))
            .child(
                div()
                    .flex()
                    .items_center()
                    .gap(px(l.inset))
                    .child(
                        a.text(TextRole::Caption)
                            .text_color(a.palette().muted.gpui())
                            .child(count),
                    )
                    .child(new),
            )
    }

    fn render_workspace(&mut self, window: &Window, cx: &mut Context<Self>) -> AnyElement {
        let a = &self.appearance;
        let l = &self.layout;
        let items: Vec<_> = self
            .documents
            .iter()
            .map(|doc| {
                let mut tab = WorkspaceTab::new(doc.id, doc.filename.clone());
                tab.dirty = doc.dirty(cx);
                tab
            })
            .collect();
        let on_tab = cx.listener(|view, event: &WorkspaceTabEvent, window, cx| {
            view.tab_event(*event, window, cx)
        });
        let empty = a
            .text(TextRole::Caption)
            .p(px(l.inset))
            .text_color(a.palette().muted.gpui())
            .child("Abra uma nova consulta para começar.");
        let mut documents =
            WorkspaceDocuments::new(&items, self.active, empty, move |event, window, cx| {
                on_tab(&event, window, cx);
            })
            .tab_height(px(l.tabs));
        if let Some(doc) = self.active_document() {
            documents = documents.panel(doc.id, self.document_body(doc, window, cx));
        }
        let rail = self.rail(cx);
        let sidebar = self.sidebar(cx);
        let toolbar = self.document_toolbar(cx);
        let controls = self.control_appearance();
        let maximum = (window.viewport_size().width - px(l.rail + 520.)).max(px(220.));
        let resize = cx.listener(|view, extent: &Pixels, _, cx| {
            view.schema_extent = *extent;
            view.schedule_persistence(cx);
            cx.notify();
        });
        self.workspace
            .frame(a)
            .rail(rail)
            .resizable_navigation(
                "Recursos do banco",
                "Largura do esquema",
                self.schema_extent,
                px(220.)..=maximum,
                sidebar,
                move |extent, window, cx| resize(&extent, window, cx),
            )
            .toolbar(toolbar)
            .documents(documents, &controls, cx)
    }
}

impl Render for SqlWorkspace {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let entry = self.show_connections && !self.connections.managing;
        let workspace = if entry {
            self.connections.render_entry(&self.appearance, cx)
        } else if self.show_connections {
            self.connections.render(&self.appearance, window, cx)
        } else if self.cluster.is_some() {
            self.render_cluster(cx)
        } else if self.administration.is_some() {
            self.render_administration(cx)
        } else {
            self.render_workspace(window, cx)
        };
        let a = &self.appearance;
        let p = a.palette();
        let l = &self.layout;
        a.canvas()
            .id(agent_mode::WORKSPACE_SCOPE)
            .test_support()
            .key_context("SqlWorkspace")
            .on_action(cx.listener(|view, _: &ExecuteQuery, window, cx| view.execute(window, cx)))
            .on_action(cx.listener(|view, _: &OpenCommands, window, cx| {
                if !view.show_connections {
                    view.open_commands(window, cx);
                }
            }))
            .size_full()
            .flex()
            .flex_col()
            .child(self.top_bar(cx))
            .children(self.persistence_error.iter().map(|error| {
                a.text(TextRole::Caption)
                    .text_color(p.danger.gpui())
                    .p(a.spacing().gap())
                    .child(format!("Rascunhos locais · {error}"))
            }))
            .children((!entry).then(|| {
                bar(a, l.status, l.inset, true)
                    .child(
                        div()
                            .flex()
                            .items_center()
                            .gap_2()
                            .child(div().size(px(6.)).rounded_full().bg(if self.db.is_some() {
                                p.success.gpui()
                            } else {
                                p.muted.gpui()
                            }))
                            .child(
                                a.text(TextRole::Caption)
                                    .font_weight(FontWeight::MEDIUM)
                                    .child(self.connections.active().map_or_else(
                                        || "Sem conexão".to_owned(),
                                        |profile| profile.name.clone(),
                                    )),
                            )
                            .child(
                                a.text(TextRole::Caption)
                                    .id("connection-session-state")
                                    .test_support()
                                    .role(Role::Status)
                                    .aria_label(if self.db.is_some() {
                                        "Conectado"
                                    } else {
                                        "Sem conexão"
                                    })
                                    .text_color(p.muted.gpui())
                                    .child(if self.db.is_some() {
                                        "Conectado"
                                    } else {
                                        "Sem conexão"
                                    }),
                            ),
                    )
                    .child(a.text(TextRole::Caption).text_color(p.muted.gpui()).child(
                        if self.show_connections {
                            "Conexões"
                        } else if self.cluster.is_some() {
                            "Cluster"
                        } else if let Some(view) = &self.administration {
                            view.title()
                        } else {
                            "Console"
                        },
                    ))
            }))
            .child(div().flex_1().min_h_0().min_w_0().child(workspace))
    }
}

fn create_schema_tree(
    a: &Appearance,
    schema: &[query::SchemaTable],
    cx: &mut App,
) -> Entity<TreeView> {
    let mut field_ids = schema.len()..;
    let roots = schema
        .iter()
        .enumerate()
        .map(|(id, table)| {
            let node = TreeNode::new(id, table.name.clone());
            node.children(table.columns.iter().map(|(name, kind)| {
                TreeNode::new(field_ids.next().unwrap(), name.clone()).detail(kind.clone())
            }))
        })
        .collect();
    cx.new(|cx| {
        TreeView::new(
            "schema-tree",
            "Árvore do esquema",
            "Nenhuma coleção encontrada.",
            a.region(Some(Density::Compact)),
            roots,
            cx,
        )
        .initially_expand([0])
    })
}

fn bar(a: &Appearance, height: f32, pad: f32, sunken: bool) -> Div {
    let p = a.palette();
    div()
        .w_full()
        .h(px(height))
        .flex_none()
        .flex()
        .items_center()
        .justify_between()
        .px(px(pad))
        .border_b_1()
        .border_color(p.border.gpui())
        .bg(if sunken {
            p.sunken.gpui()
        } else {
            p.canvas.gpui()
        })
}

fn tech_text(a: &Appearance, label: impl Into<SharedString>) -> Div {
    a.text(TextRole::Caption)
        .font_family(a.mono_family())
        .child(label.into())
}

fn configure(cx: &mut App) -> Appearance {
    let appearance = Appearance::initialize(cx, Scheme::Light);
    cx.bind_keys([
        KeyBinding::new("ctrl-enter", ExecuteQuery, Some("SqlWorkspace")),
        KeyBinding::new("ctrl-k", OpenCommands, Some("SqlWorkspace")),
    ]);
    appearance
}

fn main() {
    let mut args = std::env::args_os().skip(1);
    let mut first = args.next();
    let startup_link = if first.as_deref() == Some(std::ffi::OsStr::new("--open")) {
        first = None;
        Some(
            args.next()
                .and_then(|value| value.into_string().ok())
                .unwrap_or_default(),
        )
    } else {
        None
    };
    #[cfg(feature = "visual-check")]
    let auth_reopen = first.as_deref() == Some(std::ffi::OsStr::new("--verify-auth-reopen"));
    #[cfg(feature = "visual-check")]
    let auth_verification =
        auth_reopen || first.as_deref() == Some(std::ffi::OsStr::new("--verify-auth"));
    #[cfg(feature = "visual-check")]
    let output =
        if auth_verification || first.as_deref() == Some(std::ffi::OsStr::new("--verify-ui")) {
            args.next()
        } else {
            None
        };
    #[cfg(not(feature = "visual-check"))]
    let output: Option<std::ffi::OsString> = None;
    #[cfg(feature = "visual-check")]
    let auth_input = if auth_verification {
        args.next().map(std::path::PathBuf::from)
    } else {
        None
    };
    #[cfg(feature = "visual-check")]
    let capture_address = args
        .next()
        .and_then(|address| address.into_string().ok())
        .or_else(|| std::env::var("REDBB_GPUI_TEST_ADDRESS").ok());
    #[cfg(feature = "visual-check")]
    let capture_http = args.next().and_then(|address| address.into_string().ok());
    #[cfg(feature = "visual-check")]
    let cluster_fixture = args.next().map(std::path::PathBuf::from);
    #[cfg(feature = "visual-check")]
    let socket_fixture = args.next().and_then(|address| address.into_string().ok());
    application()
        .with_assets(gpui_kit::assets::Assets)
        .run(move |cx| {
            let appearance = configure(cx);
            let layout = Layout::load();
            let capture = cfg!(feature = "visual-check") && output.is_some();
            #[cfg(feature = "visual-check")]
            let profile_store = if let Some(input) = auth_input.as_ref() {
                ProfileStore::open(input.with_file_name("connections-auth-check.json"))
            } else if capture {
                Ok(ProfileStore::memory())
            } else {
                ProfileStore::local()
            };
            #[cfg(not(feature = "visual-check"))]
            let profile_store = ProfileStore::local();
            let bounds = Bounds::centered(
                None,
                size(px(layout.capture_width), px(layout.capture_height)),
                cx,
            );
            let (handle, view) = gpui_kit::open_window(
                WindowOptions {
                    window_bounds: Some(WindowBounds::Windowed(bounds)),
                    titlebar: Some(TitlebarOptions {
                        title: Some("Red UI · GPUI Pilot".into()),
                        ..Default::default()
                    }),
                    window_min_size: Some(size(px(850.), px(620.))),
                    focus: !capture,
                    show: !capture,
                    ..Default::default()
                },
                cx,
                |window, cx| {
                    cx.new(|cx| {
                        let workspace = SqlWorkspace::new(window, cx, appearance, profile_store);
                        #[cfg(feature = "visual-check")]
                        if capture && !auth_verification {
                            let mut workspace = workspace;
                            workspace
                                .load_reference(
                                    capture_address.as_deref().expect("RedDB test address"),
                                    capture_http.as_deref(),
                                    window,
                                    cx,
                                )
                                .expect("load the RedDB reference");
                            return workspace;
                        }
                        workspace
                    })
                },
            )
            .expect("open the GPUI window");
            #[cfg(feature = "visual-check")]
            if let Some(output) = output {
                let output = std::path::PathBuf::from(output);
                if auth_reopen {
                    auth_check::reopen(
                        handle,
                        view,
                        output,
                        auth_input.expect("authentication fixture"),
                        cx,
                    );
                } else if auth_verification {
                    auth_check::capture(
                        handle,
                        view,
                        output,
                        auth_input.expect("authentication fixture"),
                        cx,
                    );
                } else {
                    capture_visuals(handle, view, output, cluster_fixture, socket_fixture, cx);
                }
                return;
            }
            if let Some(link) = startup_link {
                handle
                    .update(cx, |_, window, cx| {
                        view.update(cx, |workspace, cx| workspace.open_link(&link, window, cx))
                    })
                    .expect("open the RedDB connection link");
            } else {
                handle
                    .update(cx, |_, window, cx| {
                        view.update(cx, |workspace, cx| {
                            workspace.open_connection_entry(window, cx);
                            workspace.reopen_workspace(window, cx);
                        })
                    })
                    .expect("restore the previous workspace");
            }
            cx.on_app_quit(move |cx| {
                view.update(cx, |workspace, cx| workspace.persist_workspace(cx));
                std::future::ready(())
            })
            .detach();
            cx.on_window_closed(|cx, _| {
                if cx.windows().is_empty() {
                    cx.quit();
                }
            })
            .detach();
            cx.activate(true);
        });
}

#[cfg(feature = "visual-check")]
fn capture_visuals(
    handle: AnyWindowHandle,
    view: Entity<SqlWorkspace>,
    output: std::path::PathBuf,
    cluster_fixture: Option<std::path::PathBuf>,
    socket_fixture: Option<String>,
    cx: &mut App,
) {
    use gpui_kit::test::{TestEventExt as _, TestWindowExt as _};
    use reddb_gpui::data::TableExplorer;
    use std::time::Duration;
    std::fs::create_dir_all(&output).expect("create comparison directory");
    cx.spawn(async move |cx| {
        let l = Layout::load();
        for delta in [2., 0.] {
            handle
                .update(cx, |_, window, _| {
                    window.resize(size(
                        px(l.capture_width - delta),
                        px(l.capture_height - delta),
                    ));
                })
                .expect("size the DirectX capture window");
            cx.background_executor()
                .timer(Duration::from_millis(160))
                .await;
        }
        handle
            .update(cx, |_, window, cx| {
                view.update(cx, |workspace, cx| {
                    workspace.active_document_mut().unwrap().clear_result();
                    cx.notify();
                });
                window.render_frame(cx);
                window.click("execute", cx);
            })
            .expect("execute the query through the GPUI button");
        let mut report = wait_for_snapshot(handle, &view, cx).await;
        assert_eq!(report["streamed"], true);
        handle
            .update(cx, |_, window, cx| {
                window.click("execute", cx);
                window.render_frame(cx);
                window.click("cancel-query", cx);
            })
            .expect("cancel the query from the native toolbar");
        let deadline = std::time::Instant::now() + Duration::from_secs(10);
        loop {
            let cancelled = handle
                .update(cx, |_, _, cx| {
                    view.read(cx)
                        .active_document()
                        .is_some_and(|document| document.cancelled && !document.running)
                })
                .expect("check the cancellation status");
            if cancelled {
                break;
            }
            assert!(
                std::time::Instant::now() < deadline,
                "the native cancellation did not finish"
            );
            cx.background_executor()
                .timer(Duration::from_millis(30))
                .await;
        }
        report["cancelled"] = true.into();
        handle
            .update(cx, |_, window, cx| {
                window.render_frame(cx);
                window.click("execute", cx);
            })
            .expect("reuse the query editor after cancellation");
        assert_eq!(
            wait_for_snapshot(handle, &view, cx).await["rows"],
            report["rows"]
        );
        for scheme in Scheme::ALL {
            handle
                .update(cx, |_, window, cx| {
                    view.update(cx, |workspace, cx| {
                        workspace.appearance.set_scheme(scheme, cx);
                        for doc in &mut workspace.documents {
                            if let Some(Ok(result)) = &mut doc.result {
                                result.elapsed = Duration::ZERO;
                            }
                        }
                        cx.notify();
                    });
                    window.render_frame(cx);
                })
                .expect("prepare a rendered frame");
            cx.background_executor()
                .timer(Duration::from_millis(220))
                .await;
            handle
                .update(cx, |_, window, cx| {
                    window.render_frame(cx);
                    window.pointer_move(point(px(-16.), px(-16.)), None, cx);
                    let image = window.render_to_image().expect("read GPUI DirectX frame");
                    image
                        .save(output.join(format!("gpui-{}.png", scheme.key())))
                        .expect("save GPUI PNG");
                })
                .expect("capture the GPUI frame");
        }
        for scheme in Scheme::ALL {
            handle
                .update(cx, |_, window, cx| {
                    view.update(cx, |workspace, cx| {
                        workspace.appearance.set_scheme(scheme, cx);
                        workspace.active = Some(1);
                        if let Some(doc) = workspace.active_document_mut() {
                            doc.explorer_open = true;
                        }
                        cx.notify();
                    });
                    window.render_frame(cx);
                    window
                        .within(("result", 0_usize))
                        .click(("cell", 3_usize), cx);
                    window.click(TableExplorer::inspect_id("table-explorer"), cx);
                    assert!(window.has_active_dialog(cx));
                    window.pointer_move(point(px(-16.), px(-16.)), None, cx);
                })
                .expect("open the JSON inspector");
            cx.background_executor()
                .timer(Duration::from_millis(220))
                .await;
            handle
                .update(cx, |_, window, cx| {
                    window.render_frame(cx);
                    window
                        .render_to_image()
                        .expect("read inspector frame")
                        .save(output.join(format!("json-{}.png", scheme.key())))
                        .expect("save inspector PNG");
                    window.press("escape", cx);
                })
                .expect("capture the JSON inspector");
        }
        for scheme in Scheme::ALL {
            handle
                .update(cx, |_, window, cx| {
                    view.update(cx, |workspace, cx| {
                        workspace.appearance.set_scheme(scheme, cx);
                        workspace.show_connections = true;
                        cx.notify();
                    });
                    window.blur(cx);
                    window.render_frame(cx);
                    window.pointer_move(point(px(-16.), px(-16.)), None, cx);
                })
                .expect("open the connections workspace");
            cx.background_executor()
                .timer(Duration::from_millis(220))
                .await;
            handle
                .update(cx, |_, window, cx| {
                    window.render_frame(cx);
                    window
                        .render_to_image()
                        .expect("read connections frame")
                        .save(output.join(format!("connections-{}.png", scheme.key())))
                        .expect("save connections PNG");
                })
                .expect("capture the connections workspace");
        }
        handle
            .update(cx, |_, window, cx| {
                view.update(cx, |workspace, cx| workspace.open_query_screen(window, cx));
                window.render_frame(cx);
                window
                    .within("schema-tree")
                    .click(("tree-node", 0_usize), cx);
                window.render_frame(cx);
                window.click("open-collection", cx);
            })
            .expect("open the selected collection from the schema tree");
        let preview = wait_for_snapshot(handle, &view, cx).await;
        assert_eq!(preview["collection"], "database_instances");
        report["collection_preview"] = preview;
        handle
            .update(cx, |_, window, cx| {
                window.render_frame(cx);
                assert!(
                    window
                        .within(("result", 0_usize))
                        .find(("cell", 0_usize))
                        .bounds()
                        .size
                        .height
                        > px(0.),
                    "collection preview renders a visible data cell",
                );
                window
                    .render_to_image()
                    .expect("read collection preview frame")
                    .save(output.join("gpui-collection.png"))
                    .expect("save GPUI collection preview");
            })
            .expect("capture the collection preview");
        handle
            .update(cx, |_, window, cx| {
                window.click(("result-renderer", 4_usize), cx);
                window.render_frame(cx);
                window.click(("result-record", 0_usize), cx);
                window.render_frame(cx);
                assert!(window.has_active_dialog(cx));
                window.close_dialog(cx);
            })
            .expect("override the table renderer with the JSON record list and inspect a record");
        for (name, expected, renderer) in [
            (
                "verification_documents",
                "Guia da verificação",
                renderers::Renderer::Document,
            ),
            (
                "verification_kv",
                "fixture value",
                renderers::Renderer::KeyValue,
            ),
        ] {
            handle
                .update(cx, |_, window, cx| {
                    window.render_frame(cx);
                    let node = view
                        .read(cx)
                        .schema
                        .iter()
                        .position(|collection| collection.name == name)
                        .unwrap();
                    window.within("schema-tree").click(("tree-node", node), cx);
                    window.render_frame(cx);
                    window.click("open-collection", cx);
                })
                .expect("open the model-specific collection from the schema tree");
            let snapshot = wait_for_snapshot(handle, &view, cx).await;
            assert_eq!(snapshot["collection"], name);
            assert!(snapshot["rows"].to_string().contains(expected));
            handle
                .update(cx, |_, window, cx| {
                    let document = view.read(cx).active_document().unwrap();
                    assert!(
                        renderers::Renderer::auto(document.collection_model.as_deref(), None)
                            == renderer
                    );
                    window.render_frame(cx);
                    window.find(("result-record", 0_usize));
                    window
                        .render_to_image()
                        .expect("read collection render")
                        .save(output.join(format!("gpui-{name}.png")))
                        .expect("save model-specific collection frame");
                    window.click(("result-record", 0_usize), cx);
                    window.render_frame(cx);
                    assert!(window.has_active_dialog(cx));
                    window.close_dialog(cx);
                })
                .expect("inspect a real record in the automatically selected renderer");
        }
        report["explorers"] = serde_json::json!({ "document": true, "kv": true, "json": true });
        let cdc_api = handle.update(cx, |_, window, cx| {
            let api = view.read(cx).connections.active_http().expect("active HTTP API");
            window.render_frame(cx);
            window.click("collection-changes", cx);
            assert!(window.has_active_dialog(cx));
            api
        }).expect("open the CDC inspector from the KV collection");
        let event = query::worker().spawn_blocking(move || {
            use serde_json::{Value, json};
            let current: Value = cdc_api.get("/changes").expect("read current CDC position");
            let cursor = current["next_lsn"].as_u64().unwrap().to_string();
            let write: Value = cdc_api.post("/query", &json!({"query": "KV PUT verification_kv.live_check = 'change observed'"})).unwrap();
            assert_eq!(write["ok"], true);
            let batch: Value = cdc_api.get_with_query("/changes", &[("since_lsn", &cursor)]).unwrap();
            batch["events"].as_array().unwrap().iter().find(|event| event["collection"] == "verification_kv" && event["operation"] == "insert")
                .and_then(|event| event["lsn"].as_u64()).expect("the write produces a CDC event") as usize
        }).await.expect("read the reference CDC event");
        let deadline = std::time::Instant::now() + Duration::from_secs(6);
        loop {
            let visible = handle.update(cx, |_, window, cx| {
                window.render_frame(cx);
                window.try_find(("change-event", event)).is_some()
            }).expect("find the new event in the GPUI list");
            if visible { break; }
            assert!(std::time::Instant::now() < deadline, "the native CDC view did not receive a new event");
            cx.background_executor().timer(Duration::from_millis(75)).await;
        }
        handle.update(cx, |_, window, cx| {
            window.render_to_image().unwrap().save(output.join("gpui-live-changes.png")).unwrap();
            window.click(("change-filter", 0_usize), cx);
            window.render_frame(cx);
            assert!(window.try_find(("change-event", event)).is_none());
            window.click("change-pause", cx);
            window.click("change-clear", cx);
            window.close_dialog(cx);
        }).expect("filter and pause the live changes view");
        report["cdc"] = serde_json::json!({ "received": true, "filtered": true, "collection": "verification_kv" });
        handle.update(cx, |_, window, cx| {
            window.render_frame(cx);
            let node = view.read(cx).schema.iter().position(|collection| collection.name == "verification_edits").unwrap();
            window.within("schema-tree").click(("tree-node", node), cx);
            window.render_frame(cx);
            window.click("open-collection", cx);
        }).expect("open the editable table preview");
        let editable = wait_for_snapshot(handle, &view, cx).await;
        let title = editable["columns"].as_array().unwrap().iter().position(|column| column == "title").unwrap();
        handle.update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.within(("result", 0_usize)).click(("cell", title + 1), cx);
            window.render_frame(cx);
            window.click("edit-cell", cx);
            window.render_frame(cx);
            window.click("edit-cell-value", cx);
            window.press("ctrl-a", cx);
            window.input("\"after\"", cx);
            window.click("stage-cell", cx);
        }).expect("stage a change to a real table cell");
        handle.update(cx, |_, window, cx| {
            assert_eq!(view.read(cx).edits.read(cx).len(), 1);
            window.render_frame(cx);
            window.click("open-edit-review", cx);
            window.render_frame(cx);
            window.render_to_image().unwrap().save(output.join("gpui-review-edits.png")).unwrap();
            window.click("apply-staged", cx);
        }).expect("review and confirm the table cell change");
        let deadline = std::time::Instant::now() + Duration::from_secs(10);
        loop {
            let applied = handle.update(cx, |_, _, cx| {
                let workspace = view.read(cx);
                if let Some(error) = workspace.edits.read(cx).error() { panic!("confirmed edit failed: {error}"); }
                workspace.edits.read(cx).len() == 0 && workspace.active_document().and_then(|document| document.result.as_ref())
                    .and_then(|result| result.as_ref().ok()).is_some_and(|result| result.records[0][title] == "after")
            }).unwrap();
            if applied { break; }
            assert!(std::time::Instant::now() < deadline, "native preview never showed the applied table change");
            cx.background_executor().timer(Duration::from_millis(75)).await;
        }
        handle.update(cx, |_, window, cx| window.close_dialog(cx)).unwrap();
        report["edits"] = serde_json::json!({ "staged": true, "reviewed": true, "applied": true });
        report["edit_conflict"] = edits::capture_partial(handle, &view, cx, &output).await;
        report["model_edits"] = Box::pin(edits::capture_models(handle, &view, cx, &output)).await;
        report["ask"] = Box::pin(capture_administration(handle, &view, cx, 6, "ask", &output)).await;
        report["ask_sources"] = Box::pin(ask::capture_sources(handle, &view, cx, &output)).await;
        handle.update(cx, |_, window, cx| {
            view.update(cx, |workspace, cx| workspace.open_query_screen(window, cx))
        }).unwrap();
        report["specialized_explorers"] = specialized::capture::run(handle, &view, cx, &output).await;
        report["model_edits"]["graph"] = Box::pin(edits::capture_graph_properties(handle, &view, cx, &output)).await;
        report["model_edits"]["conditional_guards"] = Box::pin(edits::capture_conditional_guards(handle, &view, cx, &output)).await;
        report["model_edits"]["vector"] = Box::pin(edits::capture_vector_edits(handle, &view, cx, &output)).await;
        report["catalog"] = specialized::capture::run_catalog(handle, &view, cx, &output).await;
        report["connection_link"] = specialized::capture::run_link(handle, &view, cx, &output).await;
        report["cluster"] = Box::pin(cluster::capture::run(handle, &view, cx, &output, cluster_fixture.as_deref())).await;
        for (destination, name) in [
            (4, "security"),
            (5, "analytics"),
            (7, "settings"),
        ] {
            report[name] =
                capture_administration(handle, &view, cx, destination, name, &output).await;
            if destination == 5 {
                report["analytics_interactions"] = capture_analytics_charts(handle, &view, cx, &output).await;
            }
        }
        report["requests"] = Box::pin(requests::capture(handle, &view, cx, &output)).await;
        report["unix_socket"] = serde_json::json!(specialized::capture::run_socket_link(handle, &view, cx, &output, socket_fixture.as_deref()).await);
        std::fs::write(
            output.join("native-query.json"),
            serde_json::to_vec_pretty(&report).expect("serialize reference query"),
        )
        .expect("write native query evidence");
        cx.update(|cx| cx.quit());
    })
    .detach();
}

#[cfg(feature = "visual-check")]
async fn capture_administration(
    handle: AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut AsyncApp,
    destination: usize,
    name: &str,
    output: &std::path::Path,
) -> serde_json::Value {
    use gpui_kit::test::TestWindowExt as _;
    use std::time::{Duration, Instant};

    handle
        .update(cx, |_, window, cx| {
            window
                .within("workspace-rail")
                .click(("rail-destination", destination), cx);
            window.render_frame(cx);
            if destination == 6 {
                window.click(("ask-suggestion", 0_usize), cx);
            }
        })
        .expect("open the native administration page");
    let mut metric_selected = false;
    let mut asked_follow_up = false;
    let mut wrote_settings = false;
    let deadline = Instant::now() + Duration::from_secs(12);
    loop {
        let evidence = handle
            .update(cx, |_, window, cx| {
                let workspace = view.read(cx);
                let evidence = match workspace
                    .administration
                    .as_ref()
                    .expect("administration page")
                {
                    Administration::Security(view) => view.read(cx).evidence(),
                    Administration::Analytics(view) => view.read(cx).evidence(),
                    Administration::Ask(view) => view.read(cx).evidence(),
                    Administration::Settings(view) => view.read(cx).evidence(),
                }?;
                if destination == 5 {
                    if !metric_selected {
                        assert!(
                            evidence["metrics"].as_u64().unwrap_or_default() > 0,
                            "test metric missing"
                        );
                        let Administration::Analytics(analytics) =
                            workspace.administration.as_ref().unwrap()
                        else {
                            unreachable!()
                        };
                        let index = analytics
                            .read(cx)
                            .metric_index("demo.queue_depth")
                            .expect("gauge fixture");
                        window.render_frame(cx);
                        window.click(("metric-selector", index), cx);
                        metric_selected = true;
                        return None;
                    }
                    if evidence["samples"].is_null() {
                        assert!(
                            evidence["error"].is_null(),
                            "analytics series failed: {evidence}"
                        );
                        return None;
                    }
                }
                if destination == 7 {
                    if !wrote_settings {
                        assert!(
                            evidence["count"].as_u64().unwrap_or_default() > 0,
                            "test config missing"
                        );
                        if let Administration::Settings(settings) =
                            workspace.administration.as_ref().unwrap()
                        {
                            let settings = settings.clone();
                            settings.update(cx, |settings, cx| settings.fill_check(window, cx));
                        }
                        window.render_frame(cx);
                        window.click("settings-save", cx);
                        wrote_settings = true;
                        return None;
                    }
                    assert_eq!(
                        evidence["check_value"], true,
                        "saved configuration: {evidence}"
                    );
                }
                if destination == 6 {
                    assert!(evidence["error"].is_null(), "Ask failed: {evidence}");
                    if !asked_follow_up {
                        assert_eq!(evidence["turns"], 1);
                        window.click("ask-question", cx);
                        window.input("Pode resumir a resposta anterior?", cx);
                        window.click("send-ask", cx);
                        asked_follow_up = true;
                        return None;
                    }
                    assert_eq!(evidence["turns"], 2);
                    assert_eq!(evidence["question"], "Pode resumir a resposta anterior?");
                    window.render_frame(cx);
                    window.find(("ask-turn", 0_usize));
                    window.find(("ask-turn", 1_usize));
                }
                window.render_frame(cx);
                window
                    .render_to_image()
                    .expect("read administration frame")
                    .save(output.join(format!("gpui-{name}.png")))
                    .expect("save administration frame");
                Some(evidence)
            })
            .expect("read the native administration page");
        if let Some(evidence) = evidence {
            return evidence;
        }
        assert!(Instant::now() < deadline, "{name} did not become ready");
        cx.background_executor()
            .timer(Duration::from_millis(50))
            .await;
    }
}

#[cfg(feature = "visual-check")]
async fn capture_analytics_charts(
    handle: AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut AsyncApp,
    output: &std::path::Path,
) -> serde_json::Value {
    use gpui_kit::test::TestWindowExt as _;
    use gpui_kit::{point, px};
    use std::time::{Duration, Instant};

    let analytics = handle
        .update(cx, |_, _, cx| {
            let Administration::Analytics(view) = view.read(cx).administration.as_ref().unwrap()
            else {
                unreachable!()
            };
            view.clone()
        })
        .unwrap();
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.hover("metric-chart", cx);
            assert_eq!(analytics.read(cx).chart_evidence()["hover"], true);
            window.click("metric-chart", cx);
            assert_eq!(analytics.read(cx).chart_evidence()["selected"], true);
            window.click("metric-clear-selection", cx);
            assert_eq!(analytics.read(cx).chart_evidence()["selected"], false);
        })
        .unwrap();
    let mut report =
        serde_json::json!({"gauge_area": true, "hover": true, "sample_selection": true});
    for (name, file, count) in [
        ("demo.requests", "counter", 2),
        ("demo.request_duration", "histogram", 3),
    ] {
        handle
            .update(cx, |_, window, cx| {
                window.render_frame(cx);
                let index = analytics
                    .read(cx)
                    .metric_index(name)
                    .expect("metric fixture");
                window.click(("metric-selector", index), cx);
                if file == "counter" {
                    window.click(("metric-range", 0_usize), cx);
                }
            })
            .unwrap();
        let deadline = Instant::now() + Duration::from_secs(12);
        loop {
            let evidence = handle
                .update(cx, |_, _, cx| analytics.read(cx).evidence().unwrap())
                .unwrap();
            assert!(
                evidence["error"].is_null(),
                "metric {name} failed: {evidence}"
            );
            if evidence["selected"] == name
                && evidence["samples"]
                    .as_u64()
                    .is_some_and(|samples| samples > 0)
            {
                assert_eq!(evidence["series"], count);
                break;
            }
            assert!(
                Instant::now() < deadline,
                "metric {name} timed out: {evidence}"
            );
            cx.background_executor()
                .timer(Duration::from_millis(50))
                .await;
        }
        report[file] = handle
            .update(cx, |_, window, cx| {
                window.render_frame(cx);
                let bounds = window.find("metric-chart").bounds();
                let origin = bounds.origin + point(px(20.), bounds.size.height * 0.4);
                let to = origin + point(bounds.size.width * 0.55, px(0.));
                window.drag(origin, to, cx);
                assert_eq!(analytics.read(cx).chart_evidence()["range"], true);
                window.render_frame(cx);
                window
                    .render_to_image()
                    .unwrap()
                    .save(output.join(format!("gpui-analytics-{file}.png")))
                    .unwrap();
                window.click("metric-clear-selection", cx);
                assert_eq!(analytics.read(cx).chart_evidence()["range"], false);
                window.click(("metric-legend", 0_usize), cx);
                assert_eq!(analytics.read(cx).chart_evidence()["hidden"], 1);
                window.click(("metric-legend", 0_usize), cx);
                assert_eq!(analytics.read(cx).chart_evidence()["hidden"], 0);
                let result = analytics.read(cx).chart_evidence();
                assert_eq!(result["window_seconds"], 900);
                serde_json::json!({
                    "labels": result["labels"],
                    "brushed_range": true,
                    "legend_toggled": true,
                    "window_seconds": result["window_seconds"]
                })
            })
            .unwrap();
    }
    handle
        .update(cx, |_, window, cx| {
            let index = analytics.read(cx).metric_index("demo.saturation").unwrap();
            window.click(("metric-selector", index), cx);
        })
        .unwrap();
    let deadline = Instant::now() + Duration::from_secs(12);
    loop {
        let shown = handle
            .update(cx, |_, window, cx| {
                window.render_frame(cx);
                assert!(analytics.read(cx).evidence().unwrap()["error"].is_null());
                if window.try_find(("metric-gauge-value", 0_usize)).is_none() {
                    return false;
                }
                window
                    .render_to_image()
                    .unwrap()
                    .save(output.join("gpui-analytics-ratio.png"))
                    .unwrap();
                window.click("metric-gauge-history", cx);
                window.render_frame(cx);
                window.find("metric-chart");
                assert_eq!(analytics.read(cx).chart_evidence()["history"], true);
                true
            })
            .unwrap();
        if shown {
            break;
        }
        assert!(Instant::now() < deadline, "ratio gauge timed out");
        cx.background_executor()
            .timer(Duration::from_millis(50))
            .await;
    }
    report["ratio_kpi"] = true.into();
    report["ratio_history"] = true.into();
    report
}
#[cfg(feature = "visual-check")]
async fn wait_for_snapshot(
    handle: AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut AsyncApp,
) -> serde_json::Value {
    use std::time::{Duration, Instant};

    let deadline = Instant::now() + Duration::from_secs(10);
    loop {
        let snapshot = handle
            .update(cx, |_, _, cx| {
                let workspace = view.read(cx);
                let source = workspace.appearance.source();
                let document = workspace.active_document()?;
                if document.running {
                    return None;
                }
                let result = document.result.as_ref()?.as_ref().expect("RedWire result");
                Some(serde_json::json!({
                    "design_system_revision": source.revision,
                    "brand": source.brand,
                    "query": document.editor.read(cx).value().as_str(),
                    "collection": document.collection,
                    "streamed": document.streamed,
                    "columns": result.columns,
                    "rows": result.records,
                }))
            })
            .expect("read the query result from the desktop workspace");
        if let Some(snapshot) = snapshot {
            return snapshot;
        }
        assert!(Instant::now() < deadline, "the GPUI query did not finish");
        cx.background_executor()
            .timer(Duration::from_millis(50))
            .await;
    }
}
