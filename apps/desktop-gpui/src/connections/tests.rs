use super::{EXPLORER_ID, ProfileDraft, ProfileStore, open_manager_from_ui};
use crate::ui_test::{open_test_workspace_with_store, select_scheme, wait_for_workspace};
use gpui_kit::Role;
use gpui_kit::component::WindowExt as _;
use gpui_kit::test::{TestQueryExt as _, TestWindowExt as _};
use reddb_gpui::{Scheme, data::TableExplorer};

#[test]
fn profile_metadata_survives_restart_and_keeps_tokens_in_memory() {
    let directory = tempfile::tempdir().unwrap();
    let path = directory.path().join("profiles.json");
    let draft = ProfileDraft::validate(
        "RedDB seguro",
        "reds://red.example.org:5051",
        "session-token-only",
    )
    .unwrap();
    let id = ProfileStore::open(path.clone())
        .unwrap()
        .save(None, &draft)
        .unwrap()
        .id;
    let reopened = ProfileStore::open(path.clone()).unwrap();
    let profile = reopened.list().pop().unwrap();
    assert_eq!(profile.id, id);
    assert_eq!(profile.address, "reds://red.example.org:5051");
    assert!(
        !std::fs::read_to_string(&path)
            .unwrap()
            .contains("session-token-only")
    );
    reopened.remove(id).unwrap();
    assert!(ProfileStore::open(path).unwrap().list().is_empty());
}

#[test]
fn manages_and_uses_a_real_reddb_server_in_both_schemes() {
    let address = std::env::var("REDBB_GPUI_TEST_ADDRESS")
        .expect("prepare the test RedDB via scripts/build-pilot.ps1 -Verify");
    for scheme in Scheme::ALL {
        let (mut app, handle, view) = open_test_workspace_with_store(Ok(ProfileStore::memory()));
        app.update_window(handle, |_, window, cx| {
            window.render_frame(cx);
            select_scheme(window, cx, scheme);
            assert_eq!(view.read(cx).appearance.scheme(), scheme);
            assert!(view.read(cx).show_connections);
            assert!(window.try_find("connection-entry-address").is_some());
            assert!(window.try_find("workspace-rail").is_none());
            open_manager_from_ui(window, cx);
            window.click("new-connection", cx);
            assert!(window.has_active_dialog(cx));
            window.click("save-connection", cx);
            assert_eq!(
                window.find("connection-form-error").role(),
                Some(Role::Alert)
            );
            window.click("connection-name", cx);
            window.input("RedDB local", cx);
            window.click("connection-address", cx);
            window.input(&address, cx);
            window.click("save-connection", cx);
            assert!(!window.has_active_dialog(cx));
            assert_eq!(window.find_by_label(&address).role(), Some(Role::Cell));
            window.click(TableExplorer::search_id(EXPLORER_ID), cx);
            window.input("RedDB local", cx);
        })
        .unwrap();
        app.update_window(handle, |_, window, cx| {
            window.render_frame(cx);
            assert_eq!(
                view.read(cx)
                    .connections
                    .explorer
                    .grid()
                    .visible_rows()
                    .len(),
                1
            );
            window.click("test-connection", cx);
        })
        .unwrap();
        wait_for_workspace(&mut app, handle, &view, |workspace| {
            workspace.connections.pending.is_none()
        });
        app.update_window(handle, |_, window, cx| {
            window.render_frame(cx);
            assert_eq!(window.find("connections-notice").role(), Some(Role::Status));
            assert!(view.read(cx).connections.active().is_none());
            let id = view.read(cx).connections.selected().unwrap().id;
            window.click("back-to-connect", cx);
            window.click(("saved-connection", id as usize), cx);
            window.render_frame(cx);
            assert_eq!(window.find("connection-opening").role(), Some(Role::Status));
            assert!(window.try_find("workspace-rail").is_none());
        })
        .unwrap();
        wait_for_workspace(&mut app, handle, &view, |workspace| {
            workspace.connections.pending.is_none()
        });
        app.update_window(handle, |_, window, cx| {
            window.render_frame(cx);
            let workspace = view.read(cx);
            assert!(!workspace.show_connections);
            assert_eq!(
                window.find("connection-session-state").label().as_deref(),
                Some("Conectado")
            );
            assert!(window.try_find(("rail-destination", 2_usize)).is_none());
            assert_eq!(workspace.connections.active().unwrap().name, "RedDB local");
            assert_eq!(workspace.schema[0].name, "database_instances");
            assert!(
                workspace.schema[0]
                    .columns
                    .iter()
                    .any(|(name, _)| name == "model")
            );
            let doc = workspace.active_document().unwrap();
            assert!(doc.result.is_none());
            doc.editor.clone().update(cx, |editor, cx| {
                editor.set_value(
                    "SELECT name FROM database_instances WHERE connections = 3;",
                    window,
                    cx,
                );
            });
            window.click("execute", cx);
        })
        .unwrap();
        wait_for_workspace(&mut app, handle, &view, |workspace| {
            !workspace.active_document().unwrap().running
        });
        app.update_window(handle, |_, window, cx| {
            window.render_frame(cx);
            assert_eq!(window.find_by_label("sandbox").role(), Some(Role::Cell));
            open_manager_from_ui(window, cx);
            window.click(TableExplorer::search_id(EXPLORER_ID), cx);
            window.press("ctrl-a", cx);
            window.press("backspace", cx);
        })
        .unwrap();
        app.update_window(handle, |_, window, cx| {
            window.render_frame(cx);
            window.click("edit-connection", cx);
            window.click("connection-name", cx);
            window.press("ctrl-a", cx);
            window.input("RedDB de dados", cx);
            window.click("save-connection", cx);
            assert_eq!(
                view.read(cx).connections.active().unwrap().name,
                "RedDB de dados"
            );
            window.click("remove-connection", cx);
            window.click("cancel-remove-connection", cx);
            assert!(view.read(cx).db.is_some());
            window.click("remove-connection", cx);
            window.click("confirm-remove-connection", cx);
            assert!(view.read(cx).connections.active().is_none());
            assert!(view.read(cx).db.is_none());
            assert!(view.read(cx).connections.profiles.is_empty());
        })
        .unwrap();
    }
}

#[test]
fn an_unavailable_reddb_does_not_appear_connected() {
    let store = ProfileStore::memory();
    let draft = ProfileDraft::validate("RedDB indisponível", "red://127.0.0.1:1", "").unwrap();
    let id = store.save(None, &draft).unwrap().id;
    let (mut app, handle, view) = open_test_workspace_with_store(Ok(store));
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        window.click("connection-entry-address", cx);
        window.input("endereço inválido", cx);
        window.press("enter", cx);
    })
    .unwrap();
    app.run_until_parked();
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        assert_eq!(window.find("connections-notice").role(), Some(Role::Alert));
        window.press("ctrl-a", cx);
        window.input("red://127.0.0.1:2", cx);
        window.press("enter", cx);
    })
    .unwrap();
    wait_for_workspace(&mut app, handle, &view, |workspace| {
        workspace.connections.pending.is_none()
    });
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        assert_eq!(window.find("connections-notice").role(), Some(Role::Alert));
        assert_eq!(view.read(cx).connections.profiles.len(), 1);
        window.click(("saved-connection", id as usize), cx);
    })
    .unwrap();
    wait_for_workspace(&mut app, handle, &view, |workspace| {
        workspace.connections.pending.is_none()
    });
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        assert_eq!(window.find("connections-notice").role(), Some(Role::Alert));
        assert!(view.read(cx).show_connections);
        assert!(view.read(cx).connections.active().is_none());
    })
    .unwrap();
}
