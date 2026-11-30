use crate::{SqlWorkspace, query::QueryResult};
use gpui_kit::component::input::{EditorState, InputEvent, InputState};
use gpui_kit::{App, AppContext, Context, Entity, FocusHandle, SharedString, Subscription, Window};
use reddb_gpui::data::{DataColumn, DataTable, TableExplorer};
use serde_json::Value;
use std::collections::HashSet;

pub(crate) struct SqlDocument {
    pub(crate) id: usize,
    pub(crate) filename: SharedString,
    pub(crate) collection: Option<String>,
    pub(crate) collection_model: Option<String>,
    pub(crate) system_collection: bool,
    pub(crate) renderer: Option<crate::renderers::Renderer>,
    pub(crate) result_page: usize,
    pub(crate) specialized: crate::specialized::State,
    initial_sql: String,
    pub(crate) editor: Entity<EditorState>,
    _editor_observer: Subscription,
    pub(crate) filters: Vec<Entity<InputState>>,
    filter_observers: Vec<Subscription>,
    pub(crate) explorer: Option<TableExplorer>,
    pub(crate) graph_controls: Option<GraphControls>,
    pub(crate) explorer_open: bool,
    search_observer: Option<Subscription>,
    result_revision: usize,
    preview_pending: bool,
    pub(crate) result: Option<Result<QueryResult, String>>,
    pub(crate) running: bool,
    pub(crate) stream: Option<crate::stream::Cancellation>,
    pub(crate) cancelled: bool,
    pub(crate) streamed: bool,
}

pub(crate) struct GraphControls {
    pub(crate) filter: Entity<InputState>,
    pub(crate) limit: Entity<InputState>,
    pub(crate) focus: FocusHandle,
    _subscriptions: [Subscription; 2],
}

impl GraphControls {
    fn new(id: usize, window: &mut Window, cx: &mut Context<SqlWorkspace>) -> Self {
        let filter = cx.new(|cx| InputState::new(window, cx).placeholder("Rótulo ou ID"));
        let limit = cx.new(|cx| InputState::new(window, cx).default_value("350"));
        let subscriptions = [&filter, &limit].map(|input| {
            cx.subscribe(input, move |workspace, _, event: &InputEvent, cx| {
                if matches!(event, InputEvent::Change)
                    && let Some(doc) = workspace.documents.iter_mut().find(|doc| doc.id == id)
                {
                    doc.specialized.clear_graph_selection();
                    doc.result_page = 0;
                    cx.notify();
                }
            })
        });
        Self {
            filter,
            limit,
            focus: cx.focus_handle().tab_index(0).tab_stop(true),
            _subscriptions: subscriptions,
        }
    }
}
impl SqlDocument {
    pub(crate) fn new(
        id: usize,
        filename: impl Into<SharedString>,
        sql: &str,
        window: &mut Window,
        cx: &mut Context<SqlWorkspace>,
    ) -> Self {
        let editor = cx.new(|cx| {
            EditorState::new(window, cx)
                .language("sql")
                .line_number(false)
                .folding(false)
                .default_value(sql)
        });
        let editor_observer = cx.observe(&editor, |workspace, _, cx| {
            workspace.schedule_persistence(cx);
            cx.notify();
        });
        Self {
            id,
            filename: filename.into(),
            collection: None,
            collection_model: None,
            system_collection: false,
            renderer: None,
            result_page: 0,
            specialized: crate::specialized::State::default(),
            initial_sql: sql.to_owned(),
            editor,
            _editor_observer: editor_observer,
            filters: Vec::new(),
            filter_observers: Vec::new(),
            explorer: None,
            graph_controls: None,
            explorer_open: false,
            search_observer: None,
            result_revision: 0,
            preview_pending: false,
            result: None,
            running: false,
            stream: None,
            cancelled: false,
            streamed: false,
        }
    }

