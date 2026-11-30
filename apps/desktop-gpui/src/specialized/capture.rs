use super::{data, graph_plot, operation::Operation};
use crate::{SqlWorkspace, renderers::Renderer, wait_for_snapshot};
use gpui_kit::component::WindowExt;
use gpui_kit::test::TestWindowExt;
use gpui_kit::{AnyWindowHandle, AsyncApp, ElementId, Entity, ScrollDelta, point, px};
use serde_json::{Value, json};
use std::{
    path::Path,
    time::{Duration, Instant},
};

pub(crate) async fn run(
    handle: AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut AsyncApp,
    output: &Path,
) -> Value {
    open(handle, view, cx, "verification_series", Renderer::Series).await;
    frame(handle, cx, ("series-choice", 1_usize));
    frame(handle, cx, ("series-bucket-size", 2_usize));
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            let bounds = window.find("event-series-chart").bounds();
            window.click_at(
                "event-series-chart",
                point(bounds.size.width * 0.25, bounds.size.height * 0.4),
                cx,
            );
            let doc = view.read(cx).active_document().unwrap();
            assert!(
                doc.specialized.series_bucket.is_some(),
                "clicked interval did not select a bucket"
            );
            assert_eq!(doc.specialized.series_bucket_ms, Some(60_000));
        })
        .unwrap();
    screenshot(handle, cx, output, "series-buckets");
    frame(handle, cx, "series-clear-range");
    frame(handle, cx, "series-pick-bucket");
    frame(handle, cx, ("series-bucket", 0_usize));
    assert!(
        handle
            .update(cx, |_, _, cx| view
                .read(cx)
                .active_document()
                .unwrap()
                .specialized
                .series_bucket
                .is_some())
            .unwrap()
    );
    frame(handle, cx, "series-value");
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            let bounds = window.find("event-series-chart").bounds();
            let from = bounds.origin + point(px(3.), bounds.size.height * 0.4);
            let to = bounds.origin + point(bounds.size.width * 0.7, bounds.size.height * 0.4);
            window.drag(from, to, cx);
            let doc = view.read(cx).active_document().unwrap();
            let (start, end) = doc
                .specialized
                .series_chart
                .range
                .expect("brushed chart range");
            assert!(end > start);
            let groups = data::series(
                doc.result.as_ref().unwrap().as_ref().unwrap(),
                doc.grid().unwrap().visible_rows(),
            );
            let first = &groups["latency"][0];
            let last = &groups["latency"][1];
            assert_eq!(start, first.time as f64);
            assert!(end < last.time as f64);
            window.render_frame(cx);
            window.find(("series-event", first.row));
            assert!(window.try_find(("series-event", last.row)).is_none());
        })
        .unwrap();
    screenshot(handle, cx, output, "series-selection");
    frame(handle, cx, "series-clear-range");
    frame(handle, cx, "series-previous");
    inspect(handle, cx, "series-sample");
    screenshot(handle, cx, output, "series");
    let series = handle.update(cx, |_, _, cx| {
        let doc = view.read(cx).active_document().unwrap();
        let groups = data::series(doc.result.as_ref().unwrap().as_ref().unwrap(), doc.grid().unwrap().visible_rows());
        assert_eq!(doc.specialized.series.as_deref(), Some("latency"));
        let latency = &groups["latency"];
        assert!(latency[0].time > 1_700_000_000_000 && latency[0].time < latency[1].time);
        assert_eq!(latency.iter().map(|sample| sample.value).collect::<Vec<_>>(), [8., 13.]);
        assert_eq!(doc.specialized.sample, Some(0));
        json!({"series": groups.len(), "selected": "latency", "inspected_value": latency[0].value, "bucket_clicked": true, "bucket_picker": true, "brushed_range": true})
    }).unwrap();

    open(handle, view, cx, "verification_queue", Renderer::Queue).await;
    inspect(handle, cx, ("queue-message", 0_usize));
    submit(
        handle,
        cx,
        "queue-enqueue",
        &["{\"job\":\"native explorer\",\"op\":\"insert\",\"collection\":\"work\"}"],
    );
    wait_operation(handle, view, cx, Operation::Enqueue).await;
    let messages = wait_for_snapshot(handle, view, cx).await;
    assert_eq!(messages["rows"].as_array().unwrap().len(), 2);
    assert!(messages["rows"].to_string().contains("native explorer"));
    frame(handle, cx, "queue-length");
    let count = wait_operation(handle, view, cx, Operation::QueueLength).await;
    assert_eq!(count[0]["len"], 2);
    screenshot(handle, cx, output, "queue");
    submit(handle, cx, "queue-pending", &["reviewers"]);
    let pending = wait_operation(handle, view, cx, Operation::QueuePending).await;
    assert!(pending.is_empty());
    submit(handle, cx, "queue-read", &["reviewers", "gpui-test", "2"]);
    let delivered = wait_operation(handle, view, cx, Operation::QueueRead).await;
    assert_eq!(delivered.len(), 2);
    assert!(
        delivered
            .iter()
            .all(|message| message["consumer"] == "gpui-test")
    );
    submit(handle, cx, "queue-pending", &["reviewers"]);
    assert_eq!(
        wait_operation(handle, view, cx, Operation::QueuePending)
            .await
            .len(),
        2
    );
    submit(
        handle,
        cx,
        "queue-ack",
        &["reviewers", delivered[0]["message_id"].as_str().unwrap()],
    );
    assert_eq!(
        wait_operation(handle, view, cx, Operation::QueueAck).await[0]["message"],
        "message acknowledged"
    );
    wait_for_snapshot(handle, view, cx).await;
    submit(
        handle,
        cx,
        "queue-nack",
        &["reviewers", delivered[1]["message_id"].as_str().unwrap()],
    );
    assert_eq!(
        wait_operation(handle, view, cx, Operation::QueueNack).await[0]["message"],
        "message requeued"
    );
    let remaining = wait_for_snapshot(handle, view, cx).await;
    assert_eq!(remaining["rows"].as_array().unwrap().len(), 1);

    open(handle, view, cx, "verification_fanout", Renderer::Queue).await;
    submit(handle, cx, "queue-read", &["", "subscriber-a", "1"]);
    let fanout = wait_operation(handle, view, cx, Operation::QueueRead).await;
    assert_eq!(fanout[0]["payload"], "fanout announcement");
    submit(handle, cx, "queue-read", &["", "subscriber-b", "1"]);
    let other_fanout = wait_operation(handle, view, cx, Operation::QueueRead).await;
    assert_eq!(other_fanout[0]["message_id"], fanout[0]["message_id"]);

    let graph = Box::pin(run_graph(handle, view, cx, output)).await;

    open(handle, view, cx, "verification_vectors", Renderer::Vector).await;
    inspect(handle, cx, ("vector-record", 0_usize));
    submit(handle, cx, "vector-search", &["[1, 0]", "2"]);
    let vectors = wait_operation(handle, view, cx, Operation::Vector).await;
    assert_eq!(vectors.len(), 2);
    assert_eq!(vectors[0]["content"], "gateway runbook");
    assert_eq!(vectors[0]["score"], 1);
    screenshot(handle, cx, output, "vector");
    submit(handle, cx, "vector-text-search", &["gateway subject", "2"]);
    let text_vectors = wait_operation(handle, view, cx, Operation::TextVector).await;
    assert_eq!(text_vectors[0]["content"], "gateway runbook");

    open(handle, view, cx, "verification_stats", Renderer::Stats).await;
    inspect(handle, cx, ("stat-record", 0_usize));
    let stats = handle
        .update(cx, |_, _, cx| {
            let doc = view.read(cx).active_document().unwrap();
            let metrics = data::stats(
                doc.result.as_ref().unwrap().as_ref().unwrap(),
                doc.grid().unwrap().visible_rows(),
            );
            assert!(
                metrics
                    .iter()
                    .any(|(_, name, value)| name == "count" && value == "2")
            );
            assert!(
                metrics
                    .iter()
                    .any(|(_, name, value)| name == "memory_bytes" && value.ends_with(" bytes"))
            );
            json!({"count": 2, "metrics": metrics.len()})
        })
        .unwrap();
    screenshot(handle, cx, output, "stats");
    for name in ["verification_sketch", "verification_filter"] {
        open(handle, view, cx, name, Renderer::Stats).await;
        inspect(handle, cx, ("stat-record", 0_usize));
    }

    open(handle, view, cx, "verification_diff", Renderer::Diff).await;
    // Switch to the grid, then explicitly select the diff explorer again.
    frame(handle, cx, ("result-renderer", 1_usize));
    frame(handle, cx, "specialized-picker");
    frame(handle, cx, ("specialized-renderer", 5_usize));
    frame(handle, cx, ("diff-kind", 1_usize));
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            assert!(window.try_find("diff-field-stable").is_none());
            assert!(window.try_find("diff-field-state").is_some());
        })
        .unwrap();
    frame(handle, cx, "diff-unchanged");
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.find("diff-field-stable");
        })
        .unwrap();
    inspect(handle, cx, ("diff-record", 0_usize));
    screenshot(handle, cx, output, "diff");

    json!({
        "series": series,
        "queue": {"enqueued": true, "backlog": count[0]["len"], "pending_empty": true, "delivered": delivered.len(), "acked": true, "nacked": true, "fanout": true},
        "graph": graph,
        "vector": {"results": vectors.len(), "top_result": vectors[0]["content"], "top_score": vectors[0]["score"], "text_top_result": text_vectors[0]["content"], "text_provider": "local fixture"},
        "stats": {"hll": stats, "sketch": true, "filter": true},
        "diff": {"changed_field": "state", "unchanged_field_toggled": true, "override": true},
    })
}

