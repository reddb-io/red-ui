use crate::{Administration, SqlWorkspace};
use gpui_kit::component::WindowExt as _;
use gpui_kit::test::TestWindowExt as _;
use gpui_kit::{AnyWindowHandle, App, AsyncApp, Entity, Role, px, size};
use serde::Deserialize;
use serde_json::json;
use std::path::PathBuf;
use std::time::{Duration, Instant};

#[derive(Deserialize)]
struct Fixture {
    username: String,
    password: String,
    http: String,
    https: String,
    expect_dotted_config: bool,
    wire: String,
    ca: String,
    secret: String,
    reader_username: String,
    reader_password: String,
    observer_username: String,
    observer_password: String,
}

const KEY: &str = "prototype.check";
const SHARED: &str = "verification_shared";
const PRIVATE: &str = "verification_private";

pub(crate) fn capture(
    handle: AnyWindowHandle,
    view: Entity<SqlWorkspace>,
    output: PathBuf,
    input: PathBuf,
    cx: &mut App,
) {
    let fixture: Fixture =
        serde_json::from_slice(&std::fs::read(&input).expect("read auth fixture"))
            .expect("decode auth fixture");
    std::fs::create_dir_all(&output).expect("create auth evidence directory");
    cx.spawn(async move |cx| {
        for width in [1438., 1440.] {
            handle.update(cx, |_, window, _| window.resize(size(px(width), px(900.))))
                .expect("size the native window for authentication");
            cx.background_executor().timer(Duration::from_millis(160)).await;
        }
        handle.update(cx, |_, window, cx| {
            window.render_frame(cx);
            assert!(window.try_find("workspace-rail").is_none());
            window.render_to_image().unwrap().save(output.join("gpui-connection-entry.png")).unwrap();
            assert!(window.try_find("dark").is_none());
            window.click("application-settings", cx);
            assert!(window.has_active_dialog(cx));
            window.click("dark", cx);
            assert_eq!(view.read(cx).appearance.scheme(), reddb_gpui::Scheme::Dark);
            window.render_frame(cx);
            window.render_to_image().unwrap().save(output.join("gpui-application-settings.png")).unwrap();
            window.click("light", cx);
            window.close_dialog(cx);
            crate::connections::open_manager_from_ui(window, cx);
            window.click("new-connection", cx);
            window.render_frame(cx);
            for (id, text) in [
                ("connection-name", "Verificação com autenticação"),
                ("connection-address", &fixture.wire),
                ("connection-http-address", &fixture.http),
                ("connection-username", &fixture.username),
                ("connection-password", &fixture.password),
            ] {
                window.click(id, cx);
                window.input(text, cx);
            }
            assert_eq!(window.find("remember-connection").role(), Some(Role::CheckBox));
            window.press("tab", cx);
            assert_eq!(window.find("remember-connection").focused(), Some(true));
            window.press("space", cx);
            window.click("save-connection", cx);
        }).expect("submit credentials through the connection form");
        wait_until(cx, || "the login dialog did not close", |cx| {
            handle.update(cx, |_, window, cx| !window.has_active_dialog(cx)).expect("check authentication dialog").then_some(())
        }).await;
        assert!(crate::requests::redacted_exchange("/auth/login", &fixture.password));
        let saved = std::fs::read_to_string(input.with_file_name("connections-auth-check.json")).expect("read protected profile");
        assert!(saved.contains("protected_credential"));
        assert!(!saved.contains(&fixture.password));
        handle.update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click("test-connection", cx);
        }).expect("test RedWire before trusting the private CA");
        let rejected = wait_until(cx, || "untrusted RedWire certificate was not rejected", |cx| {
            handle.update(cx, |_, _, cx| {
                view.read(cx).connections.selected_probe_error().map(str::to_owned)
            }).unwrap()
        }).await;
        assert!(rejected.contains("UnknownIssuer") || rejected.to_lowercase().contains("unknown issuer"), "{rejected}");
        handle.update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click("edit-connection", cx);
            window.render_frame(cx);
            window.click("connection-tls-ca", cx);
            window.input(&fixture.ca, cx);
            window.click("save-connection", cx);
            window.render_frame(cx);
            assert!(!window.has_active_dialog(cx));
        }).expect("save private CA through the connection form");
        handle.update(cx, |_, window, cx| {
            window.render_frame(cx);
            let id = view.read(cx).connections.selected().unwrap().id;
            window.click("back-to-connect", cx);
            window.click(("saved-connection", id as usize), cx);
            window.render_frame(cx);
            assert_eq!(window.find("connection-opening").role(), Some(Role::Status));
            window.render_to_image().unwrap().save(output.join("gpui-connection-opening.png")).unwrap();
        }).expect("use the resulting session over RedWire");
        wait_until(cx, || "the RedWire session did not connect", |cx| {
            handle.update(cx, |_, _, cx| view.read(cx).connections.active().is_some()).expect("check session").then_some(())
        }).await;
        handle.update(cx, |_, window, cx| {
            assert_eq!(view.read(cx).connections.active().unwrap().tls_ca.as_deref(),
                Some(std::path::Path::new(&fixture.ca)));
            window.render_frame(cx);
            assert_eq!(window.find("connection-session-state").label().as_deref(), Some("Conectado"));
            window.render_to_image().unwrap().save(output.join("gpui-redwire-tls.png")).unwrap();
        }).unwrap();
        select_page(handle, cx, 2);
        handle.update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click("connection-open-link", cx);
            window.render_frame(cx);
            window.click("connection-link", cx);
            window.input(&fixture.wire.replacen("reds://", "red+tls://", 1), cx);
            window.click("open-connection-link", cx);
        }).unwrap();
        wait_until(cx, || "the TLS alias did not reconnect using the stored CA", |cx| {
            handle.update(cx, |_, _, cx| (!view.read(cx).show_connections).then_some(())).unwrap()
        }).await;
        select_page(handle, cx, 4);
        let security = wait_until(cx, || "the security page did not load", |cx| {
            handle.update(cx, |_, _, cx| match view.read(cx).administration.as_ref() {
                Some(Administration::Security(page)) => page.read(cx).evidence(),
                _ => None,
            }).expect("check authenticated identity")
        }).await;
        assert_eq!(security["identity"]["authenticated"], true);
        assert_eq!(security["identity"]["username"], fixture.username);
        check_https_link(handle, &view, cx, &fixture, &output).await;

        select_page(handle, cx, 0);
        handle.update(cx, |_, window, cx| {
            window.render_frame(cx);
            let index = view.read(cx).schema.iter().position(|table| table.name == "verification_reopened").expect("workspace fixture table");
            window.within("schema-tree").click(("tree-node", index), cx);
            window.render_frame(cx);
            window.click("open-collection", cx);
        }).unwrap();
        assert_eq!(crate::wait_for_snapshot(handle, &view, cx).await["collection"], "verification_reopened");
        handle.update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click(("result-renderer", 4_usize), cx);
            view.update(cx, |workspace, cx| workspace.persist_workspace(cx));
        }).unwrap();

        select_page(handle, cx, 7);
        wait_until(cx, || "the configuration page did not load", |cx| {
            handle.update(cx, |_, _, cx| match view.read(cx).administration.as_ref() {
                Some(Administration::Settings(page)) => page.read(cx).evidence(),
                _ => None,
            }).expect("check configuration")
        }).await;
        let config = check_typed_config(handle, &view, cx, &output).await;
        let dotted_config = if fixture.expect_dotted_config {
            check_config_list(handle, &view, cx, &output, "prototype.list", "gpui-settings-dotted-list.png").await
        } else {
            check_dotted_config_guards(handle, &view, cx, &output).await;
            json!({"list_preserved": true, "deletion_preserved": true})
        };
        let config_list = check_config_list(handle, &view, cx, &output, "prototype_list", "gpui-settings-list.png").await;
        handle.update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click(("settings-pane", 1_usize), cx);
        }).expect("open vault metadata");
        wait_vault(handle, &view, cx, &fixture, (false, false), "initial vault inventory").await;
        handle.update(cx, |_, window, cx| {
            let Some(Administration::Settings(settings)) = view.read(cx).administration.as_ref() else { panic!("settings") };
            settings.clone().update(cx, |settings, cx| settings.fill_vault_check(KEY, &fixture.secret, window, cx));
            window.render_frame(cx);
            window.click("settings-save", cx);
        }).expect("write the test secret through the masked form");
        wait_vault(handle, &view, cx, &fixture, (true, false), "masked vault inventory").await;
        handle.update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click(("settings-entry", 0_usize), cx);
            window.render_frame(cx);
            window.render_to_image().expect("read masked vault").save(output.join("gpui-vault-masked.png")).expect("save masked vault frame");
            window.click("settings-reveal", cx);
        }).expect("select and reveal the test secret");
        wait_vault(handle, &view, cx, &fixture, (true, true), "explicit secret reveal").await;
        handle.update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click("settings-hide-secret", cx);
        }).expect("hide the test secret again");
        wait_vault(handle, &view, cx, &fixture, (true, false), "hidden secret").await;
        handle.update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click("settings-delete", cx);
            window.render_frame(cx);
            assert!(window.has_active_dialog(cx));
            window.click("confirm-settings-delete", cx);
        }).expect("confirm deletion of the selected secret");
        wait_vault(handle, &view, cx, &fixture, (false, false), "deleted secret").await;
        check_named_vault(handle, &view, cx, &fixture, &output).await;
        handle.update(cx, |_, _, cx| view.update(cx, |workspace, cx| workspace.persist_workspace(cx))).unwrap();
        std::fs::write(output.join("authentication.json"), serde_json::to_vec_pretty(&json!({
            "identity": security["identity"], "users": security["users"], "policy_read": security["policy_read"],
            "login": true, "wire_session": true, "wire_tls": {"untrusted_rejected": true, "private_ca_connected": true, "alias_reused_profile": true}, "vault_masked": true, "vault_reveal": true,
            "vault_hidden": true, "vault_delete_confirmed": true, "typed_config": config,
            "typed_config_list": config_list, "named_vault_crud": true,
            "dotted_config": dotted_config,
            "https_link": {"untrusted_rejected": true, "private_ca_connected": true, "alias_reused_profile": true},
        })).expect("serialize auth results")).expect("write auth evidence");
        cx.update(|cx| cx.quit());
    }).detach();
}

