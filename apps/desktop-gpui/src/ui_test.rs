use super::{SqlWorkspace, configure};
use gpui_kit::component::{ActiveTheme, WindowExt};
use gpui_kit::test::{TestQueryExt, TestWindowExt};
use gpui_kit::{
    AnyWindowHandle, AppContext, Bounds, ElementId, Entity, Focusable, HeadlessAppContext, Role,
    WindowBounds, WindowOptions, point, px, rgba, size,
};
use reddb_gpui::{
    Density, Scheme,
    app::{ApplicationWorkspace, SplitView},
    data::{SortDirection, TableExplorer},
};
use std::sync::Arc;
use std::time::{Duration, Instant};

pub(crate) fn wait_for_workspace(
    app: &mut HeadlessAppContext,
    handle: AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    ready: impl Fn(&SqlWorkspace) -> bool,
) {
    let deadline = Instant::now() + Duration::from_secs(10);
    loop {
        app.run_until_parked();
        if app
            .update_window(handle, |_, _, cx| ready(view.read(cx)))
            .unwrap()
        {
            return;
        }
        assert!(
            Instant::now() < deadline,
            "the RedDB operation did not finish"
        );
        std::thread::sleep(Duration::from_millis(5));
    }
}

pub(crate) fn select_scheme(window: &mut gpui_kit::Window, cx: &mut gpui_kit::App, scheme: Scheme) {
    window.render_frame(cx);
    assert!(window.try_find(scheme.key()).is_none());
    window.click("application-settings", cx);
    assert!(window.has_active_dialog(cx));
    window.click(scheme.key(), cx);
    window.close_dialog(cx);
    window.render_frame(cx);
}

fn open_test_workspace() -> (HeadlessAppContext, AnyWindowHandle, Entity<SqlWorkspace>) {
    let address = std::env::var("REDBB_GPUI_TEST_ADDRESS").expect("RedDB test address");
    let (mut context, window, view) =
        open_test_workspace_with_store(Ok(super::ProfileStore::memory()));
    context
        .update_window(window, |_, window, cx| {
            view.update(cx, |workspace, cx| {
                workspace.load_reference(&address, None, window, cx)
            })
            .unwrap();
        })
        .unwrap();
    (context, window, view)
}

#[test]
fn command_palette_and_local_workspace_survive_reopening() {
    let directory = tempfile::tempdir().unwrap();
    let catalog = directory.path().join("connections.json");
    let store = || super::ProfileStore::open(catalog.clone());
    let workspace_file = catalog.with_extension("workspace.json");
    let (mut app, handle, view) = open_test_workspace_with_store(store());
    app.update_window(handle, |_, window, cx| {
        view.update(cx, |workspace, cx| workspace.open_query_screen(window, cx));
        window.render_frame(cx);
        window.press("ctrl-k", cx);
        window.render_frame(cx);
        assert!(window.has_active_dialog(cx));
        window.click("command-search", cx);
        window.input("nova consulta", cx);
        window.press("enter", cx);
    })
    .unwrap();
    app.run_until_parked();
    app.update_window(handle, |_, window, cx| {
        assert!(!window.has_active_dialog(cx));
        let editor = view.read(cx).active_document().unwrap().editor.clone();
        editor.update(cx, |field, cx| field.set_value("SELECT 777", window, cx));
        select_scheme(window, cx, Scheme::Dark);
        view.update(cx, |workspace, cx| {
            workspace.table_density = Some(Density::Compact);
            workspace.schedule_persistence(cx);
        });
    })
    .unwrap();
    app.run_until_parked();
    app.advance_clock(Duration::from_millis(200));
    app.run_until_parked();
    assert!(
        std::fs::read_to_string(&workspace_file)
            .unwrap()
            .contains("SELECT 777")
    );
    drop(app);

    let (mut reopened, window, view) = open_test_workspace_with_store(store());
    reopened
        .update_window(window, |_, _, cx| {
            let state = view.read(cx);
            assert_eq!(state.appearance.scheme(), Scheme::Dark);
            assert_eq!(state.table_density, Some(Density::Compact));
            assert_eq!(state.documents.len(), 2);
            let draft = state.active_document().unwrap();
            assert_eq!(draft.editor.read(cx).value().as_str(), "SELECT 777");
            assert!(draft.dirty(cx));
        })
        .unwrap();
}

