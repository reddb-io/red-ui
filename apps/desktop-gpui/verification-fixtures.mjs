import { createServer } from "node:http";

export const askAnswer = "A coleção de demonstração é database_instances.";
export const metricName = "demo.queue_depth";

export async function seedExplorers(api, query) {
  for (const sql of [
    "CREATE DOCUMENT verification_documents",
    'INSERT INTO verification_documents DOCUMENT VALUES ({"title":"Guia da verificação","meta":{"checks":3}})',
    "CREATE KV verification_kv",
    "KV PUT verification_kv.example = 'fixture value'",
    "CREATE DOCUMENT verification_document_edits",
    'INSERT INTO verification_document_edits DOCUMENT VALUES ({"title":"before","meta":{"valid":true}})',
    "CREATE KV verification_kv_edits",
    'KV PUT verification_kv_edits.\'client\'\'s.key\' = {"version":1,"items":["before"]}',
    "CREATE KV verification_kv_null_edits",
    "KV PUT verification_kv_null_edits.'nullable.key' = null TAGS [scope:verification]",
    "CREATE TABLE verification_ask_planner (id INT PRIMARY KEY, incident TEXT, owner TEXT) WITH CONTEXT INDEX ON (id, incident, owner)",
    "INSERT INTO verification_ask_planner (id, incident, owner) VALUES (1, 'DS-GPUI-423', 'Maria')",
    "SET CONFIG ai.ask.planner = true",
    "CREATE TABLE verification_edits (title TEXT, amount INTEGER)",
    "INSERT INTO verification_edits (title, amount) VALUES ('before', 7)",
  ])
    await query(api, sql);
}

export async function seedSpecializedExplorers(api, query) {
  const execute = (sql) => query(api, sql);
  const now = BigInt(Date.now()) * 1_000_000n;
  await execute("CREATE TIMESERIES verification_series");
  await execute(
    `INSERT INTO verification_series (metric, value, timestamp) VALUES ('latency', 8, ${now - 120_000_000_000n}), ('latency', 13, ${now - 60_000_000_000n}), ('throughput', 34, ${now})`
  );
  await execute("CREATE QUEUE verification_queue WORK");
  await execute("QUEUE GROUP CREATE verification_queue reviewers");
  await execute("QUEUE PUSH verification_queue 'initial job'");
  await execute("CREATE QUEUE verification_fanout FANOUT");
  await execute("QUEUE PUSH verification_fanout 'fanout announcement'");
  await execute("CREATE GRAPH verification_graph");
  await execute(
    "INSERT INTO verification_graph NODE (label, node_type, edit_status) VALUES ('gateway', 'Host', 'before'), ('service', 'Host', 'unchanged'), ('store', 'Database', 'unchanged')"
  );
  const nodes = (await execute("SELECT rid, label FROM verification_graph"))
    .result.records;
  const ids = Object.fromEntries(
    nodes.map(({ values }) => [values.label, values.rid])
  );
  if (![ids.gateway, ids.service, ids.store].every(Number.isSafeInteger))
    throw new Error("RIDs dos vértices de verificação ausentes");
  await execute(
    `INSERT INTO verification_graph EDGE (label, from, to, weight, edit_status) VALUES ('routes', ${ids.gateway}, ${ids.service}, 1, 'before'), ('reads', ${ids.service}, ${ids.store}, 2, 'unchanged')`
  );
  await execute("CREATE GRAPH verification_graph_communities");
  await execute(
    "INSERT INTO verification_graph_communities NODE (label, node_type) VALUES ('a', 'Host'), ('b', 'Host'), ('c', 'Database'), ('d', 'Database')"
  );
  const communityNodes = (
    await execute("SELECT rid, label FROM verification_graph_communities")
  ).result.records;
  const members = Object.fromEntries(
    communityNodes.map(({ values }) => [values.label, values.rid])
  );
  if (![members.a, members.b, members.c, members.d].every(Number.isSafeInteger))
    throw new Error("RIDs das comunidades ausentes");
  await execute(
    `INSERT INTO verification_graph_communities EDGE (label, from, to, weight) VALUES ('links', ${members.a}, ${members.b}, 10), ('bridge', ${members.b}, ${members.c}, 1), ('links', ${members.c}, ${members.d}, 10)`
  );
  await execute(
    "INSERT INTO verification_vectors VECTOR (dense, content) VALUES ([1.0, 0.0], 'gateway runbook'), ([0.0, 1.0], 'store manual')"
  );
  await execute("CREATE HLL verification_stats");
  await execute("HLL ADD verification_stats 'gateway'");
  await execute("HLL ADD verification_stats 'store'");
  await execute("CREATE SKETCH verification_sketch");
  await execute("CREATE FILTER verification_filter");
  await execute(
    "CREATE TABLE verification_diff (change_type TEXT, before_state TEXT, after_state TEXT, entity_id INT)"
  );
  await execute(
    `INSERT INTO verification_diff (change_type, before_state, after_state, entity_id) VALUES ('modified', '{"state":"queued","stable":1}', '{"state":"done","stable":1}', 7)`
  );
  await execute(
    "CREATE TABLE verification_history (id INT PRIMARY KEY, status TEXT)"
  );
  await execute("ALTER TABLE verification_history SET VERSIONED = true");
  await execute(
    "INSERT INTO verification_history (id, status) VALUES (1, 'draft')"
  );
  await execute(
    "CHECKPOINT 'Version draft' AUTHOR 'Verification <fixture@example.test>'"
  );
  await execute(
    "UPDATE verification_history SET status = 'published' WHERE id = 1"
  );
  await execute(
    "CHECKPOINT 'Version published' AUTHOR 'Verification <fixture@example.test>'"
  );
}