pub(crate) fn reopen(
    handle: AnyWindowHandle,
    view: Entity<SqlWorkspace>,
    output: PathBuf,
    input: PathBuf,
    cx: &mut App,
) {
    let catalog: serde_json::Value = serde_json::from_slice(
        &std::fs::read(input.with_file_name("connections-auth-check.json")).unwrap(),
    )
    .unwrap();
    assert!(
        catalog["profiles"][0]["last_used_ms"]
            .as_i64()
            .is_some_and(|time| time > 0)
    );
    let fixture: Fixture =
        serde_json::from_slice(&std::fs::read(input).expect("read auth fixture"))
            .expect("decode auth fixture");
    cx.spawn(async move |cx| {
        for width in [1438., 1440.] {
            handle.update(cx, |_, window, _| window.resize(size(px(width), px(900.)))).unwrap();
            cx.background_executor().timer(Duration::from_millis(160)).await;
        }
        handle.update(cx, |_, window, cx| {
            view.update(cx, |workspace, cx| workspace.reopen_workspace(window, cx));
        }).unwrap();
        let revision = wait_until(cx, || "stored credentials did not reopen the RedWire session", |cx| {
            handle.update(cx, |_, _, cx| {
                let workspace = view.read(cx);
                workspace.connections.active().is_some().then_some(workspace.database_revision)
            }).unwrap()
        }).await;
        let preview = crate::wait_for_snapshot(handle, &view, cx).await;
        assert_eq!(preview["collection"], "verification_reopened");
        assert!(preview["rows"].to_string().contains("restored workspace"));
        wait_until(cx, || "the last administration page was not restored", |cx| {
            handle.update(cx, |_, _, cx| match view.read(cx).administration.as_ref() {
                Some(Administration::Settings(page)) => page.read(cx).evidence().map(|_| ()),
                _ => None,
            }).unwrap()
        }).await;
        handle.update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.find("settings-overview");
            window.render_to_image().unwrap().save(output.join("gpui-workspace-restore-page.png")).unwrap();
        }).unwrap();
        assert!(handle.update(cx, |_, _, cx| view.read(cx).active_document().unwrap().renderer == Some(crate::renderers::Renderer::Json)).unwrap());
        select_page(handle, cx, 2);
        handle.update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.find("connection-history");
            window.click(("connection-recent", 1_usize), cx);
            window.render_frame(cx);
            window.click("use-connection", cx);
        }).unwrap();
        wait_until(cx, || "reconnection did not renew the active session", |cx| {
            handle.update(cx, |_, _, cx| (view.read(cx).database_revision > revision && view.read(cx).connections.active().is_some()).then_some(())).unwrap()
        }).await;
        select_page(handle, cx, 4);
        let security = wait_until(cx, || "the renewed native session did not load its identity", |cx| {
            handle.update(cx, |_, _, cx| match view.read(cx).administration.as_ref() {
                Some(Administration::Security(page)) => page.read(cx).evidence(),
                _ => None,
            }).unwrap()
        }).await;
        assert_eq!(security["identity"]["authenticated"], true);
        assert_eq!(security["identity"]["username"], fixture.username);
        assert_eq!(security["policy_read"], true);
        assert_eq!(security["users"], 5);
        assert_eq!(security["tenants"], 3);
        assert_eq!(security["policies"], 4);
        assert!(security["capabilities"].as_u64().unwrap() >= 3);
        let scoped = security["scoped_decisions"].as_array().unwrap();
        assert!(scoped.iter().any(|decision|
            decision["tenant"] == "fixture_alpha"
            && decision["action"] == "vault:read_metadata"
            && decision["policies"][0] == "prototype_fixture_alpha_audit"
        ));
        assert!(scoped.iter().any(|decision|
            decision["tenant"] == "fixture_beta"
            && decision["action"] == "config:read"
            && decision["policies"][0] == "prototype_fixture_beta_audit"
        ));
        handle.update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.render_to_image().unwrap().save(output.join("gpui-security-admin.png")).unwrap();
        }).unwrap();
        connect_as(handle, &view, cx, &fixture, &fixture.reader_username, &fixture.reader_password).await;
        assert!(handle.update(cx, |_, _, cx| view.read(cx).schema_error.is_some()).unwrap());
        select_page(handle, cx, 4);
        let reader = wait_until(cx, || "the native reader security page did not load", |cx| {
            handle.update(cx, |_, _, cx| match view.read(cx).administration.as_ref() {
                Some(Administration::Security(page)) => page.read(cx).evidence(),
                _ => None,
            }).unwrap()
        }).await;
        assert_eq!(reader["identity"]["authenticated"], true);
        assert_eq!(reader["identity"]["username"], fixture.reader_username);
        assert_eq!(reader["identity"]["role"], "read");
        assert_eq!(reader["policy_read"], false);
        assert!(reader["policy_read_reason"].as_str().is_some());
        assert!(reader["policies"].is_null() && reader["capabilities"].is_null());
        handle.update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.render_to_image().unwrap().save(output.join("gpui-security-reader.png")).unwrap();
        }).unwrap();
        std::fs::write(output.join("security-roles.json"), serde_json::to_vec_pretty(&json!({
            "administrator": security,
            "reader": reader,
            "reader_catalog_denied": true,
        })).unwrap()).unwrap();
        connect_as(handle, &view, cx, &fixture, &fixture.observer_username, &fixture.observer_password).await;
        check_vault_scope(handle, &view, cx, &fixture, &output).await;
        std::fs::write(output.join("authentication-reopen.json"), serde_json::to_vec_pretty(&json!({
            "encrypted_at_rest": true, "reopened_process": true, "reconnected": true, "authenticated": true,
            "collection_restored": true, "renderer_restored": true,
            "history_restored": true, "last_page_restored": true,
        })).unwrap()).unwrap();
        cx.update(|cx| cx.quit());
    }).detach();
}