pub(crate) fn open_test_workspace_with_store(
    store: Result<super::ProfileStore, String>,
) -> (HeadlessAppContext, AnyWindowHandle, Entity<SqlWorkspace>) {
    let text_system = gpui_kit::platform::current_platform(true).text_system();
    let mut context =
        HeadlessAppContext::with_asset_source(text_system, Arc::new(gpui_kit::assets::Assets));
    let (window, view) = context.update(|cx| {
        let appearance = configure(cx);
        gpui_kit::open_window(
            WindowOptions {
                window_bounds: Some(WindowBounds::Windowed(Bounds {
                    origin: point(px(0.), px(0.)),
                    size: size(px(1100.), px(960.)),
                })),
                focus: false,
                show: false,
                ..Default::default()
            },
            cx,
            |window, cx| cx.new(|cx| SqlWorkspace::new(window, cx, appearance, store)),
        )
        .unwrap()
    });
    (context, window, view)
}

#[test]
fn connection_form_toggles_credential_storage_from_the_keyboard() {
    let (mut app, handle, _) = open_test_workspace_with_store(Ok(super::ProfileStore::memory()));
    app.update_window(handle, |_, window, cx| {
        crate::connections::open_manager_from_ui(window, cx);
        window.click("new-connection", cx);
        window.render_frame(cx);
        let checkbox = "remember-connection";
        assert_eq!(window.find(checkbox).role(), Some(Role::CheckBox));
        assert_eq!(window.find(checkbox).checked(), Some(false));

        window.click("connection-password", cx);
        window.press("tab", cx);
        assert_eq!(window.find(checkbox).focused(), Some(true));
        window.press("space", cx);
        window.render_frame(cx);
        assert_eq!(window.find(checkbox).checked(), Some(true));
    })
    .unwrap();
}

#[test]
fn both_themes_render_all_four_table_densities_without_changing_neighboring_regions() {
    let (mut app, handle, view) = open_test_workspace();
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        assert_eq!(view.read(cx).table_density, None);
        assert_eq!(
            view.read(cx).table_appearance().density(),
            Density::Comfortable
        );
        let invariant_controls = ["execute", "sql-editor", "results-toolbar", "result-summary"];
        let original_bounds = invariant_controls.map(|id| window.find(id).bounds());
        for (scheme, expected_rgba) in Scheme::ALL.into_iter().zip([0xffffffff, 0x12141bff]) {
            select_scheme(window, cx, scheme);
            assert_eq!(view.read(cx).appearance.scheme(), scheme);
            let expected_fill = rgba(expected_rgba).into();
            assert_eq!(cx.theme().background, expected_fill);
            assert!(
                window.painted_quads().iter().any(|quad| {
                    quad.background.as_solid() == Some(expected_fill)
                        && quad.bounds.size.width.as_f32() >= 1000.
                        && quad.bounds.size.height.as_f32() >= 700.
                }),
                "missing full-window application background for {scheme:?}"
            );
            for ((density, height), inset) in Density::ALL
                .into_iter()
                .zip([24., 28., 32., 40.])
                .zip([12., 14., 16., 20.])
            {
                window.click(density.key(), cx);
                let workspace = view.read(cx);
                let table = workspace.table_appearance();
                assert_eq!(workspace.appearance.density(), Density::Comfortable);
                assert_eq!(table.density(), density);
                assert_eq!(table.scheme(), scheme);
                let rows = window.find_all_by_role(Role::Row);
                assert_eq!(rows.len(), 8);
                assert!(
                    rows.iter()
                        .all(|row| row.bounds().size.height == px(height)),
                    "{scheme:?}/{density:?}: {rows:?}"
                );
                for (row_id, row_role) in [
                    (ElementId::from("column-headings"), Role::ColumnHeader),
                    (("result", 0_usize).into(), Role::Cell),
                ] {
                    let mut row = window.within(row_id);
                    let first_cell = row.find(("cell", 0_usize));
                    assert_eq!(first_cell.role(), Some(row_role));
                    let content = row.within(("cell", 0_usize)).find("cell-content").bounds();
                    assert_eq!(
                        content.left() - first_cell.bounds().left(),
                        px(inset),
                        "{scheme:?}/{density:?}"
                    );
                }
                assert_eq!(
                    invariant_controls.map(|id| window.find(id).bounds()),
                    original_bounds
                );
                assert_eq!(window.find("result-summary").label(), Some("7 linhas"));
                println!("{scheme:?}/{density:?} | 8 rows at {height}px | {inset}px cell inset");
            }
        }
    })
    .unwrap();
}