    pub(crate) fn dirty(&self, cx: &App) -> bool {
        self.editor.read(cx).value().as_str() != self.initial_sql
    }

    pub(crate) fn restore(
        draft: &crate::persistence::Draft,
        window: &mut Window,
        cx: &mut Context<SqlWorkspace>,
    ) -> Self {
        let document = Self::new(
            draft.id,
            draft.filename.clone(),
            &draft.baseline,
            window,
            cx,
        );
        if draft.sql != draft.baseline {
            document.editor.update(cx, |editor, cx| {
                editor.set_value(draft.sql.clone(), window, cx);
            });
        }
        document
    }

    pub(crate) fn draft(&self, cx: &App) -> Option<crate::persistence::Draft> {
        self.collection
            .is_none()
            .then(|| crate::persistence::Draft {
                id: self.id,
                filename: self.filename.to_string(),
                baseline: self.initial_sql.clone(),
                sql: self.editor.read(cx).value().to_string(),
            })
    }

    pub(crate) fn grid(&self) -> Option<&DataTable> {
        self.explorer.as_ref().map(TableExplorer::grid)
    }

    pub(crate) fn clear_result(&mut self) {
        if let Some(stream) = self.stream.take() {
            stream.cancel();
        }
        self.running = false;
        self.cancelled = false;
        self.streamed = false;
        self.result = None;
        self.preview_pending = false;
        self.result_page = 0;
        self.specialized = crate::specialized::State::default();
        self.explorer_open = false;
        self.explorer = None;
        self.filters.clear();
        self.filter_observers.clear();
        self.search_observer = None;
    }

    pub(crate) fn inspection(&self) -> Option<(String, Value)> {
        let explorer = self.explorer.as_ref()?;
        let record = explorer.active_record()?;
        let result = self.result.as_ref()?.as_ref().ok()?;
        let values = &result.records[record.source_index];
        if let Some((_, column)) = explorer.grid().active_cell()
            && let value @ (Value::Object(_) | Value::Array(_)) = &values[column]
        {
            return Some((format!("{} · JSON", result.columns[column]), value.clone()));
        }
        if let Some((_, column)) = explorer.grid().active_cell()
            && let Some(text) = values[column].as_str()
            && matches!(text.trim_start().as_bytes().first(), Some(b'{' | b'['))
            && let Ok(value @ (Value::Object(_) | Value::Array(_))) = serde_json::from_str(text)
        {
            return Some((format!("{} · JSON", result.columns[column]), value));
        }
        self.record_detail(record.source_index, false)
    }

    pub(crate) fn record_detail(&self, index: usize, document: bool) -> Option<(String, Value)> {
        let result = self.result.as_ref()?.as_ref().ok()?;
        let values = result.records.get(index)?;
        if document
            && let Some(column) = result.columns.iter().position(|name| name == "body")
            && matches!(values[column], Value::Object(_) | Value::Array(_))
        {
            return Some(("Corpo do documento".into(), values[column].clone()));
        }
        let fields = result.columns.iter().zip(values);
        let unique = result.columns.iter().collect::<HashSet<_>>().len() == result.columns.len();
        let value = if unique {
            Value::Object(
                fields
                    .map(|(name, value)| (name.clone(), value.clone()))
                    .collect(),
            )
        } else {
            Value::Array(
                fields
                    .map(|(name, value)| serde_json::json!({"column": name, "value": value}))
                    .collect(),
            )
        };
        Some(("Inspecionar registro".into(), value))
    }

    fn result_keys(&self, rows: usize) -> Vec<SharedString> {
        (0..rows)
            .map(|index| {
                SharedString::from(format!("{}:{}:{index}", self.id, self.result_revision))
            })
            .collect()
    }