async fn connect_as(
    handle: AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut AsyncApp,
    fixture: &Fixture,
    username: &str,
    password: &str,
) {
    let revision = handle
        .update(cx, |_, _, cx| view.read(cx).database_revision)
        .unwrap();
    select_page(handle, cx, 2);
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click("new-connection", cx);
            window.render_frame(cx);
            for (id, text) in [
                ("connection-name", username),
                ("connection-address", &fixture.wire),
                ("connection-http-address", &fixture.http),
                ("connection-tls-ca", &fixture.ca),
                ("connection-username", username),
                ("connection-password", password),
            ] {
                window.click(id, cx);
                window.input(text, cx);
            }
            window.click("save-connection", cx);
        })
        .unwrap();
    wait_until(
        cx,
        || "the login dialog did not close",
        |cx| {
            handle
                .update(cx, |_, window, cx| {
                    (!window.has_active_dialog(cx)).then_some(())
                })
                .unwrap()
        },
    )
    .await;
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click("use-connection", cx);
        })
        .unwrap();
    wait_until(
        cx,
        || "the new RedWire session did not connect",
        |cx| {
            handle
                .update(cx, |_, _, cx| {
                    let workspace = view.read(cx);
                    if let Some(error) = workspace.connections.selected_probe_error() {
                        panic!("native connection error: {error}");
                    }
                    (workspace.database_revision > revision
                        && workspace.connections.active().is_some())
                    .then_some(())
                })
                .unwrap()
        },
    )
    .await;
}

