import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { existsSync } from "node:fs";
import {
  mkdir,
  mkdtemp,
  readFile,
  realpath,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import {
  dirname,
  extname,
  isAbsolute,
  join,
  relative,
  resolve,
  sep,
} from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { setTimeout as delay } from "node:timers/promises";

const root = dirname(fileURLToPath(import.meta.url));
const cache = join(root, ".pilot-cache");
const loopback = "127.0.0.1";
const mime = new Map([
  [".css", "text/css; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".ico", "image/x-icon"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json"],
  [".mjs", "text/javascript; charset=utf-8"],
  [".png", "image/png"],
  [".svg", "image/svg+xml"],
  [".wasm", "application/wasm"],
  [".webmanifest", "application/manifest+json"],
  [".woff2", "font/woff2"],
]);

function childExit(child) {
  return new Promise((resolveExit, rejectExit) => {
    child.once("error", rejectExit);
    child.once("exit", (code, signal) => resolveExit({ code, signal }));
  });
}

function listens(server) {
  return new Promise((ready, fail) => {
    server.once("error", fail);
    server.listen(0, loopback, () => {
      server.off("error", fail);
      ready(server.address().port);
    });
  });
}

async function serveWeb(directory, request, response) {
  try {
    const url = new URL(request.url, `http://${loopback}`);
    const path = resolve(directory, `.${decodeURIComponent(url.pathname)}`);
    const local = relative(directory, path);
    if (local === ".." || local.startsWith(`..${sep}`) || isAbsolute(local)) {
      response.writeHead(404).end();
      return;
    }

    const candidates =
      url.pathname === "/"
        ? [join(directory, "index.html")]
        : [path, `${path}.html`, join(directory, "404.html")];
    for (const candidate of candidates) {
      if (!(await stat(candidate).catch(() => null))?.isFile()) continue;
      const body = await readFile(candidate);
      response.writeHead(200, {
        "Content-Type":
          mime.get(extname(candidate)) ?? "application/octet-stream",
      });
      response.end(request.method === "HEAD" ? undefined : body);
      return;
    }
    response.writeHead(404).end();
  } catch {
    response.writeHead(400).end();
  }
}

async function usePorts() {
  const wire = createServer();
  const http = createServer();
  try {
    return { wirePort: await listens(wire), httpPort: await listens(http) };
  } finally {
    await Promise.all(
      [wire, http].map(
        (server) =>
          new Promise((resolveClose) => {
            server.close(() => resolveClose());
          })
      )
    );
  }
}

async function requestQuery(api, query) {
  const response = await fetch(`${api}/query`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(8_000),
  });
  const result = await response.json();
  if (!response.ok || !result.ok)
    throw new Error(JSON.stringify(result.error ?? result));
  return result;
}

async function waitForDatabase(api, server, errorLog) {
  const deadline = Date.now() + 20_000;
  for (;;) {
    if (server.exitCode !== null || server.signalCode !== null) {
      throw new Error(`RedDB encerrou antes de abrir a conexão. ${errorLog()}`);
    }
    try {
      await requestQuery(api, "SELECT 1 AS ready");
      break;
    } catch (error) {
      if (Date.now() >= deadline)
        throw new Error(
          `RedDB não ficou pronto em ${api}. ${error.message}. ${errorLog()}`,
          { cause: error }
        );
      await delay(150);
    }
  }
}

async function seedDatabase(api) {
  const seed = await readFile(join(root, "src", "seed.sql"), "utf8");
  for (const query of seed
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean)) {
    await requestQuery(api, query);
  }
}

async function waitForReplica(api, replica, errorLog) {
  const deadline = Date.now() + 20_000;
  do {
    if (replica.exitCode !== null || replica.signalCode !== null) {
      throw new Error(
        `Réplica RedDB encerrou antes de se registrar. ${errorLog()}`
      );
    }
    const response = await fetch(`${api}/cluster/status`, {
      signal: AbortSignal.timeout(2_000),
    });
    const status = await response.json();
    if (status.replication?.replicas?.length === 1) return;
    await delay(250);
  } while (Date.now() < deadline);
  throw new Error(
    `O primário não anunciou a réplica RedDB temporária. ${errorLog()}`
  );
}
function resolveDesktop() {
  const path = resolve(
    process.env.REDBB_PROTOTYPE_DESKTOP ??
      join(root, "target", "debug", "reddb-gpui-sql.exe")
  );
  if (!existsSync(path))
    throw new Error("Compile o desktop com scripts/build-pilot.ps1.");
  return path;
}

async function prepareProfile(run, wireUrl, api) {
  const localAppData = join(run, "desktop-profile");
  const directory = join(localAppData, "RedDB", "Red UI GPUI Pilot");
  await mkdir(directory, { recursive: true });
  await writeFile(
    join(directory, "reddb-connections.json"),
    JSON.stringify({
      last_id: 1,
      profiles: [
        {
          id: 1,
          name: "RedDB · Protótipo",
          address: wireUrl,
          http_address: api,
        },
      ],
    })
  );
  return localAppData;
}