async fn run_graph(
    handle: AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut AsyncApp,
    output: &Path,
) -> Value {
    open(handle, view, cx, "verification_graph", Renderer::Graph).await;
    let graph = handle
        .update(cx, |_, _, cx| {
            let doc = view.read(cx).active_document().unwrap();
            data::graph(
                doc.result.as_ref().unwrap().as_ref().unwrap(),
                doc.grid().unwrap().visible_rows(),
            )
        })
        .unwrap();
    assert_eq!((graph.nodes.len(), graph.edges.len()), (3, 2));
    frame(handle, cx, "graph-zoom-in");
    frame(handle, cx, "graph-pan-right");
    assert_eq!(
        handle
            .update(cx, |_, _, cx| view
                .read(cx)
                .active_document()
                .unwrap()
                .specialized
                .graph_offset)
            .unwrap(),
        (1, 0)
    );
    frame(handle, cx, "graph-reset-pan");
    frame(handle, cx, "graph-view");
    frame(handle, cx, ("graph-type", 1_usize));
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.find(("graph-node", 1_usize));
            assert!(window.try_find(("graph-node", 2_usize)).is_none());
            window.find(("graph-edge", 0_usize));
        })
        .unwrap();
    frame(handle, cx, ("graph-type", 2_usize));
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            assert!(window.try_find(("graph-node", 0_usize)).is_none());
        })
        .unwrap();
    frame(handle, cx, ("graph-type", 0_usize));
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click("graph-filter", cx);
            window.input("STORE", cx);
            window.render_frame(cx);
            window.find(("graph-node", 0_usize));
            assert!(window.try_find(("graph-node", 1_usize)).is_none());
            assert!(window.try_find(("graph-edge", 0_usize)).is_none());
            window.press("ctrl-a", cx);
            window.press("backspace", cx);
            window.click("graph-limit", cx);
            window.press("ctrl-a", cx);
            window.input("2", cx);
            window.render_frame(cx);
            window.find(("graph-node", 1_usize));
            assert!(window.try_find(("graph-node", 2_usize)).is_none());
            window.press("ctrl-a", cx);
            window.input("350", cx);
        })
        .unwrap();
    inspect(handle, cx, ("graph-node", 0_usize));
    inspect(handle, cx, ("graph-edge", 0_usize));
    frame(handle, cx, "graph-view");
    frame(handle, cx, "graph-mode-svg");
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            let bounds = window.find("graph-svg").bounds();
            assert!(
                view.read(cx)
                    .active_document()
                    .unwrap()
                    .specialized
                    .graph_view
                    .svg_image_size()
                    .is_some(),
                "GPUI SVG renderer produced no image"
            );
            let center = bounds.center();
            window.drag(center, center + point(px(42.), px(28.)), cx);
            assert_eq!(
                view.read(cx)
                    .active_document()
                    .unwrap()
                    .specialized
                    .graph_view
                    .pan,
                point(px(42.), px(28.))
            );
            window.scroll("graph-svg", ScrollDelta::Lines(point(0., 1.)), cx);
            assert_eq!(
                view.read(cx)
                    .active_document()
                    .unwrap()
                    .specialized
                    .graph_zoom,
                1
            );
        })
        .unwrap();
    frame(handle, cx, "graph-reset-pan");
    handle.update(cx, |_, window, cx| {
        window.render_frame(cx);
        let bounds = window.find("graph-svg").bounds();
        let (node, _) = graph_plot::test_geometry(&graph, bounds);
        window.click_at("graph-svg", node, cx);
        let special = &view.read(cx).active_document().unwrap().specialized;
        assert!(matches!(&special.graph_view.selected, Some(graph_plot::Selection::Node(id)) if graph.nodes.contains_key(id)));
        let selected = special.graph_view.selected.clone();
        window.press("right", cx);
        let state = &view.read(cx).active_document().unwrap().specialized.graph_view;
        assert!(matches!(state.selected, Some(graph_plot::Selection::Node(_))) && state.selected != selected);
        window.press("escape", cx);
        assert!(view.read(cx).active_document().unwrap().specialized.graph_view.selected.is_none());
        window.click_at("graph-svg", node, cx);
    }).unwrap();
    screenshot(handle, cx, output, "graph-svg");
    inspect_graph_selection(handle, cx);
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            let bounds = window.find("graph-svg").bounds();
            let (_, edge) = graph_plot::test_geometry(&graph, bounds);
            window.click_at("graph-svg", edge, cx);
            assert!(matches!(
                &view
                    .read(cx)
                    .active_document()
                    .unwrap()
                    .specialized
                    .graph_view
                    .selected,
                Some(graph_plot::Selection::Edge(_))
            ));
        })
        .unwrap();
    inspect_graph_selection(handle, cx);
    frame(handle, cx, "graph-clear-selection");
    frame(handle, cx, "graph-group");
    frame(handle, cx, "graph-bundle");
    handle
        .update(cx, |_, _, cx| {
            let state = &view
                .read(cx)
                .active_document()
                .unwrap()
                .specialized
                .graph_view;
            assert!(state.grouped && state.bundled);
            assert_eq!(graph_plot::test_presentation(&graph, state), (3, 2, true));
        })
        .unwrap();
    screenshot(handle, cx, output, "graph-communities");
    frame(handle, cx, "graph-collapse-all");
    handle
        .update(cx, |_, window, cx| {
            assert_eq!(
                graph_plot::test_presentation(
                    &graph,
                    &view
                        .read(cx)
                        .active_document()
                        .unwrap()
                        .specialized
                        .graph_view
                ),
                (1, 0, false)
            );
            window.render_frame(cx);
            window.click("graph-svg", cx);
            let state = &view
                .read(cx)
                .active_document()
                .unwrap()
                .specialized
                .graph_view;
            assert!(
                state.collapsed.is_empty(),
                "clicking the community expands it"
            );
            assert_eq!(graph_plot::test_presentation(&graph, state), (3, 2, true));
        })
        .unwrap();
    frame(handle, cx, "graph-collapse-all");
    frame(handle, cx, "graph-collapse-all");
    frame(handle, cx, "graph-bundle");
    frame(handle, cx, "graph-group");
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            let bounds = window.find("graph-svg").bounds();
            let (node, _) = graph_plot::test_geometry(&graph, bounds);
            window.click_at("graph-svg", node, cx);
            window.render_frame(cx);
            window.click("graph-collapse-selected", cx);
            assert_eq!(
                graph_plot::test_presentation(
                    &graph,
                    &view
                        .read(cx)
                        .active_document()
                        .unwrap()
                        .specialized
                        .graph_view
                ),
                (1, 0, false)
            );
            window.render_frame(cx);
            window.click("graph-svg", cx);
        })
        .unwrap();
    frame(handle, cx, "graph-mode-canvas");
    submit(handle, cx, "graph-neighbors", &["gateway"]);
    let neighbors = wait_operation(handle, view, cx, Operation::Neighbors).await;
    assert_eq!(neighbors[1]["label"], "service");
    frame(handle, cx, "graph-centrality");
    let centrality = wait_operation(handle, view, cx, Operation::Centrality).await;
    assert_eq!(centrality[0]["label"], "service");
    submit(handle, cx, "graph-path", &["gateway", "store"]);
    let path = wait_operation(handle, view, cx, Operation::Path).await;
    assert_eq!(path[0]["path_found"], true);
    assert_eq!(path[0]["hop_count"], 2);
    assert_eq!(path[0]["total_weight"], 3);
    screenshot(handle, cx, output, "graph");

    frame(handle, cx, "new-query");
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click("sql-editor", cx);
            window.input("MATCH (a)-[r]->(b) RETURN a, r, b LIMIT 5", cx);
            window.press("ctrl-enter", cx);
        })
        .unwrap();
    wait_for_snapshot(handle, view, cx).await;
    handle
        .update(cx, |_, window, cx| {
            let workspace = view.read(cx);
            let doc = workspace.active_document().unwrap();
            let result = doc.result.as_ref().unwrap().as_ref().unwrap();
            let graph = data::graph(result, doc.grid().unwrap().visible_rows());
            assert_eq!((graph.nodes.len(), graph.edges.len()), (7, 5));
            window.render_frame(cx);
            window.find("specialized-view");
        })
        .unwrap();
    screenshot(handle, cx, output, "graph-match");

    open(
        handle,
        view,
        cx,
        "verification_graph_communities",
        Renderer::Graph,
    )
    .await;
    let topology = handle
        .update(cx, |_, _, cx| {
            let doc = view.read(cx).active_document().unwrap();
            data::graph(
                doc.result.as_ref().unwrap().as_ref().unwrap(),
                doc.grid().unwrap().visible_rows(),
            )
        })
        .unwrap();
    frame(handle, cx, "graph-mode-svg");
    frame(handle, cx, "graph-group");
    frame(handle, cx, "graph-bundle");
    screenshot(handle, cx, output, "graph-two-communities");
    frame(handle, cx, "graph-collapse-all");
    handle
        .update(cx, |_, window, cx| {
            let state = &view
                .read(cx)
                .active_document()
                .unwrap()
                .specialized
                .graph_view;
            assert_eq!(state.collapsed.len(), 2);
            assert_eq!(
                graph_plot::test_presentation(&topology, state),
                (2, 1, false)
            );
            window.render_frame(cx);
            let bounds = window.find("graph-svg").bounds();
            let state = &view
                .read(cx)
                .active_document()
                .unwrap()
                .specialized
                .graph_view;
            let first = graph_plot::test_community_offset(&topology, state, bounds);
            window.click_at("graph-svg", first, cx);
            let state = &view
                .read(cx)
                .active_document()
                .unwrap()
                .specialized
                .graph_view;
            assert_eq!(state.collapsed.len(), 1);
            assert_eq!(graph_plot::test_presentation(&topology, state).0, 3);
        })
        .unwrap();
    screenshot(handle, cx, output, "graph-community-expanded");
    json!({"nodes": graph.nodes.len(), "edges": graph.edges.len(), "neighbors": neighbors.len(), "centrality": centrality.len(), "path_hops": path[0]["hop_count"], "type_filter": true, "pan": true, "match_query": true, "svg_rendered": true, "pointer_pan": true, "scroll_zoom": true, "node_and_edge_selection": true, "text_filter": true, "node_limit": true, "grouped_and_bundled": true, "collapse_and_expand_community": true, "two_communities": true, "keyboard_selection": true})
}

