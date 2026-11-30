import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import {
  copyFile,
  cp,
  mkdtemp,
  readFile,
  readdir,
  writeFile,
} from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { askAnswer, metricName } from "./verification-fixtures.mjs";
import { verifyAuthentication } from "./auth-verification.mjs";
import { verifyInstallation } from "./install-verification.mjs";

const require = createRequire(import.meta.url);
const expectedColumns = ["name", "region", "model", "status", "connections"];
const expectedRows = [
  ["orders-primary", "sa-east-1", "table", "online", 42],
  ["events-archive", "us-east-1", "document", "online", 31],
  ["billing-replica", "sa-east-1", "table", "online", 24],
  ["session-store", "us-east-1", "kv", "online", 18],
  ["metrics-ingest", "eu-west-1", "timeseries", "online", 12],
  ["catalog-preview", "eu-west-1", "vector", "paused", 8],
  ["sandbox", "sa-east-1", "document", "paused", 3],
];

function byName(rows) {
  return rows.toSorted(([left], [right]) => left.localeCompare(right));
}

function projectRows(columns, rows) {
  const indices = expectedColumns.map((column) => columns.indexOf(column));
  assert.ok(
    indices.every((index) => index >= 0),
    `colunas ausentes em ${columns.join(", ")}`
  );
  return rows.map((row) =>
    indices.map((index, field) =>
      field === 4 ? Number(row[index]) : row[index]
    )
  );
}

async function verifyVectorRace(api) {
  const query = async (sql) => {
    const response = await fetch(`${api}/query`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ query: sql }),
      signal: AbortSignal.timeout(8_000),
    });
    const body = await response.json();
    assert.ok(response.ok && body.ok, JSON.stringify(body.error));
    return body.result.records.map((record) => record.values);
  };
  await query("CREATE VECTOR verification_vector_race DIM 2");
  await query(
    "INSERT INTO verification_vector_race VECTOR (dense, content) VALUES ([1.0, 0.0], 'original')"
  );
  const [{ rid }] = await query("SELECT * FROM verification_vector_race");
  const path = `${api}/collections/verification_vector_race/entities/${rid}`;
  const edit = async (value, expected = "original") => {
    const response = await fetch(path, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        operations: [
          { op: "test", path: "/fields/content", value: expected },
          { op: "replace", path: "/fields/content", value },
        ],
      }),
      signal: AbortSignal.timeout(8_000),
    });
    return { status: response.status, payload: await response.json(), value };
  };
  const edits = await Promise.all([
    edit("first client"),
    edit("second client"),
  ]);
  assert.deepEqual(edits.map((edit) => edit.status).sort(), [200, 409]);
  const winner = edits.find((edit) => edit.status === 200);
  assert.equal(
    edits.find((edit) => edit.status === 409).payload.code,
    "PATCH_TEST_FAILED"
  );
  const [row] = await query("SELECT * FROM verification_vector_race");
  assert.equal(row.rid, rid);
  assert.equal(row.content, winner.value);
  const [duringDrop] = await Promise.all([
    edit("concurrent drop", winner.value),
    query("DROP VECTOR verification_vector_race"),
  ]);
  assert.ok(
    [200, 404].includes(duringDrop.status),
    JSON.stringify(duringDrop.payload)
  );
  return {
    one_writer_committed: true,
    stale_writer_rejected: true,
    rid_unchanged: true,
    concurrent_drop_completed: true,
  };
}

async function captureDesktop(
  desktop,
  wireUrl,
  api,
  output,
  clusterFixture,
  socketFixture
) {
  const args = [
    "--verify-ui",
    output,
    wireUrl,
    api,
    clusterFixture,
    socketFixture,
  ];
  const child = spawn(desktop, args, {
    signal: AbortSignal.timeout(600_000),
    cwd: dirname(desktop),
    windowsHide: true,
    stdio: ["ignore", "ignore", "pipe"],
  });
  let stderr = "";
  child.stderr.setEncoding("utf8").on("data", (chunk) => {
    stderr += chunk;
  });
  await new Promise((resolve, reject) => {
    child.once("error", (error) => {
      reject(
        new Error(`A captura GPUI falhou. ${error.message}\n${stderr.trim()}`, {
          cause: error,
        })
      );
    });
    child.once("close", async (code, signal) => {
      if (code === 0) resolve();
      else {
        const generated = await readdir(output).catch(() => []);
        reject(
          new Error(
            `A captura GPUI encerrou (${code ?? signal}).\n${stderr.trim()}\nArquivos produzidos: ${generated.join(", ")}`
          )
        );
      }
    });
  });
  return JSON.parse(await readFile(join(output, "native-query.json"), "utf8"));
}