#[test]
fn nested_regions_inherit_density_and_can_override_it_locally() {
    let (mut app, handle, view) = open_test_workspace();
    app.update_window(handle, |_, _, cx| {
        let root = &view.read(cx).appearance;
        let compact = root.region(Some(Density::Compact));
        let inherited = compact.region(None);
        let spacious = compact.region(Some(Density::Spacious));
        assert_eq!(root.density(), Density::Comfortable);
        assert_eq!(inherited.density(), Density::Compact);
        assert_eq!(inherited.spacing().row(), px(28.));
        assert_eq!(spacious.density(), Density::Spacious);
        assert_eq!(spacious.spacing().row(), px(40.));
        assert_eq!(spacious.scheme(), root.scheme());
        assert_eq!(
            spacious.palette().canvas.gpui(),
            root.palette().canvas.gpui()
        );
    })
    .unwrap();
}

#[test]
fn runs_an_edited_query_with_the_shortcut_and_opens_the_schema_dialog() {
    let (mut app, handle, view) = open_test_workspace();
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        let editor = view.read(cx).active_document().unwrap().editor.clone();
        editor.update(cx, |editor, cx| {
            editor.set_value(
                "SELECT name FROM database_instances WHERE connections = 3;",
                window,
                cx,
            );
            editor.focus(window, cx);
        });
        window.press("ctrl-enter", cx);
    })
    .unwrap();
    wait_for_workspace(&mut app, handle, &view, |workspace| {
        !workspace.active_document().unwrap().running
    });
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        assert_eq!(window.find("result-summary").label(), Some("1 linha"));
        assert_eq!(window.find_by_label("sandbox").role(), Some(Role::Cell));
        window.click("schema", cx);
        assert!(window.has_active_dialog(cx));
        window.press("escape", cx);
        assert!(!window.has_active_dialog(cx));
    })
    .unwrap();
}

#[test]
fn column_filters_update_the_visible_rows_and_keep_the_query_result() {
    let (mut app, handle, view) = open_test_workspace();
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        let model = view.read(cx).active_document().unwrap().filters[2].clone();
        model.update(cx, |field, cx| field.set_value("kv", window, cx));
    })
    .unwrap();
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        assert_eq!(window.find("result-summary").label(), Some("1 linha"));
        assert_eq!(
            window.find_by_label("session-store").role(),
            Some(Role::Cell)
        );
        let document = view.read(cx).active_document().unwrap();
        assert_eq!(
            document
                .result
                .as_ref()
                .unwrap()
                .as_ref()
                .unwrap()
                .rows
                .len(),
            7
        );
        window.click("filters", cx);
        assert!(!view.read(cx).show_filters);
        assert_eq!(window.find("result-summary").label(), Some("1 linha"));
    })
    .unwrap();
}