pub(crate) async fn run_catalog(
    handle: AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut AsyncApp,
    output: &Path,
) -> Value {
    frame(handle, cx, "schema-system");
    let deadline = Instant::now() + Duration::from_secs(10);
    loop {
        let found = handle
            .update(cx, |_, _, cx| {
                let workspace = view.read(cx);
                assert!(
                    workspace.system_error.is_none(),
                    "system catalog failed: {:?}",
                    workspace.system_error
                );
                workspace
                    .schema
                    .iter()
                    .any(|table| table.internal && table.name == "red.config")
            })
            .unwrap();
        if found {
            break;
        }
        assert!(Instant::now() < deadline, "system collections did not load");
        cx.background_executor()
            .timer(Duration::from_millis(50))
            .await;
    }
    frame(handle, cx, "schema-system");
    assert!(
        !handle
            .update(cx, |_, _, cx| view
                .read(cx)
                .schema
                .iter()
                .any(|table| table.internal))
            .unwrap()
    );

    open_tab(handle, view, cx, "verification_history").await;
    frame(handle, cx, "collection-metadata");
    wait_element(handle, cx, "catalog-metadata").await;
    screenshot(handle, cx, output, "collection-metadata");
    handle
        .update(cx, |_, window, cx| window.close_dialog(cx))
        .unwrap();
    frame(handle, cx, "collection-history");
    wait_element(handle, cx, ("catalog-commit", 1_usize)).await;
    frame(handle, cx, ("catalog-from", 1_usize));
    frame(handle, cx, ("catalog-to", 0_usize));
    frame(handle, cx, "catalog-compare");
    wait_element(handle, cx, ("catalog-diff-entry", 0_usize)).await;
    wait_element(handle, cx, "catalog-diff-status").await;
    screenshot(handle, cx, output, "history");
    handle
        .update(cx, |_, window, cx| window.close_dialog(cx))
        .unwrap();

    let versioning = [
        ("table", "verification_edits"),
        ("document", "verification_document_edits"),
        ("kv", "verification_kv_edits"),
        ("graph", "verification_graph"),
        ("vector", "verification_vectors"),
        ("timeseries", "verification_series"),
    ];
    for (model, collection) in versioning {
        open_tab(handle, view, cx, collection).await;
        frame(handle, cx, "collection-history");
        wait_element(handle, cx, "catalog-history-disabled").await;
        frame(handle, cx, "catalog-enable-vcs");
        wait_element(handle, cx, "catalog-history").await;
        if model == "document" {
            screenshot(handle, cx, output, "document-versioning");
        }
        handle
            .update(cx, |_, window, cx| window.close_dialog(cx))
            .unwrap();
    }
    json!({"system_collections": true, "metadata": true, "versioning_enabled": true,
        "versioning_models": versioning.map(|(model, _)| model),
        "commit_diff": {"collection": "verification_history", "field": "status"}})
}

