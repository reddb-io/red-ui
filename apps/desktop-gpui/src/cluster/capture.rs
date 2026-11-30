use super::{Fleet, Page, Snapshot};
use crate::SqlWorkspace;
use gpui_kit::{
    AnyWindowHandle, AsyncApp, Entity, Role, ScrollDelta, Window, point, px,
    test::TestWindowExt as _,
};
use serde::Deserialize;
use serde_json::{Value, json};
use std::{
    path::Path,
    time::{Duration, Instant},
};

#[derive(Deserialize)]
struct Fixture {
    name: String,
    wire: String,
    http: String,
}

pub(crate) async fn run(
    handle: AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut AsyncApp,
    output: &Path,
    fixture: Option<&Path>,
) -> Value {
    let fixtures = fixture
        .map(|file| serde_json::from_slice::<Vec<Fixture>>(&std::fs::read(file).unwrap()).unwrap())
        .unwrap_or_default();
    let primary = handle
        .update(cx, |_, window, cx| {
            let primary = view.read(cx).connections.active().unwrap().id;
            view.update(cx, |view, _| {
                for fixture in &fixtures {
                    view.connections
                        .add_cluster_fixture(&fixture.name, &fixture.wire, &fixture.http)
                        .unwrap();
                }
            });
            window.render_frame(cx);
            window
                .within("workspace-rail")
                .click(("rail-destination", 3_usize), cx);
            primary
        })
        .unwrap();
    let deadline = Instant::now() + Duration::from_secs(10);
    let mut report = loop {
        let snapshot = handle
            .update(cx, |_, window, cx| {
                let fleet = fleet(view.read(cx))?;
                let result =
                    serde_json::to_value(fleet.snapshot(primary).expect("primary status")).unwrap();
                screenshot(window, cx, output, "gpui-cluster.png");
                Some(result)
            })
            .unwrap();
        if let Some(snapshot) = snapshot {
            break snapshot;
        }
        assert!(Instant::now() < deadline, "cluster status did not load");
        cx.background_executor()
            .timer(Duration::from_millis(50))
            .await;
    };

    if !fixtures.is_empty() {
        report["topology"] = check_topology(handle, view, cx, output, primary).await;
    }

    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            if let Some(replica) = report["replication"]["replicas"][0]["id"].as_str() {
                window.click(("cluster-replica", 0_usize), cx);
                window.render_frame(cx);
                assert_eq!(view.read(cx).cluster_node.as_deref(), Some(replica));
                screenshot(window, cx, output, "gpui-cluster-replica.png");
                report["selected_replica"] = replica.to_owned().into();
            }
            window.click("cluster-primary-node", cx);
            window.click("toggle-cluster-live", cx);
        })
        .unwrap();
    let initial = report["snapshot_at_unix_ms"].as_u64().unwrap();
    let deadline = Instant::now() + Duration::from_secs(9);
    loop {
        let timestamp = handle
            .update(cx, |_, _, cx| {
                fleet(view.read(cx))
                    .and_then(|fleet| fleet.snapshot(primary))
                    .map_or(0, snapshot_time)
            })
            .unwrap();
        if timestamp >= initial + 2_500 {
            break;
        }
        assert!(Instant::now() < deadline, "live cluster did not refresh");
        cx.background_executor()
            .timer(Duration::from_millis(100))
            .await;
    }
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click("toggle-cluster-live", cx);
            assert!(!view.read(cx).cluster_live);
        })
        .unwrap();
    report["live_updates"] = true.into();
    report
}

fn snapshot_time(snapshot: &Snapshot) -> u64 {
    snapshot.snapshot_at_unix_ms
}

fn fleet(view: &SqlWorkspace) -> Option<&Fleet> {
    let Page::Ready(fleet) = view.cluster.as_ref()? else {
        return None;
    };
    Some(fleet)
}