fn select_page(handle: AnyWindowHandle, cx: &mut AsyncApp, destination: usize) {
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            if destination == 2 {
                crate::connections::open_manager_from_ui(window, cx);
            } else {
                window
                    .within("workspace-rail")
                    .click(("rail-destination", destination), cx);
            }
        })
        .expect("navigate the authenticated workspace");
}

async fn wait_until<T>(
    cx: &mut AsyncApp,
    label: impl Fn() -> &'static str,
    mut ready: impl FnMut(&mut AsyncApp) -> Option<T>,
) -> T {
    let deadline = Instant::now() + Duration::from_secs(12);
    loop {
        if let Some(value) = ready(cx) {
            return value;
        }
        assert!(Instant::now() < deadline, "{}", label());
        cx.background_executor()
            .timer(Duration::from_millis(50))
            .await;
    }
}

async fn check_https_link(
    handle: AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut AsyncApp,
    fixture: &Fixture,
    output: &std::path::Path,
) {
    let profile_id = handle
        .update(cx, |_, _, cx| {
            view.read(cx).connections.active().unwrap().id
        })
        .unwrap();
    select_page(handle, cx, 2);
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click("edit-connection", cx);
            window.render_frame(cx);
            for (id, text) in [
                ("connection-http-address", fixture.https.as_str()),
                ("connection-username", fixture.username.as_str()),
                ("connection-password", fixture.password.as_str()),
            ] {
                window.click(id, cx);
                window.press("ctrl-a", cx);
                window.input(text, cx);
            }
            window.click("save-connection", cx);
        })
        .unwrap();
    wait_until(
        cx,
        || "the private HTTPS CA was trusted without user configuration",
        |cx| {
            handle
                .update(cx, |_, window, cx| {
                    window.render_frame(cx);
                    let error = window.try_find("connection-form-error")?;
                    assert!(
                        error
                            .label()
                            .is_some_and(|label| label.contains("recusou o login"))
                    );
                    Some(())
                })
                .unwrap()
        },
    )
    .await;
    handle
        .update(cx, |_, window, cx| {
            for (id, text) in [
                ("connection-http-tls-ca", fixture.ca.as_str()),
                ("connection-password", fixture.password.as_str()),
            ] {
                window.click(id, cx);
                window.input(text, cx);
            }
            window.click("save-connection", cx);
        })
        .unwrap();
    wait_until(
        cx,
        || "the HTTPS login did not accept the configured CA",
        |cx| {
            handle
                .update(cx, |_, window, cx| {
                    window.render_frame(cx);
                    if let Some(error) = window.try_find("connection-form-error") {
                        panic!("HTTPS profile: {:?}", error.label());
                    }
                    (!window.has_active_dialog(cx)).then_some(())
                })
                .unwrap()
        },
    )
    .await;
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click("connection-open-link", cx);
            window.render_frame(cx);
            window.click("connection-link", cx);
            let link = format!(
                "{}/?to=/security",
                fixture.https.replacen("https://", "red+https://", 1)
            );
            window.input(&link, cx);
            window.click("open-connection-link", cx);
        })
        .unwrap();
    let identity = wait_until(
        cx,
        || "the red+https link did not open Security",
        |cx| {
            handle
                .update(cx, |_, _, cx| {
                    let workspace = view.read(cx);
                    let profile = workspace.connections.active()?;
                    let Some(Administration::Security(page)) = &workspace.administration else {
                        return None;
                    };
                    assert_eq!(profile.id, profile_id);
                    assert_eq!(
                        profile.http_tls_ca.as_deref(),
                        Some(std::path::Path::new(&fixture.ca))
                    );
                    page.read(cx).evidence()
                })
                .unwrap()
        },
    )
    .await;
    assert_eq!(identity["identity"]["authenticated"], true);
    assert_eq!(identity["identity"]["username"], fixture.username);
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window
                .render_to_image()
                .unwrap()
                .save(output.join("gpui-red-https-link.png"))
                .unwrap();
        })
        .unwrap();
}