pub(crate) async fn run_link(
    handle: AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut AsyncApp,
    output: &Path,
) -> Value {
    let address = handle
        .update(cx, |_, _, cx| {
            view.read(cx)
                .connections
                .active()
                .unwrap()
                .http_address
                .clone()
                .unwrap()
        })
        .unwrap();
    follow_link(
        handle,
        view,
        cx,
        &address,
        "verification_documents",
        "json",
        Renderer::Json,
    )
    .await;
    wait_element(handle, cx, "result-records").await;
    screenshot(handle, cx, output, "connection-link");
    follow_link(
        handle,
        view,
        cx,
        &address,
        "verification_graph",
        "svg",
        Renderer::GraphSvg,
    )
    .await;
    wait_element(handle, cx, "graph-svg").await;
    assert!(
        handle
            .update(cx, |_, _, cx| view
                .read(cx)
                .active_document()
                .unwrap()
                .specialized
                .graph_view
                .svg_image_size()
                .is_some())
            .unwrap()
    );
    screenshot(handle, cx, output, "graph-svg-link");
    handle
        .update(cx, |_, window, cx| {
            crate::connections::open_manager_from_ui(window, cx);
        })
        .unwrap();
    frame(handle, cx, "connection-capabilities");
    wait_element(handle, cx, "capability-Versão").await;
    wait_element(handle, cx, "capability-Histórico por SQL").await;
    screenshot(handle, cx, output, "capabilities");
    handle
        .update(cx, |_, window, cx| window.close_dialog(cx))
        .unwrap();
    let (wire, profile) = handle
        .update(cx, |_, _, cx| {
            let active = view.read(cx).connections.active().unwrap();
            (active.address.clone(), active.id)
        })
        .unwrap();
    for scheme in ["red+tcp", "red+wire"] {
        let link = wire.replacen("red://", &format!("{scheme}://"), 1);
        let mut link = url::Url::parse(&link).unwrap();
        link.query_pairs_mut().append_pair("to", "/security");
        let revision = handle
            .update(cx, |_, _, cx| view.read(cx).database_revision)
            .unwrap();
        submit_connection_link(handle, cx, link.as_str());
        let deadline = Instant::now() + Duration::from_secs(12);
        loop {
            let ready = handle
                .update(cx, |_, _, cx| {
                    let app = view.read(cx);
                    app.database_revision > revision
                        && app
                            .connections
                            .active()
                            .is_some_and(|active| active.id == profile)
                        && matches!(app.administration, Some(crate::Administration::Security(_)))
                })
                .unwrap();
            if ready {
                break;
            }
            assert!(
                Instant::now() < deadline,
                "native link {scheme} did not reconnect"
            );
            cx.background_executor()
                .timer(Duration::from_millis(50))
                .await;
        }
    }
    submit_connection_link(handle, cx, "red+unix://remote.example/C:/reddb.sock");
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            assert_eq!(
                window.find("connections-notice").role(),
                Some(gpui_kit::Role::Alert)
            );
            assert_eq!(view.read(cx).connections.active().unwrap().id, profile);
            window.click("return-to-workspace", cx);
        })
        .unwrap();
    json!({"connection": true, "collection": "verification_documents", "renderer": "json", "svg_route": true,
      "http_alias": true, "base64_fragment": true, "capabilities": true, "tcp_alias": true, "wire_alias": true,
      "local_transport_explained": true})
}