export function askProvider() {
  return createServer((request, response) => {
    if (
      request.method !== "POST" ||
      !["/v1/chat/completions", "/v1/embeddings"].includes(request.url)
    ) {
      response.writeHead(404).end();
      return;
    }
    let body = "";
    request.setEncoding("utf8").on("data", (chunk) => {
      body += chunk;
    });
    request.once("end", () => {
      if (request.url === "/v1/embeddings") {
        response.writeHead(200, { "Content-Type": "application/json" }).end(
          JSON.stringify({
            object: "list",
            model: "reddb-prototype-test",
            data: [{ object: "embedding", index: 0, embedding: [1, 0] }],
            usage: { prompt_tokens: 2, total_tokens: 2 },
          })
        );
        return;
      }
      let messages;
      try {
        messages = JSON.stringify(JSON.parse(body).messages ?? []);
      } catch {
        response.writeHead(400).end();
        return;
      }
      let content = askAnswer;
      if (
        messages.includes("DS-GPUI-423") &&
        messages.includes("RedDB ASK planner")
      ) {
        content = JSON.stringify({
          intent: "factual",
          tool: {
            name: "reddb_query",
            arguments: {
              sql: "SELECT * FROM verification_ask_planner WHERE incident = $1",
              params: ["DS-GPUI-423"],
              purpose: "look up the incident owner",
              phase: "final",
            },
          },
          rationale: "select the owner of the requested incident",
        });
      } else if (
        messages.includes("DS-GPUI-423") &&
        messages.includes("RedDB ASK answer writer")
      ) {
        content = "Maria owns incident DS-GPUI-423 [^1].";
      }
      response.writeHead(200, { "Content-Type": "application/json" }).end(
        JSON.stringify({
          model: "reddb-prototype-test",
          choices: [
            { message: { role: "assistant", content }, finish_reason: "stop" },
          ],
          usage: { prompt_tokens: 12, completion_tokens: 8 },
        })
      );
    });
  });
}

function varint(value) {
  let remaining = BigInt(value);
  const bytes = [];
  while (remaining > 127n) {
    bytes.push(Number(remaining & 127n) | 128);
    remaining >>= 7n;
  }
  return Buffer.from([...bytes, Number(remaining)]);
}

function field(number, value) {
  const bytes = Buffer.from(value);
  return Buffer.concat([varint(number * 8 + 2), varint(bytes.length), bytes]);
}

function label(key, value) {
  return field(1, Buffer.concat([field(1, key), field(2, value)]));
}

function sample(timestamp, value) {
  const encoded = Buffer.alloc(8);
  encoded.writeDoubleLE(value);
  return field(
    2,
    Buffer.concat([
      Buffer.from([9]),
      encoded,
      Buffer.from([16]),
      varint(timestamp),
    ])
  );
}

function snappyLiteral(payload) {
  const length = payload.length - 1;
  if (length < 60)
    return Buffer.concat([
      varint(payload.length),
      Buffer.from([length << 2]),
      payload,
    ]);
  if (length > 255)
    throw new Error("Fixture Prometheus excedeu o bloco literal de um byte.");
  return Buffer.concat([
    varint(payload.length),
    Buffer.from([60 << 2, length]),
    payload,
  ]);
}

export async function seedMetrics(api, query) {
  await query(
    api,
    "CREATE METRIC demo.queue_depth TYPE gauge ROLE operational"
  );
  await query(api, "CREATE METRIC demo.requests TYPE counter ROLE operational");
  await query(api, "CREATE METRIC demo.saturation TYPE ratio ROLE operational");
  await query(
    api,
    "CREATE METRIC demo.request_duration TYPE histogram ROLE operational"
  );
  await query(api, "CREATE METRICS verification_metrics");
  const now = Date.now();
  const fixtures = [
    ["demo_queue_depth", { origin: "prototype" }, [3, 8, 5]],
    ["demo_saturation", { origin: "prototype" }, [0.2, 0.5, 0.72]],
    ["demo_requests", { instance: "gateway" }, [3, 7, 14]],
    ["demo_requests", { instance: "store" }, [3, 8, 23]],
    ["demo_request_duration_bucket", { le: "1" }, [3, 4, 6]],
    ["demo_request_duration_bucket", { le: "5" }, [5, 10, 20]],
    ["demo_request_duration_bucket", { le: "+Inf" }, [6, 12, 22]],
  ];
  for (const [name, dimensions, values] of fixtures) {
    const series = Buffer.concat([
      label("__name__", name),
      ...Object.entries(dimensions).map(([key, value]) => label(key, value)),
      ...values.map((value, index) =>
        sample(now - (3 - index) * 60_000, value)
      ),
    ]);
    const result = await fetch(
      `${api}/api/v1/write?collection=verification_metrics`,
      {
        method: "POST",
        headers: {
          "Content-Encoding": "snappy",
          "Content-Type": "application/x-protobuf",
          "X-Prometheus-Remote-Write-Version": "0.1.0",
        },
        body: snappyLiteral(field(1, series)),
        signal: AbortSignal.timeout(5_000),
      }
    );
    if (!result.ok)
      throw new Error(
        `Fixture Prometheus retornou HTTP ${result.status}. ${await result.text()}`
      );
  }
}