#[test]
fn controls_match_the_html_sizes_in_both_schemes() {
    let (mut app, handle, _) = open_test_workspace();
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        for scheme in Scheme::ALL {
            select_scheme(window, cx, scheme);
            let execute = window.find("execute");
            assert_eq!(execute.role(), Some(Role::Button));
            assert_eq!(execute.label(), Some("Executar"));
            assert!(execute.bounds().size.width >= px(86.));
            assert_eq!(execute.bounds().size.height, px(24.));
            let icon = window
                .within("execute")
                .find("workspace-button-icon")
                .bounds();
            assert_eq!(icon.size, size(px(12.), px(12.)));
            assert_eq!(icon.left() - execute.bounds().left(), px(9.));
            for (id, width) in [("schema", 93.), ("filters", 54.), ("comfortable", 80.)] {
                let size = window.find(id).bounds().size;
                assert!(size.width >= px(width), "{id}");
                assert_eq!(size.height, px(24.), "{id}");
            }
            for id in [
                ElementId::from("schema-search"),
                ("filter-column", 0_usize).into(),
            ] {
                assert_eq!(
                    window.find(id.clone()).bounds().size.height,
                    px(24.),
                    "{id}"
                );
            }
        }
    })
    .unwrap();
}

#[test]
fn tabs_retain_independent_queries_and_results_and_close_to_a_surviving_tab() {
    let (mut app, handle, view) = open_test_workspace();
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        assert_eq!(window.find_all_by_role(Role::Tab).len(), 2);
        window.click(("workspace-tab", 0_usize), cx);
        let editor = view.read(cx).active_document().unwrap().editor.clone();
        let draft = "SELECT 'rascunho' AS example;";
        editor.update(cx, |state, cx| state.set_value(draft, window, cx));
        window.press("right", cx);
        assert_eq!(view.read(cx).active, Some(1));
        assert_eq!(window.find("result-summary").label(), Some("2 linhas"));
        window.press("left", cx);
        let doc = view.read(cx).active_document().unwrap();
        assert_eq!(doc.id, 0);
        assert_eq!(doc.editor.read(cx).value().as_str(), draft);
        assert_eq!(window.find("result-summary").label(), Some("7 linhas"));
        window.press("right", cx);
        window.press("delete", cx);
        assert_eq!(view.read(cx).active, Some(0));
        assert_eq!(window.find_all_by_role(Role::Tab).len(), 1);
        window.click("new-query", cx);
        assert_eq!(view.read(cx).active, Some(2));
        assert_eq!(window.find_all_by_role(Role::Tab).len(), 2);
    })
    .unwrap();
}

#[test]
fn application_workspace_restores_focus_when_the_last_document_closes() {
    let (mut app, handle, view) = open_test_workspace();
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        for scheme in Scheme::ALL {
            select_scheme(window, cx, scheme);
            assert_eq!(
                window.find("application-workspace").role(),
                Some(Role::Region)
            );
            assert_eq!(
                window.find("workspace-navigation").role(),
                Some(Role::Complementary)
            );
            assert_eq!(window.find("workspace-content").role(), Some(Role::Main));
            assert_eq!(
                window.find(("workspace-document", 0_usize)).label(),
                Some("database_instances.sql")
            );
        }
        window.click(("workspace-tab", 1_usize), cx);
        window.press("delete", cx);
        assert_eq!(
            window.find(("workspace-tab", 0_usize)).focused(),
            Some(true)
        );
        window.press("delete", cx);
        assert!(window.find_all_by_role(Role::TabPanel).is_empty());
        assert!(window.try_find("sql-editor").is_none());
        assert_eq!(window.find("new-query").focused(), Some(true));
        window.press("enter", cx);
        assert_eq!(view.read(cx).active, Some(2));
        assert_eq!(
            window.find(("workspace-document", 2_usize)).label(),
            Some("consulta-3.sql")
        );
        assert!(
            view.read(cx)
                .active_document()
                .unwrap()
                .editor
                .read(cx)
                .focus_handle(cx)
                .is_focused(window)
        );
    })
    .unwrap();
}