pub(crate) async fn run_socket_link(
    handle: AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut AsyncApp,
    output: &std::path::Path,
    address: Option<&str>,
) -> Option<Value> {
    let address = address?;
    follow_link(
        handle,
        view,
        cx,
        address,
        "database_instances",
        "table",
        Renderer::Table,
    )
    .await;
    handle
        .update(cx, |_, window, cx| {
            view.update(cx, |workspace, cx| {
                assert_eq!(workspace.connections.active().unwrap().address, address);
                assert!(workspace.connections.active_http().is_none());
                let editor = workspace.active_document().unwrap().editor.clone();
                editor.update(cx, |editor, cx| {
                    editor.set_value(include_str!("../reference.sql").trim(), window, cx)
                });
                workspace.execute(window, cx);
            });
        })
        .unwrap();
    let mut snapshot = crate::wait_for_snapshot(handle, view, cx).await;
    assert_eq!(snapshot["streamed"], false);
    snapshot["transport"] = json!("RedWire AF_UNIX");
    screenshot(handle, cx, output, "unix-socket-link");
    Some(snapshot)
}

async fn follow_link(
    handle: AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut AsyncApp,
    address: &str,
    collection: &str,
    mode: &str,
    renderer: Renderer,
) {
    let route = format!("/c/{collection}/p/{mode}");
    let link = if renderer == Renderer::Json || address.starts_with("red+unix:") {
        let direct = address.replacen("http://", "red+http://", 1);
        let mut url = url::Url::parse(&direct).unwrap();
        url.query_pairs_mut().append_pair("to", &route);
        url
    } else {
        use base64::{Engine, engine::general_purpose::URL_SAFE_NO_PAD};
        let encoded = format!("base64:{}", URL_SAFE_NO_PAD.encode(address));
        let mut url = url::Url::parse("http://localhost/collections").unwrap();
        let fragment = url::form_urlencoded::Serializer::new(String::new())
            .append_pair("cs", &encoded)
            .append_pair("to", &route)
            .finish();
        url.set_fragment(Some(&fragment));
        url
    };
    let revision = handle
        .update(cx, |_, _, cx| view.read(cx).database_revision)
        .unwrap();
    submit_connection_link(handle, cx, link.as_str());
    let deadline = Instant::now() + Duration::from_secs(12);
    loop {
        let ready = handle
            .update(cx, |_, _, cx| {
                let workspace = view.read(cx);
                workspace.database_revision > revision
                    && workspace.active_document().is_some_and(|doc| {
                        doc.collection.as_deref() == Some(collection)
                            && doc.renderer == Some(renderer)
                    })
            })
            .unwrap();
        if ready {
            break;
        }
        assert!(
            Instant::now() < deadline,
            "PWA connection link did not open the selected collection and renderer"
        );
        cx.background_executor()
            .timer(Duration::from_millis(60))
            .await;
    }
    assert_eq!(
        wait_for_snapshot(handle, view, cx).await["collection"],
        collection
    );
}