async fn check_dotted_config_guards(
    handle: AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut AsyncApp,
    output: &std::path::Path,
) {
    const KEY: &str = "prototype.typed";
    for button in ["settings-save", "settings-delete"] {
        handle
            .update(cx, |_, window, cx| {
                window.render_frame(cx);
                window.click(("settings-entry", 0_usize), cx);
                window.render_frame(cx);
                if button == "settings-save" {
                    window.click("settings-value", cx);
                    window.press("ctrl-a", cx);
                    window.input(r#"["untouched", 2, false]"#, cx);
                }
                window.click(button, cx);
                if button == "settings-delete" {
                    window.render_frame(cx);
                    assert!(window.has_active_dialog(cx));
                    window.click("confirm-settings-delete", cx);
                }
            })
            .unwrap();
        wait_until(
            cx,
            || "the dotted key operation did not report its limitation",
            |cx| {
                handle
                    .update(cx, |_, _, cx| {
                        let Some(Administration::Settings(page)) =
                            view.read(cx).administration.as_ref()
                        else {
                            return None;
                        };
                        let (value, error) = page.read(cx).config_check(KEY)?;
                        assert_eq!(value, false);
                        error.is_some().then_some(())
                    })
                    .unwrap()
            },
        )
        .await;
        handle
            .update(cx, |_, window, cx| {
                window.render_frame(cx);
                window.click("settings-refresh", cx);
            })
            .unwrap();
        wait_until(
            cx,
            || "the refreshed inventory lost the dotted key",
            |cx| {
                handle
                    .update(cx, |_, _, cx| {
                        let Some(Administration::Settings(page)) =
                            view.read(cx).administration.as_ref()
                        else {
                            return None;
                        };
                        let (value, _) = page.read(cx).config_check(KEY)?;
                        assert_eq!(value, false);
                        Some(())
                    })
                    .unwrap()
            },
        )
        .await;
    }
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window
                .render_to_image()
                .unwrap()
                .save(output.join("gpui-settings-dotted-guard.png"))
                .unwrap();
        })
        .unwrap();
}