async function captureWeb(webUrl, api, sql, output) {
  const { chromium } = require(
    process.env.REDBB_PROTOTYPE_PLAYWRIGHT ?? "playwright"
  );
  const edge = join(
    process.env["ProgramFiles(x86)"] ?? "C:/Program Files (x86)",
    "Microsoft/Edge/Application/msedge.exe"
  );
  const browser = await chromium.launch({
    executablePath:
      process.env.REDBB_PROTOTYPE_BROWSER ??
      (existsSync(edge) ? edge : undefined),
    headless: true,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      colorScheme: "light",
    });
    page.setDefaultTimeout(12_000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(new URL("/", webUrl).href);
    await page
      .getByRole("heading", { name: "Connect to your database" })
      .waitFor();
    const preferences = page.getByRole("button", {
      name: "Application settings",
      exact: true,
    });
    await preferences.waitFor();
    assert.equal(
      await page
        .getByRole("button", { name: /Switch to (dark|light) theme/ })
        .count(),
      0
    );
    await page.screenshot({
      path: join(output, "web-connection-entry.png"),
      animations: "disabled",
    });
    await page.goto(webUrl.href);
    await page.getByRole("button", { name: "New query" }).click();
    await page.getByRole("textbox", { name: "SQL query" }).fill(sql);
    const response = page.waitForResponse(
      (result) =>
        result.request().method() === "POST" &&
        result.url() === `${api}/query/stream`
    );
    await page.getByRole("button", { name: "Run query" }).click();
    const result = await response;
    assert.equal(result.status(), 200);
    assert.equal(result.request().postDataJSON().query, sql);

    const rendered = await renderedRows(page);
    assert.deepEqual(rendered, expectedRows, "valores e ordem na UI web");
    assert.deepEqual(errors, []);
    await page.screenshot({
      path: join(output, "web-light.png"),
      animations: "disabled",
    });
    await preferences.click();
    const dialog = page.getByRole("dialog", {
      name: "Application settings",
      exact: true,
    });
    await dialog
      .getByRole("combobox", { name: "Color scheme" })
      .selectOption("dark");
    await page.waitForFunction(
      () => localStorage.getItem("red-ui-app-color-scheme") === "dark"
    );
    await page.screenshot({
      path: join(output, "web-application-settings.png"),
      animations: "disabled",
    });
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    assert.equal(
      await page.locator("html").getAttribute("data-color-scheme"),
      "dark"
    );
    await page.screenshot({
      path: join(output, "web-dark.png"),
      animations: "disabled",
    });
    await page.getByText("database_instances", { exact: true }).first().click();
    await page.waitForURL("**/c/database_instances/p/table");
    const collection = await renderedRows(page);
    assert.deepEqual(
      byName(collection),
      byName(expectedRows),
      "prévia da coleção no navegador"
    );
    await page.screenshot({
      path: join(output, "web-collection.png"),
      animations: "disabled",
    });
    const clusterResponse = page.waitForResponse(
      (result) => result.url() === `${api}/cluster/status`
    );
    await page.getByRole("link", { name: "Cluster", exact: true }).click();
    const cluster = await (await clusterResponse).json();
    assert.equal(cluster.phase, "ready");
    await page
      .getByText(cluster.replication.role, { exact: true })
      .filter({ visible: true })
      .first()
      .waitFor();
    await page.screenshot({
      path: join(output, "web-cluster.png"),
      animations: "disabled",
    });
    const whoamiResponse = page.waitForResponse(
      (result) => result.url() === `${api}/auth/whoami`
    );
    await page.getByRole("link", { name: "Security", exact: true }).click();
    const identity = await (await whoamiResponse).json();
    await page
      .getByText(identity.username, { exact: true })
      .filter({ visible: true })
      .first()
      .waitFor();
    await page.screenshot({
      path: join(output, "web-security.png"),
      animations: "disabled",
    });

    await page.getByRole("link", { name: "Analytics", exact: true }).click();
    const rangeRequest = page.waitForResponse((result) =>
      result.url().startsWith(`${api}/api/v1/query_range?`)
    );
    await page
      .getByRole("button", {
        name: new RegExp(`^${metricName.replaceAll(".", "\\.")}`),
      })
      .click();
    const metricsResponse = await rangeRequest;
    const range = await metricsResponse.json();
    if (metricsResponse.status() === 422) {
      assert.match(range.error, /invalid metric name/i);
    } else {
      assert.equal(range.status, "success");
      assert.ok(
        range.data.result[0]?.values?.length > 0,
        "métrica com amostras reais na PWA"
      );
    }
    await page.screenshot({
      path: join(output, "web-analytics.png"),
      animations: "disabled",
    });

    await page.getByRole("link", { name: "Ask", exact: true }).first().click();
    await page
      .getByRole("textbox", { name: "Ask about this database" })
      .fill("Quais coleções existem neste banco?");
    await page.getByRole("button", { name: "Ask", exact: true }).click();
    await page.getByText(askAnswer, { exact: true }).waitFor();
    await page
      .getByRole("textbox", { name: "Ask about this database" })
      .fill("Pode resumir a resposta anterior?");
    await page.getByRole("button", { name: "Ask", exact: true }).click();
    await page.getByText(askAnswer, { exact: true }).nth(1).waitFor();
    await page.screenshot({
      path: join(output, "web-ask.png"),
      animations: "disabled",
    });
    await page.getByRole("link", { name: "Settings", exact: true }).click();
    await page
      .getByText("prototype.check", { exact: true })
      .filter({ visible: true })
      .first()
      .waitFor();
    await page.screenshot({
      path: join(output, "web-settings.png"),
      animations: "disabled",
    });
    return { rendered, collection, cluster, identity, range };
  } finally {
    await browser.close();
  }
}