fn submit_connection_link(handle: AnyWindowHandle, cx: &mut AsyncApp, link: &str) {
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            if window.try_find("open-connection-entry").is_some() {
                window.click("open-connection-entry", cx);
            } else if window.try_find("back-to-connect").is_some() {
                window.click("back-to-connect", cx);
            }
            window.click("connection-entry-address", cx);
            window.press("ctrl-a", cx);
            window.input(link, cx);
            window.press("enter", cx);
        })
        .unwrap();
}

async fn open(
    handle: AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut AsyncApp,
    name: &str,
    renderer: Renderer,
) {
    open_tab(handle, view, cx, name).await;
    handle
        .update(cx, |_, window, cx| {
            let doc = view.read(cx).active_document().unwrap();
            let result = doc.result.as_ref().unwrap().as_ref().unwrap();
            assert!(
                Renderer::auto(doc.collection_model.as_deref(), Some(result)) == renderer,
                "renderer not selected for {name}"
            );
            window.render_frame(cx);
            window.find("specialized-view");
        })
        .unwrap();
}

pub(crate) async fn open_tab(
    handle: AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut AsyncApp,
    name: &str,
) {
    handle
        .update(cx, |_, window, cx| {
            view.update(cx, |workspace, cx| {
                assert!(
                    workspace.open_named_collection(name, None, window, cx),
                    "missing collection {name}"
                );
            });
        })
        .unwrap();
    assert_eq!(
        wait_for_snapshot(handle, view, cx).await["collection"],
        name
    );
}