#[test]
fn schema_tree_expands_filters_and_selects_with_the_keyboard() {
    let (mut app, handle, view) = open_test_workspace();
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        let tree = view.read(cx).schema_tree.clone();
        assert_eq!(window.find_all_by_role(Role::TreeItem).len(), 6);
        window.click(("tree-node", 0_usize), cx);
        assert_eq!(window.find_all_by_role(Role::TreeItem).len(), 1);
        window.press("right", cx);
        assert_eq!(window.find_all_by_role(Role::TreeItem).len(), 6);
        window.press("right", cx);
        assert_eq!(tree.read(cx).selected(), Some(1));
        window.press("end", cx);
        assert_eq!(tree.read(cx).selected(), Some(5));
        window.press("left", cx);
        assert_eq!(tree.read(cx).selected(), Some(0));
        let search = view.read(cx).schema_search.clone();
        search.update(cx, |search, cx| search.set_value("INTEGER", window, cx));
    })
    .unwrap();
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        assert_eq!(window.find_all_by_role(Role::TreeItem).len(), 2);
        assert_eq!(
            window.find(("tree-node", 1_usize)).role(),
            Some(Role::TreeItem)
        );
    })
    .unwrap();
}

#[test]
fn closing_a_dirty_query_requires_confirmation() {
    let (mut app, handle, view) = open_test_workspace();
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        let editor = view.read(cx).active_document().unwrap().editor.clone();
        editor.update(cx, |editor, cx| editor.set_value("SELECT 42;", window, cx));
        window.render_frame(cx);
        window.click(("workspace-close", 0_usize), cx);
        assert!(window.has_active_dialog(cx));
        assert_eq!(view.read(cx).documents.len(), 2);
        window.press("escape", cx);
        assert!(!window.has_active_dialog(cx));
        assert_eq!(editor.read(cx).value().as_str(), "SELECT 42;");
        window.click(("workspace-close", 0_usize), cx);
        window.click("discard-query", cx);
        assert!(!window.has_active_dialog(cx));
        assert_eq!(view.read(cx).active, Some(1));
        assert_eq!(view.read(cx).documents.len(), 1);
    })
    .unwrap();
}

#[test]
fn data_table_sorts_filters_and_navigates_visible_cells() {
    let (mut app, handle, view) = open_test_workspace();
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        window
            .within("column-headings")
            .click(("cell", 5_usize), cx);
        let grid = view.read(cx).active_document().unwrap().grid().unwrap();
        assert_eq!(grid.sort(), Some((4, SortDirection::Ascending)));
        assert_eq!(grid.visible_rows(), &[6, 5, 4, 3, 2, 1, 0]);
        window.press("down", cx);
        let grid = view.read(cx).active_document().unwrap().grid().unwrap();
        assert_eq!(grid.active_cell(), Some((6, 4)));
        window.press("left", cx);
        assert_eq!(
            view.read(cx)
                .active_document()
                .unwrap()
                .grid()
                .unwrap()
                .active_cell(),
            Some((6, 3))
        );
        window.click("columns", cx);
        window.click(("visible-column", 1_usize), cx);
        let grid = view.read(cx).active_document().unwrap().grid().unwrap();
        assert_eq!(grid.visible_columns(), &[0, 2, 3, 4]);
        assert_eq!(grid.active_cell(), Some((6, 3)));
        assert_eq!(window.find_all_by_role(Role::ColumnHeader).len(), 5);
    })
    .unwrap();
}