async fn check_typed_config(
    handle: AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut AsyncApp,
    output: &std::path::Path,
) -> serde_json::Value {
    const CONFIG: &str = "prototype.typed";
    let mut values = Vec::new();
    for (input, expected) in [
        (r#""initial text""#, json!("initial text")),
        ("42", json!(42)),
        ("1.5", json!(1.5)),
        ("false", json!(false)),
    ] {
        handle
            .update(cx, |_, window, cx| {
                window.render_frame(cx);
                if values.is_empty() {
                    window.click("settings-search", cx);
                    window.input(CONFIG, cx);
                    window.click("settings-key", cx);
                    window.input(CONFIG, cx);
                } else {
                    window.click(("settings-entry", 0_usize), cx);
                    window.render_frame(cx);
                }
                window.click("settings-value", cx);
                window.press("ctrl-a", cx);
                window.input(input, cx);
                window.click("settings-save", cx);
            })
            .unwrap();
        wait_until(
            cx,
            || "the typed configuration value did not persist",
            |cx| {
                handle
                    .update(cx, |_, _, cx| match view.read(cx).administration.as_ref() {
                        Some(Administration::Settings(page)) => {
                            let (value, error) = page.read(cx).config_check(CONFIG)?;
                            assert!(error.is_none(), "{error:?}");
                            (value == expected).then_some(())
                        }
                        _ => None,
                    })
                    .unwrap()
            },
        )
        .await;
        values.push(expected);
    }
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click(("settings-entry", 0_usize), cx);
            window.render_frame(cx);
            window
                .render_to_image()
                .unwrap()
                .save(output.join("gpui-settings-typed.png"))
                .unwrap();
        })
        .unwrap();
    json!(values)
}