async fn wait_element(handle: AnyWindowHandle, cx: &mut AsyncApp, id: impl Into<ElementId>) {
    let id = id.into();
    let deadline = Instant::now() + Duration::from_secs(10);
    loop {
        if handle
            .update(cx, |_, window, cx| {
                window.render_frame(cx);
                window.try_find(id.clone()).is_some()
            })
            .unwrap()
        {
            return;
        }
        assert!(
            Instant::now() < deadline,
            "catalog element {id:?} timed out"
        );
        cx.background_executor()
            .timer(Duration::from_millis(50))
            .await;
    }
}

fn frame(handle: AnyWindowHandle, cx: &mut AsyncApp, id: impl Into<ElementId>) {
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window.click(id, cx);
        })
        .unwrap();
}

fn inspect_graph_selection(handle: AnyWindowHandle, cx: &mut AsyncApp) {
    let scrolled = handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            let scrolled = !window
                .try_find("graph-selection-json")
                .expect("No details for the selected graph object")
                .visible();
            if scrolled {
                window.scroll("graph-view", ScrollDelta::Lines(point(0., -4.)), cx);
            }
            scrolled
        })
        .unwrap();
    inspect(handle, cx, "graph-selection-json");
    if scrolled {
        handle
            .update(cx, |_, window, cx| {
                window.render_frame(cx);
                window.scroll(
                    "graph-selection-json",
                    ScrollDelta::Lines(point(0., 4.)),
                    cx,
                );
            })
            .unwrap();
    }
}
fn inspect(handle: AnyWindowHandle, cx: &mut AsyncApp, id: impl Into<ElementId>) {
    frame(handle, cx, id);
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            assert!(window.has_active_dialog(cx));
            window.close_dialog(cx);
        })
        .unwrap();
}