async function main() {
  const args = process.argv.slice(2);
  const serveOnly = args[0] === "--serve-only";
  const verify = args[0] === "--verify";
  if (args.length > (serveOnly || verify ? 1 : 0))
    throw new Error("Uso: node prototype.mjs [--serve-only|--verify]");
  const desktop = serveOnly ? null : resolveDesktop();
  const webRoot = join(root, "..", "..", "packages", "ui");
  const directory = join(webRoot, "build");
  const webPackage = JSON.parse(
    await readFile(join(webRoot, "package.json"), "utf8")
  );
  if (!existsSync(join(directory, "index.html")))
    throw new Error("Compile a PWA com pnpm --filter @reddb-io/ui build.");
  const red = process.env.REDBB_PROTOTYPE_SERVER;
  const installer = process.env.REDBB_GPUI_INSTALLER;
  if (!red || (verify && !installer))
    throw new Error("Use scripts/build-pilot.ps1 para preparar os binários.");
  const serverPath = await realpath(resolve(red));
  const serverSha256 = createHash("sha256")
    .update(await readFile(serverPath))
    .digest("hex");
  await mkdir(cache, { recursive: true });
  const cachePath = await realpath(cache);

  const run = await mkdtemp(join(cachePath, "run-"));
  const web = createServer((req, res) => void serveWeb(directory, req, res));
  let server;
  let replica;
  let socketServer;
  let socketDir;
  let socketFixture;
  let clusterProfiles;
  let provider;
  let app;
  let nativeTests;
  let stop;
  const interrupted = new Promise((resolveStop) => {
    stop = () => resolveStop();
  });
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
  try {
    const { httpPort, wirePort } = await usePorts();
    const api = `http://${loopback}:${httpPort}`;
    const wireUrl = `red://${loopback}:${wirePort}`;
    let serverEnv = process.env;
    const primaryGrpc = verify ? (await usePorts()).wirePort : null;
    const primaryFlags =
      primaryGrpc === null
        ? []
        : [
            "--path",
            join(run, "primary.rdb"),
            "--role",
            "primary",
            "--grpc",
            "--grpc-bind",
            `${loopback}:${primaryGrpc}`,
          ];
    if (verify) {
      const { askProvider } = await import("./verification-fixtures.mjs");
      provider = askProvider();
      const providerPort = await listens(provider);
      serverEnv = {
        ...process.env,
        REDDB_AI_PROVIDER: "openai",
        REDDB_OPENAI_API_KEY: "reddb-local-verification",
        REDDB_OPENAI_API_BASE: `http://${loopback}:${providerPort}/v1`,
        REDDB_AI_ALLOW_PRIVATE_PROVIDERS: "1",
      };
    }
    server = spawn(
      serverPath,
      [
        "server",
        "--wire-bind",
        `${loopback}:${wirePort}`,
        "--http",
        "--http-bind",
        `${loopback}:${httpPort}`,
        "--no-auth",
        "--no-log-file",
        ...primaryFlags,
      ],
      {
        cwd: run,
        env: serverEnv,
        windowsHide: true,
        stdio: ["ignore", "ignore", "pipe"],
      }
    );
    let stderr = "";
    server.stderr.setEncoding("utf8").on("data", (chunk) => {
      stderr = (stderr + chunk).slice(-4000);
    });
    const stopped = childExit(server).then(({ code, signal }) => {
      throw new Error(`RedDB encerrou (${code ?? signal}). ${stderr}`);
    });
    await Promise.race([waitForDatabase(api, server, () => stderr), stopped]);
    if (verify) {
      const { wirePort: replicaWire, httpPort: replicaHttp } = await usePorts();
      const { wirePort: replicaGrpc } = await usePorts();
      replica = spawn(
        serverPath,
        [
          "server",
          "--path",
          join(run, "replica.rdb"),
          "--role",
          "replica",
          "--primary-addr",
          `${loopback}:${primaryGrpc}`,
          "--wire-bind",
          `${loopback}:${replicaWire}`,
          "--grpc",
          "--grpc-bind",
          `${loopback}:${replicaGrpc}`,
          "--http",
          "--http-bind",
          `${loopback}:${replicaHttp}`,
          "--no-auth",
          "--no-log-file",
        ],
        {
          cwd: run,
          windowsHide: true,
          stdio: ["ignore", "ignore", "pipe"],
        }
      );
      let replicaStatus = "";
      replica.stderr.setEncoding("utf8").on("data", (chunk) => {
        replicaStatus = (replicaStatus + chunk).slice(-4000);
      });
      await Promise.race([
        waitForReplica(api, replica, () => replicaStatus),
        stopped,
      ]);
      const replicaApi = `http://${loopback}:${replicaHttp}`;
      await waitForDatabase(replicaApi, replica, () => replicaStatus);
      const offline = await usePorts();
      clusterProfiles = [
        {
          name: "Réplica de teste",
          wire: `red://${loopback}:${replicaWire}`,
          http: replicaApi,
        },
        {
          name: "Perfil indisponível",
          wire: `red://${loopback}:${offline.wirePort}`,
          http: `http://${loopback}:${offline.httpPort}`,
        },
      ];
    }
    await Promise.race([seedDatabase(api), stopped]);
    if (verify) {
      const cargoTestConfig = join(run, "native-test.toml");
      await writeFile(
        cargoTestConfig,
        `[env]\nREDBB_GPUI_TEST_ADDRESS = { value = "${wireUrl}", force = true }\n`
      );
      nativeTests = spawn(
        "cargo",
        [
          "test",
          "--locked",
          "--jobs",
          "2",
          "--target-dir",
          join(root, "target"),
          "--features",
          "visual-check,local-socket",
          "--config",
          cargoTestConfig,
        ],
        {
          cwd: root,
          stdio: "inherit",
          windowsHide: true,
        }
      );
      const testResult = await Promise.race([childExit(nativeTests), stopped]);
      if (testResult.code !== 0)
        throw new Error(
          `A suíte Rust encerrou (${testResult.code ?? testResult.signal}).`
        );
      const { seedExplorers, seedMetrics, seedSpecializedExplorers } =
        await import("./verification-fixtures.mjs");
      await seedMetrics(api, requestQuery);
      await seedExplorers(api, requestQuery);
      await seedSpecializedExplorers(api, requestQuery);
      {
        socketDir = await mkdtemp(join(await realpath(tmpdir()), "rw-"));
        const socketPath = join(socketDir, "red.sock");
        const { httpPort: socketHttp } = await usePorts();
        const socketApi = `http://${loopback}:${socketHttp}`;
        socketServer = spawn(
          serverPath,
          [
            "server",
            "--path",
            join(run, "unix.rdb"),
            "--wire-bind",
            `unix://${socketPath}`,
            "--http",
            "--http-bind",
            `${loopback}:${socketHttp}`,
            "--no-auth",
            "--no-log-file",
          ],
          {
            cwd: run,
            windowsHide: true,
            stdio: ["ignore", "ignore", "pipe"],
          }
        );
        let socketLog = "";
        socketServer.stderr.setEncoding("utf8").on("data", (chunk) => {
          socketLog = (socketLog + chunk).slice(-4000);
        });
        socketServer.once("error", (error) => {
          socketLog = error.message;
        });
        await waitForDatabase(socketApi, socketServer, () => socketLog);
        await seedDatabase(socketApi);
        socketFixture = pathToFileURL(socketPath).href.replace(
          /^file:/,
          "red+unix:"
        );
      }
    }

    const webPort = await listens(web);
    const webUrl = new URL(`http://${loopback}:${webPort}/collections`);
    webUrl.searchParams.set("cs", api);
    console.log(`Web  ${webUrl.href}`);
    console.log(`HTTP ${api}`);
    console.log(`GPUI ${wireUrl}`);

    if (verify) {
      const { verifyPrototype } = await import("./verify.mjs");
      await Promise.race([
        verifyPrototype({
          root,
          run,
          desktop,
          webUrl,
          api,
          wireUrl,
          red: serverPath,
          usePorts,
          clusterProfiles,
          serverSha256,
          socketFixture,
          installer,
          webVersion: webPackage.version,
        }),
        stopped,
      ]);
    } else if (desktop) {
      const localAppData = await prepareProfile(run, wireUrl, api);
      console.log(`Desktop ${desktop}`);
      app = spawn(desktop, [], {
        env: { ...process.env, LOCALAPPDATA: localAppData },
        stdio: "ignore",
      });
      const appExit = childExit(app);
      const browser = spawn("explorer.exe", [webUrl.href], {
        windowsHide: true,
        stdio: "ignore",
      });
      browser.on("error", (error) =>
        console.error(`Abra o endereço Web acima. ${error.message}`)
      );
      console.log(
        "Feche o desktop ou pressione Ctrl+C para encerrar a sessão."
      );
      const result = await Promise.race([appExit, stopped, interrupted]);
      if (result && result.code !== 0)
        throw new Error(`Desktop encerrou (${result.code ?? result.signal}).`);
    } else {
      console.log("Pressione Ctrl+C para encerrar a sessão.");
      await Promise.race([stopped, interrupted]);
    }
  } finally {
    process.off("SIGINT", stop);
    process.off("SIGTERM", stop);
    web.closeAllConnections();
    web.close();
    provider?.closeAllConnections();
    provider?.close();
    for (const child of [app, nativeTests, socketServer, replica, server]) {
      if (child?.pid && child.exitCode === null && child.signalCode === null) {
        const exit = childExit(child);
        child.kill();
        await exit;
      }
    }
    if (socketDir) {
      await rm(socketDir, {
        recursive: true,
        force: true,
        maxRetries: 3,
        retryDelay: 150,
      });
    }
    const runPath = await realpath(run);
    if (
      dirname(runPath) === cachePath &&
      runPath.startsWith(join(cachePath, "run-"))
    ) {
      await rm(runPath, {
        recursive: true,
        force: true,
        maxRetries: 3,
        retryDelay: 150,
      });
    }
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