async function renderedRows(page) {
  await page
    .getByText("7 of 7 rows", { exact: true })
    .filter({ visible: true })
    .waitFor();
  const [header, ...body] = await page
    .getByRole("row")
    .filter({ visible: true })
    .all();
  assert.equal(
    body.length,
    expectedRows.length,
    "linhas renderizadas na grade web"
  );
  const [, ...columns] = (await header.innerText())
    .split("\t")
    .map((label) => label.split("·")[0].trim());
  const rows = await Promise.all(
    body.map(async (row) => {
      const [, ...cells] = (await row.innerText()).trim().split(/\s+/);
      return cells;
    })
  );
  return projectRows(columns, rows);
}

export async function verifyPrototype({
  root,
  run,
  desktop,
  webUrl,
  api,
  wireUrl,
  red,
  usePorts,
  clusterProfiles,
  serverSha256,
  socketFixture,
  installer,
  webVersion,
}) {
  const expectServerFixes = true;
  const designSystem = JSON.parse(
    await readFile(join(root, "design-system.manifest.json"), "utf8")
  );
  const vendor = join(root, designSystem.dest);
  const receipt = JSON.parse(
    await readFile(join(vendor, "design-system.receipt.json"), "utf8")
  );
  assert.equal(receipt.version, designSystem.version);
  assert.equal(receipt.framework, "gpui");
  assert.equal(receipt.framework, designSystem.framework);
  for (const [file, hash] of Object.entries(receipt.files)) {
    assert.equal(
      createHash("sha256")
        .update(await readFile(join(vendor, file)))
        .digest("hex"),
      hash,
      file
    );
  }
  const output = join(run, "verified");
  const portable = join(
    await mkdtemp(join(run, "desktop-")),
    "reddb-gpui-sql.exe"
  );
  await copyFile(desktop, portable);
  const sha256 = createHash("sha256")
    .update(await readFile(desktop))
    .digest("hex");
  assert.equal(
    createHash("sha256")
      .update(await readFile(portable))
      .digest("hex"),
    sha256
  );
  const installation = await verifyInstallation({
    installer,
    run,
    desktop: portable,
    api,
    wireUrl,
  });
  console.log(
    "Instalador GPUI validado: instalação, atualização, protocolo do Windows e remoção."
  );
  const clusterFixture = join(run, "cluster-profiles.json");
  await writeFile(clusterFixture, JSON.stringify(clusterProfiles));
  const native = await captureDesktop(
    portable,
    wireUrl,
    api,
    output,
    clusterFixture,
    socketFixture
  );
  assert.equal(
    native.design_system_revision,
    receipt.revision,
    "revisão instalada pelo executável GPUI"
  );
  const sql = (await readFile(join(root, "src/reference.sql"), "utf8"))
    .trim()
    .replaceAll("\r\n", "\n");
  assert.equal(native.query.replaceAll("\r\n", "\n"), sql);
  assert.deepEqual(native.columns, expectedColumns);
  assert.deepEqual(native.rows, expectedRows, "valores e ordem no GPUI");
  assert.equal(native.streamed, true);
  assert.equal(native.cancelled, true);
  const web = await captureWeb(webUrl, api, sql, output);
  assert.deepEqual(web.rendered, native.rows);
  const preview = native.collection_preview;
  assert.deepEqual(native.explorers, { document: true, kv: true, json: true });
  assert.deepEqual(Object.keys(native.specialized_explorers).sort(), [
    "diff",
    "graph",
    "queue",
    "series",
    "stats",
    "vector",
  ]);
  assert.equal(native.specialized_explorers.graph.path_hops, 2);
  assert.equal(native.specialized_explorers.queue.backlog, 2);
  assert.equal(native.specialized_explorers.queue.delivered, 2);
  assert.equal(native.specialized_explorers.queue.acked, true);
  assert.equal(native.specialized_explorers.queue.nacked, true);
  assert.equal(native.specialized_explorers.queue.fanout, true);
  const graph = native.specialized_explorers.graph;
  for (const control of [
    "match_query",
    "svg_rendered",
    "pointer_pan",
    "scroll_zoom",
    "node_and_edge_selection",
    "text_filter",
    "node_limit",
    "grouped_and_bundled",
    "collapse_and_expand_community",
    "two_communities",
    "keyboard_selection",
  ]) {
    assert.equal(graph[control], true, control);
  }
  const series = native.specialized_explorers.series;
  for (const control of ["bucket_clicked", "bucket_picker", "brushed_range"]) {
    assert.equal(series[control], true, control);
  }
  assert.equal(native.specialized_explorers.vector.top_score, 1);
  assert.equal(
    native.specialized_explorers.vector.text_top_result,
    "gateway runbook"
  );
  assert.deepEqual(native.catalog.commit_diff, {
    collection: "verification_history",
    field: "status",
  });
  assert.equal(native.catalog.system_collections, true);
  assert.equal(native.catalog.metadata, true);
  assert.equal(native.catalog.versioning_enabled, true);
  assert.deepEqual(native.catalog.versioning_models, [
    "table",
    "document",
    "kv",
    "graph",
    "vector",
    "timeseries",
  ]);
  assert.deepEqual(native.connection_link, {
    connection: true,
    collection: "verification_documents",
    renderer: "json",
    svg_route: true,
    http_alias: true,
    base64_fragment: true,
    capabilities: true,
    tcp_alias: true,
    wire_alias: true,
    local_transport_explained: true,
  });
  assert.ok(
    native.unix_socket,
    "O executável não registrou a validação do socket Unix."
  );
  assert.equal(native.unix_socket.transport, "RedWire AF_UNIX");
  assert.equal(native.unix_socket.streamed, false);
  assert.equal(native.unix_socket.query.replaceAll("\r\n", "\n"), sql);
  assert.deepEqual(native.unix_socket.columns, expectedColumns);
  assert.deepEqual(native.unix_socket.rows, expectedRows);
  assert.deepEqual(native.cdc, {
    received: true,
    filtered: true,
    collection: "verification_kv",
  });
  assert.deepEqual(native.edits, {
    staged: true,
    reviewed: true,
    applied: true,
  });
  for (const name of ["document", "kv"]) {
    assert.deepEqual(native.model_edits[name], {
      staged_in_grid: true,
      confirmed: true,
      conflict_preserved: true,
    });
  }
  for (const kind of ["node", "edge"]) {
    assert.deepEqual(native.model_edits.graph[kind], {
      confirmed: true,
      conflict_preserved: true,
      rid_unchanged: true,
    });
  }
  assert.deepEqual(native.model_edits.conditional_guards, {
    kv_null_confirmed: expectServerFixes,
    kv_null_conflict_preserved: expectServerFixes,
    kv_null_legacy_preserved: !expectServerFixes,
  });
  for (const field of ["content", "dense", "sparse"]) {
    assert.deepEqual(native.model_edits.vector[field], {
      confirmed: expectServerFixes,
      conflict_preserved: expectServerFixes,
      legacy_preserved: !expectServerFixes,
    });
  }
  assert.deepEqual(native.edit_conflict, {
    committed: 1,
    conflict_preserved: true,
    discarded: true,
  });
  assert.equal(preview.collection, "database_instances");
  assert.deepEqual(
    byName(web.collection),
    byName(projectRows(preview.columns, preview.rows))
  );
  assert.deepEqual(
    [
      native.cluster.version,
      native.cluster.phase,
      native.cluster.replication.role,
      native.cluster.replication.replica_count,
    ],
    [
      web.cluster.version,
      web.cluster.phase,
      web.cluster.replication.role,
      web.cluster.replication.replica_count,
    ]
  );
  assert.equal(native.cluster.live_updates, true);
  assert.deepEqual(native.cluster.topology, {
    profiles: 3,
    reachable: 2,
    edges: 1,
    selectedReplicaProfile: true,
    offlineProfile: true,
    profileSearchAndKeyboard: true,
    pan: true,
    wheelZoom: true,
    zoomButtons: true,
    reset: true,
    activeConnectionUnchanged: true,
  });
  assert.equal(native.cluster.replication.role, "primary");
  assert.equal(native.cluster.replication.replica_count, 1);
  assert.equal(
    native.cluster.selected_replica,
    native.cluster.replication.replicas[0].id
  );
  assert.deepEqual(native.security.identity?.username, web.identity.username);
  assert.deepEqual(native.security.identity?.role, web.identity.role);
  assert.equal(native.security.policy_read, true);
  assert.ok(native.security.capabilities > 0);
  assert.equal(native.analytics.selected, metricName);
  assert.ok(native.analytics.samples > 0, "a série nativa possui amostras");
  const charts = native.analytics_interactions;
  for (const control of [
    "gauge_area",
    "ratio_kpi",
    "ratio_history",
    "hover",
    "sample_selection",
  ]) {
    assert.equal(charts[control], true, control);
  }
  assert.deepEqual(charts.counter.labels.toSorted(), [
    "demo_requests · instance=gateway",
    "demo_requests · instance=store",
  ]);
  assert.deepEqual(charts.histogram.labels, ["p50", "p95", "p99"]);
  for (const group of [charts.counter, charts.histogram]) {
    assert.equal(group.brushed_range, true);
    assert.equal(group.legend_toggled, true);
    assert.equal(group.window_seconds, 900);
  }
  assert.equal(native.ask.answer, askAnswer);
  assert.equal(native.ask.turns, 2);
  assert.ok(native.ask_sources.count > 0);
  assert.equal(native.ask_sources.vector_source, true);
  assert.equal(native.ask_sources.opened_source, true);
  const grounded = native.ask_sources.canonical;
  assert.equal(
    grounded.sql,
    "SELECT * FROM verification_ask_planner WHERE incident = $1"
  );
  assert.equal(grounded.citation, 1);
  assert.equal(grounded.opened_source, true);
  assert.match(grounded.urn, /^urn:reddb:ask-row:/);
  assert.equal(grounded.source_collection, "verification_ask_planner");
  assert.equal(native.settings.check_value, true);
  assert.equal(native.settings.changed, true);
  assert.deepEqual(native.requests, {
    http: true,
    redwire: true,
    clear: true,
    details: true,
    sanitized: true,
  });
  const { httpPort: httpsPort } = await usePorts();
  const authentication = await verifyAuthentication({
    red,
    desktop: portable,
    run,
    output,
    httpsPort,
    expectDottedConfig: expectServerFixes,
    ...(await usePorts()),
  });
  assert.equal(authentication.login, true);
  assert.deepEqual(authentication.wire_tls, {
    untrusted_rejected: true,
    private_ca_connected: true,
    alias_reused_profile: true,
  });
  assert.deepEqual(authentication.https_link, {
    untrusted_rejected: true,
    private_ca_connected: true,
    alias_reused_profile: true,
  });
  assert.equal(authentication.vault_delete_confirmed, true);
  assert.equal(authentication.named_vault_crud, true);
  assert.deepEqual(authentication.namedVaultAccess, {
    shared_metadata: true,
    shared_reveal_denied: true,
    shared_write_denied: true,
    private_metadata_denied: true,
  });
  assert.deepEqual(authentication.typed_config, [
    "initial text",
    42,
    1.5,
    false,
  ]);
  assert.deepEqual(authentication.typed_config_list, {
    values: [
      ["initial", 2],
      ["updated", 4, false],
    ],
    removed: true,
  });
  assert.deepEqual(
    authentication.dotted_config,
    expectServerFixes
      ? {
          values: [
            ["initial", 2],
            ["updated", 4, false],
          ],
          removed: true,
        }
      : { list_preserved: true, deletion_preserved: true }
  );
  if (expectServerFixes) {
    assert.deepEqual(authentication.dottedConfigStorage, {
      array_schema: true,
      tombstone: true,
      sibling_preserved: true,
    });
  }
  assert.equal(authentication.securityRoles.administrator.policy_read, true);
  assert.equal(authentication.securityRoles.administrator.users, 5);
  assert.equal(authentication.securityRoles.administrator.tenants, 3);
  assert.equal(authentication.securityRoles.administrator.policies, 4);
  assert.deepEqual(
    authentication.securityRoles.administrator.scoped_decisions
      .map(({ tenant }) => tenant)
      .sort(),
    ["fixture_alpha", "fixture_beta"]
  );
  assert.equal(authentication.securityRoles.reader.identity.role, "read");
  assert.equal(authentication.securityRoles.reader.policy_read, false);
  assert.equal(authentication.securityRoles.reader_catalog_denied, true);
  assert.deepEqual(authentication.localCredentials, {
    encrypted_at_rest: true,
    reopened_process: true,
    reconnected: true,
    authenticated: true,
    collection_restored: true,
    renderer_restored: true,
    history_restored: true,
    last_page_restored: true,
  });

  const vectorRace = expectServerFixes ? await verifyVectorRace(api) : null;
  await writeFile(
    join(output, "comparison.json"),
    `${JSON.stringify(
      {
        designSystem: receipt.version,
        revision: receipt.revision,
        desktopSha256: sha256,
        redDb: native.cluster.version,
        redDbSha256: serverSha256,
        web: webVersion,
        query: sql,
        columns: native.columns,
        rows: web.rendered,
        streaming: {
          transport: "HTTP NDJSON",
          cancelledInGPUI: native.cancelled,
          reran: true,
        },
        collectionPreview: { name: preview.collection, rows: web.collection },
        explorers: native.explorers,
        specializedExplorers: native.specialized_explorers,
        catalog: native.catalog,
        connectionLink: native.connection_link,
        unixSocket: native.unix_socket,
        cdc: native.cdc,
        edits: native.edits,
        editConflict: native.edit_conflict,
        modelEdits: native.model_edits,
        vectorRace,
        cluster: {
          version: native.cluster.version,
          phase: native.cluster.phase,
          role: native.cluster.replication.role,
          liveUpdates: native.cluster.live_updates,
          replicaCount: native.cluster.replication.replica_count,
          selectedReplica: native.cluster.selected_replica,
          topology: native.cluster.topology,
        },
        distribution: {
          portableWindows: true,
          binaryMatchedBySha256: true,
          ...installation,
        },
        security: native.security,
        analytics: {
          ...native.analytics,
          charts,
          webError: web.range.error ?? null,
        },
        ask: {
          ...native.ask,
          groundedSources: native.ask_sources,
          provider: "fixture HTTP local",
        },
        settings: native.settings,
        authentication,
        requests: native.requests,
      },
      null,
      2
    )}\n`
  );
  const evidence = join(
    root,
    "evidence",
    expectServerFixes ? "local-server" : "official"
  );
  await cp(output, evidence, { recursive: true });
  console.log(
    `Fluxos GPUI validados: consulta, exploradores, catálogo, histórico, CDC, edição, cluster e administração. Evidências em ${evidence}`
  );
}