async fn check_config_list(
    handle: AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut AsyncApp,
    output: &std::path::Path,
    key: &str,
    screenshot: &str,
) -> serde_json::Value {
    let values = [json!(["initial", 2]), json!(["updated", 4, false])];
    for (index, expected) in values.iter().enumerate() {
        handle
            .update(cx, |_, window, cx| {
                window.render_frame(cx);
                if index == 0 {
                    for field in ["settings-search", "settings-key"] {
                        window.click(field, cx);
                        window.press("ctrl-a", cx);
                        window.input(key, cx);
                    }
                } else {
                    window.click(("settings-entry", 0_usize), cx);
                    window.render_frame(cx);
                }
                window.click("settings-value", cx);
                window.press("ctrl-a", cx);
                window.input(&expected.to_string(), cx);
                window.click("settings-save", cx);
            })
            .unwrap();
        wait_until(
            cx,
            || "the server did not persist the typed list",
            |cx| {
                handle
                    .update(cx, |_, _, cx| match view.read(cx).administration.as_ref() {
                        Some(Administration::Settings(page)) => {
                            let (value, error) = page.read(cx).config_check(key)?;
                            assert!(error.is_none(), "{error:?}");
                            (&value == expected).then_some(())
                        }
                        _ => None,
                    })
                    .unwrap()
            },
        )
        .await;
    }
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click(("settings-entry", 0_usize), cx);
            window.render_frame(cx);
            window
                .render_to_image()
                .unwrap()
                .save(output.join(screenshot))
                .unwrap();
            window.click("settings-delete", cx);
            window.render_frame(cx);
            assert!(window.has_active_dialog(cx));
            window.click("confirm-settings-delete", cx);
        })
        .unwrap();
    wait_until(
        cx,
        || "deleting the typed list did not clear the inventory",
        |cx| {
            handle
                .update(cx, |_, _, cx| match view.read(cx).administration.as_ref() {
                    Some(Administration::Settings(page)) => {
                        let (value, error) = page.read(cx).config_check(key)?;
                        assert!(error.is_none(), "{error:?}");
                        value.is_null().then_some(())
                    }
                    _ => None,
                })
                .unwrap()
        },
    )
    .await;
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            assert!(window.try_find(("settings-entry", 0_usize)).is_none());
        })
        .unwrap();
    json!({"values": values, "removed": true})
}

fn open_named_vault(handle: AnyWindowHandle, cx: &mut AsyncApp, vault: &str) {
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click("settings-vault-name", cx);
            window.press("ctrl-a", cx);
            window.input(vault, cx);
            window.click("settings-open-vault", cx);
        })
        .unwrap();
}

async fn await_vault_grants(
    handle: AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut AsyncApp,
    vault: &str,
) -> (bool, bool, bool) {
    wait_until(
        cx,
        || "the named vault did not load",
        |cx| {
            handle
                .update(cx, |_, _, cx| match view.read(cx).administration.as_ref() {
                    Some(Administration::Settings(page)) => page.read(cx).vault_grants(vault),
                    _ => None,
                })
                .unwrap()
        },
    )
    .await
}