#[test]
fn split_view_resizes_on_drag_and_keyboard_within_its_limits() {
    let (mut app, handle, view) = open_test_workspace();
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        let initial = view.read(cx).schema_extent;
        let divider = window.find_by_label("Largura do esquema").bounds();
        let from = divider.center();
        window.drag(from, point(from.x + px(32.), from.y), cx);
        assert!(view.read(cx).schema_extent > initial);
        window.click(
            ApplicationWorkspace::navigation_divider_id("application-workspace"),
            cx,
        );
        let width = view.read(cx).schema_extent;
        window.press("right", cx);
        assert_eq!(view.read(cx).schema_extent, width + px(8.));
        window.press("home", cx);
        assert_eq!(view.read(cx).schema_extent, px(220.));
        window.click(SplitView::divider_id("editor-results-split"), cx);
        let editor_height = window.find("sql-editor").bounds().size.height;
        window.press("down", cx);
        assert_eq!(
            window.find("sql-editor").bounds().size.height,
            editor_height + px(8.)
        );
    })
    .unwrap();
}

#[test]
fn explorer_search_is_document_local_and_inspects_the_filtered_row() {
    let (mut app, handle, view) = open_test_workspace();
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        window.click(("rail-destination", 1_usize), cx);
        let explorer = view
            .read(cx)
            .active_document()
            .unwrap()
            .explorer
            .as_ref()
            .unwrap();
        assert!(
            explorer
                .search_state()
                .read(cx)
                .focus_handle(cx)
                .is_focused(window)
        );
        let search = explorer.search_state().clone();
        search.update(cx, |search, cx| search.set_value("  kv  ", window, cx));
    })
    .unwrap();
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        assert_eq!(window.find("result-summary").label(), Some("1 linha"));
        window
            .within(("result", 0_usize))
            .click(("cell", 1_usize), cx);
        let doc = view.read(cx).active_document().unwrap();
        let record = doc.explorer.as_ref().unwrap().active_record().unwrap();
        assert_eq!(record.source_index, 3);
        assert_eq!(record.values[0].as_str(), "session-store");
        window.click(TableExplorer::inspect_id("table-explorer"), cx);
        assert!(window.has_active_dialog(cx));
        assert_eq!(
            window
                .within("json-inspector")
                .find_by_label("connections")
                .role(),
            Some(Role::TreeItem)
        );
        window.press("escape", cx);
        window.click(("workspace-tab", 1_usize), cx);
        assert_eq!(window.find("result-summary").label(), Some("2 linhas"));
        assert!(!view.read(cx).active_document().unwrap().explorer_open);
        window.click(("workspace-tab", 0_usize), cx);
        assert_eq!(window.find("result-summary").label(), Some("1 linha"));
        assert_eq!(
            view.read(cx)
                .active_document()
                .unwrap()
                .explorer
                .as_ref()
                .unwrap()
                .active_record()
                .unwrap()
                .source_index,
            3
        );
    })
    .unwrap();
}

#[test]
fn inspecting_a_json_cell_opens_its_tree_and_reports_the_selected_pointer() {
    let (mut app, handle, _) = open_test_workspace();
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        window.click(("workspace-tab", 1_usize), cx);
        window.click("explore-results", cx);
        window
            .within(("result", 0_usize))
            .click(("cell", 3_usize), cx);
        window.click(TableExplorer::inspect_id("table-explorer"), cx);
        assert!(window.has_active_dialog(cx));
        assert_eq!(
            window
                .within("json-inspector")
                .find_by_label("instancias")
                .role(),
            Some(Role::TreeItem)
        );
    })
    .unwrap();
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        window
            .within("json-inspector")
            .click(("tree-node", 1_usize), cx);
        assert_eq!(
            window.within("json-inspector").find_all_by_role(Role::Tree)[0].focused(),
            Some(true),
            "clicking a JSON node should focus the tree"
        );
        window.press("down", cx);
        assert_eq!(
            window
                .within("json-inspector")
                .find(("tree-node", 2_usize))
                .selected(),
            Some(true),
            "the Down key should select the second property"
        );
    })
    .unwrap();
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        let node = window.within("json-inspector").find(("tree-node", 2_usize));
        assert_eq!(
            window.find("json-pointer").label().unwrap(),
            format!("/{}", node.label().unwrap())
        );
        window.press("escape", cx);
        assert!(!window.has_active_dialog(cx));
    })
    .unwrap();
}