async fn check_topology(
    handle: AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut AsyncApp,
    output: &Path,
    primary: u64,
) -> Value {
    let offline = handle
        .update(cx, |_, window, cx| {
            let fleet = fleet(view.read(cx)).unwrap();
            let replica = fleet
                .profiles
                .iter()
                .find(|profile| profile.name == "Réplica de teste")
                .unwrap()
                .id;
            let offline = fleet
                .profiles
                .iter()
                .find(|profile| profile.name == "Perfil indisponível")
                .unwrap()
                .id;
            assert_eq!(fleet.profiles.len(), 3);
            assert_eq!(
                fleet.reachable().count(),
                2,
                "{}",
                fleet
                    .profiles
                    .iter()
                    .map(|p| format!("{}: {:?}", p.name, p.result.as_ref().err()))
                    .collect::<Vec<_>>()
                    .join(", ")
            );
            assert_eq!(fleet.snapshot(replica).unwrap().replication.role, "replica");
            assert!(fleet.snapshot(offline).is_none());
            let edges = fleet.edges();
            assert_eq!(
                edges
                    .iter()
                    .map(|edge| (edge.primary, edge.replica))
                    .collect::<Vec<_>>(),
                [(primary, replica)],
                "replica endpoint {:?}",
                fleet.snapshot(replica).unwrap().replication.primary_addr
            );

            window.render_frame(cx);
            window.click(("cluster-node", replica as usize), cx);
            assert_eq!(view.read(cx).cluster_profile, Some(replica));
            assert_eq!(
                view.read(cx)
                    .cluster_profile_picker
                    .selection()
                    .value(cx)
                    .map(|value| value.as_str().parse::<u64>().unwrap()),
                Some(replica)
            );
            assert_eq!(view.read(cx).connections.active().unwrap().id, primary);
            screenshot(window, cx, output, "gpui-cluster-topology.png");

            let bounds = window.find("cluster-diagram").bounds();
            let start = bounds.origin + point(px(35.), px(28.));
            let moved = point(px(90.), px(38.));
            window.drag(start, start + moved, cx);
            assert_eq!(view.read(cx).cluster_viewport.pan, moved);
            window.scroll("cluster-diagram", ScrollDelta::Lines(point(0., 1.)), cx);
            assert!(view.read(cx).cluster_viewport.scale > 1.);
            assert_ne!(view.read(cx).cluster_viewport.pan, moved);
            screenshot(window, cx, output, "gpui-cluster-pan-zoom.png");
            let scale = view.read(cx).cluster_viewport.scale;
            window.click("cluster-zoom-in", cx);
            assert!(view.read(cx).cluster_viewport.scale > scale);
            window.click("cluster-zoom-out", cx);
            assert!((view.read(cx).cluster_viewport.scale - scale).abs() < 0.001);
            window.click("cluster-reset-view", cx);
            assert_eq!(view.read(cx).cluster_viewport.scale, 1.);
            assert_eq!(view.read(cx).cluster_viewport.pan.x, px(0.));
            assert_eq!(view.read(cx).cluster_viewport.pan.y, px(0.));

            assert_eq!(window.find("cluster-profile").role(), Some(Role::ComboBox));
            window.within("cluster-profile").click("input", cx);
            window.input("Perfil indispon", cx);
            offline
        })
        .unwrap();
    let deadline = Instant::now() + Duration::from_secs(5);
    let offline_key = offline.to_string();
    let primary_key = primary.to_string();
    loop {
        let filtered = handle
            .update(cx, |_, window, cx| {
                window.render_frame(cx);
                let menu = window.within("cluster-profile");
                menu.try_find(offline_key.clone()).is_some()
                    && menu.try_find(primary_key.clone()).is_none()
            })
            .unwrap();
        if filtered {
            break;
        }
        assert!(
            Instant::now() < deadline,
            "cluster profile search did not filter the menu"
        );
        cx.background_executor()
            .timer(Duration::from_millis(50))
            .await;
    }
    handle
        .update(cx, |_, window, cx| {
            screenshot(window, cx, output, "gpui-cluster-profile-picker.png");
            window.press("down", cx);
            window.press("enter", cx);
        })
        .unwrap();
    handle
        .update(cx, |_, window, cx| {
            assert_eq!(view.read(cx).cluster_profile, Some(offline));
            assert_eq!(view.read(cx).connections.active().unwrap().id, primary);
            window.within("cluster-profile").click("input", cx);
            window.within("cluster-profile").click(primary_key, cx);
        })
        .unwrap();
    handle
        .update(cx, |_, _, cx| {
            assert_eq!(view.read(cx).cluster_profile, Some(primary));
        })
        .unwrap();
    json!({ "profiles": 3, "reachable": 2, "edges": 1, "selectedReplicaProfile": true,
        "offlineProfile": true, "profileSearchAndKeyboard": true, "pan": true,
        "wheelZoom": true, "zoomButtons": true,
        "reset": true, "activeConnectionUnchanged": true })
}

fn screenshot(window: &mut Window, cx: &mut gpui_kit::App, output: &Path, name: &str) {
    window.render_frame(cx);
    window
        .render_to_image()
        .unwrap()
        .save(output.join(name))
        .unwrap();
}