    pub(crate) fn refresh_edit_preview(&mut self, queue: &crate::edits::Queue) {
        let Some(result) = self.result.as_ref().and_then(|result| result.as_ref().ok()) else {
            return;
        };
        let pending = queue.preview_rows(self.collection.as_deref(), result);
        if pending.is_none() && !self.preview_pending {
            return;
        }
        self.preview_pending = pending.is_some();
        let rows = pending.unwrap_or_else(|| {
            result
                .rows
                .iter()
                .map(|row| row.iter().cloned().map(SharedString::from).collect())
                .collect()
        });
        let keys = self.result_keys(rows.len());
        if let Some(explorer) = &mut self.explorer {
            explorer
                .replace_rows(rows, keys)
                .expect("pending preview is rectangular");
        }
    }

    pub(crate) fn set_result(
        &mut self,
        result: Result<QueryResult, String>,
        window: &mut Window,
        cx: &mut Context<SqlWorkspace>,
    ) {
        if let Ok(result) = &result
            && !result.columns.is_empty()
        {
            if self.graph_controls.is_none()
                && (self
                    .collection_model
                    .as_deref()
                    .is_some_and(|model| model.eq_ignore_ascii_case("graph"))
                    || crate::specialized::detect(result)
                        == Some(crate::renderers::Renderer::Graph))
            {
                self.graph_controls = Some(GraphControls::new(self.id, window, cx));
            }
            self.result_revision += 1;
            let keys = self.result_keys(result.rows.len());
            let rows = result
                .rows
                .iter()
                .map(|row| row.iter().cloned().map(SharedString::from).collect())
                .collect();
            if let Some(explorer) = self.explorer.as_mut().filter(|explorer| {
                explorer
                    .grid()
                    .columns()
                    .iter()
                    .map(|column| column.label.as_str())
                    .eq(result.columns.iter().map(String::as_str))
            }) {
                explorer
                    .replace_rows(rows, keys)
                    .expect("RedDB snapshot is rectangular");
            } else {
                let columns = result
                    .columns
                    .iter()
                    .enumerate()
                    .map(|(index, name)| {
                        let column = DataColumn::new(name.clone());
                        if !result.rows.is_empty()
                            && result.rows.iter().all(|row| {
                                row[index] == "NULL" || row[index].parse::<f64>().is_ok()
                            })
                        {
                            column.numeric()
                        } else {
                            column
                        }
                    })
                    .collect();
                let grid = DataTable::new("sql-results", "Tabela de resultados", columns, rows, cx)
                    .expect("RedDB snapshot is rectangular")
                    .with_row_numbers();
                let explorer = TableExplorer::new(
                    "table-explorer",
                    grid,
                    keys,
                    "Buscar nos resultados…",
                    window,
                    cx,
                )
                .expect("RedDB snapshot has one key per row");
                let id = self.id;
                self.search_observer = Some(cx.observe(
                    explorer.search_state(),
                    move |workspace, state, cx| {
                        if let Some(explorer) = workspace
                            .documents
                            .iter_mut()
                            .find(|doc| doc.id == id)
                            .and_then(|doc| doc.explorer.as_mut())
                        {
                            explorer.set_search(state.read(cx).value().as_str());
                            cx.notify();
                        }
                    },
                ));
                self.explorer = Some(explorer);
                self.filters.clear();
                self.filter_observers.clear();
                for index in 0..result.columns.len() {
                    let field = cx.new(|cx| InputState::new(window, cx));
                    self.filter_observers
                        .push(cx.observe(&field, move |workspace, state, cx| {
                            if let Some(explorer) = workspace
                                .documents
                                .iter_mut()
                                .find(|doc| doc.id == id)
                                .and_then(|doc| doc.explorer.as_mut())
                            {
                                explorer.set_filter(index, state.read(cx).value().as_str());
                                cx.notify();
                            }
                        }));
                    self.filters.push(field);
                }
            }
        } else {
            self.explorer = None;
            self.search_observer = None;
            self.filters.clear();
            self.filter_observers.clear();
        }
        self.preview_pending = false;
        self.result = Some(result);
    }
}