fn submit(handle: AnyWindowHandle, cx: &mut AsyncApp, action: &str, values: &[&str]) {
    frame(handle, cx, gpui_kit::SharedString::from(action.to_owned()));
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            for (index, value) in values.iter().enumerate() {
                window.click(("specialized-input", index), cx);
                window.press("ctrl-a", cx);
                window.input(value, cx);
            }
            window.click("specialized-submit", cx);
        })
        .unwrap();
}

async fn wait_operation(
    handle: AnyWindowHandle,
    view: &Entity<SqlWorkspace>,
    cx: &mut AsyncApp,
    operation: Operation,
) -> Vec<Value> {
    let deadline = Instant::now() + Duration::from_secs(12);
    loop {
        let result = handle
            .update(cx, |_, _, cx| {
                let (op, result) = view
                    .read(cx)
                    .active_document()?
                    .specialized
                    .operation
                    .as_ref()?;
                if *op != operation {
                    return None;
                }
                let result = result
                    .as_ref()
                    .unwrap_or_else(|error| panic!("{}: {error}", operation.title()));
                Some(
                    (0..result.records.len())
                        .map(|index| data::row_object(result, index))
                        .collect(),
                )
            })
            .unwrap();
        if let Some(result) = result {
            return result;
        }
        assert!(Instant::now() < deadline, "{} timed out", operation.title());
        cx.background_executor()
            .timer(Duration::from_millis(50))
            .await;
    }
}

fn screenshot(handle: AnyWindowHandle, cx: &mut AsyncApp, output: &Path, name: &str) {
    handle
        .update(cx, |_, window, cx| {
            window.render_frame(cx);
            window
                .render_to_image()
                .unwrap()
                .save(output.join(format!("gpui-explorer-{name}.png")))
                .unwrap();
        })
        .unwrap();
}