async fn check_named_vault(
    handle: AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut AsyncApp,
    fixture: &Fixture,
    output: &std::path::Path,
) {
    open_named_vault(handle, cx, SHARED);
    assert_eq!(
        await_vault_grants(handle, view, cx, SHARED).await,
        (true, true, true)
    );
    let write = |cx: &mut AsyncApp| {
        handle
            .update(cx, |_, window, cx| {
                let Some(Administration::Settings(page)) = view.read(cx).administration.as_ref()
                else {
                    panic!("settings")
                };
                page.clone().update(cx, |page, cx| {
                    page.fill_vault_check(KEY, &fixture.secret, window, cx)
                });
                window.render_frame(cx);
                window.click("settings-save", cx);
            })
            .unwrap();
    };
    write(cx);
    wait_vault(
        handle,
        view,
        cx,
        fixture,
        (true, false),
        "named vault masked entry",
    )
    .await;
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click(("settings-entry", 0_usize), cx);
            window.render_frame(cx);
            window
                .render_to_image()
                .unwrap()
                .save(output.join("gpui-vault-named.png"))
                .unwrap();
            window.click("settings-reveal", cx);
        })
        .unwrap();
    wait_vault(
        handle,
        view,
        cx,
        fixture,
        (true, true),
        "named vault revealed entry",
    )
    .await;
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click("settings-delete", cx);
            window.render_frame(cx);
            assert!(window.has_active_dialog(cx));
            window.click("confirm-settings-delete", cx);
        })
        .unwrap();
    wait_vault(
        handle,
        view,
        cx,
        fixture,
        (false, false),
        "named vault deleted entry",
    )
    .await;
    write(cx);
    wait_vault(
        handle,
        view,
        cx,
        fixture,
        (true, false),
        "named vault ready for the observer",
    )
    .await;
}

async fn check_vault_scope(
    handle: AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut AsyncApp,
    fixture: &Fixture,
    output: &std::path::Path,
) {
    select_page(handle, cx, 7);
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click(("settings-pane", 1_usize), cx);
        })
        .unwrap();
    open_named_vault(handle, cx, SHARED);
    assert_eq!(
        await_vault_grants(handle, view, cx, SHARED).await,
        (true, false, false)
    );
    wait_vault(
        handle,
        view,
        cx,
        fixture,
        (true, false),
        "reader sees masked metadata",
    )
    .await;
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click(("settings-entry", 0_usize), cx);
            window.render_frame(cx);
            for control in ["settings-save", "settings-delete", "settings-reveal"] {
                assert!(window.try_find(control).is_none());
            }
            window
                .render_to_image()
                .unwrap()
                .save(output.join("gpui-vault-scoped-metadata.png"))
                .unwrap();
        })
        .unwrap();
    open_named_vault(handle, cx, PRIVATE);
    assert_eq!(
        await_vault_grants(handle, view, cx, PRIVATE).await,
        (false, false, false)
    );
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            assert!(window.find("settings-read-denied").visible());
            assert!(window.try_find(("settings-entry", 0_usize)).is_none());
        })
        .unwrap();
    std::fs::write(
        output.join("named-vault-access.json"),
        serde_json::to_vec_pretty(&json!({
            "shared_metadata": true, "shared_reveal_denied": true, "shared_write_denied": true,
            "private_metadata_denied": true
        }))
        .unwrap(),
    )
    .unwrap();
}

async fn wait_vault(
    handle: AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut AsyncApp,
    fixture: &Fixture,
    expected: (bool, bool),
    label: &'static str,
) {
    wait_until(
        cx,
        || label,
        |cx| {
            handle
                .update(cx, |_, _, cx| match view.read(cx).administration.as_ref() {
                    Some(Administration::Settings(page)) => {
                        page.read(cx).vault_check(KEY, &fixture.secret)
                    }
                    _ => None,
                })
                .expect("check vault state")
                .filter(|state| *state == expected)
                .map(|_| ())
        },
    )
    .await;
}
