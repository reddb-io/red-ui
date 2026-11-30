import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

function close(child) {
  return new Promise((resolve, reject) => {
    child.once("error", reject);
    child.once("close", (code, signal) => resolve({ code, signal }));
  });
}

async function wireCertificates(run) {
  const ca = join(run, "wire-ca.pem");
  const cert = join(run, "wire-server.pem");
  const key = join(run, "wire-server.key");
  const caKey = join(run, "wire-ca.key");
  const request = join(run, "wire-server.csr");
  const extensions = join(run, "wire-server.ext");
  const config = join(run, "openssl.cnf");
  await writeFile(config, "[req]\ndistinguished_name=dn\n[dn]\n");
  await writeFile(
    extensions,
    [
      "basicConstraints=critical,CA:FALSE",
      "keyUsage=critical,digitalSignature,keyEncipherment",
      "extendedKeyUsage=serverAuth",
      "subjectAltName=IP:127.0.0.1",
    ].join("\n")
  );
  for (const args of [
    [
      "req",
      "-x509",
      "-newkey",
      "rsa:2048",
      "-nodes",
      "-days",
      "2",
      "-sha256",
      "-subj",
      "/CN=RedDB Test Root",
      "-keyout",
      caKey,
      "-out",
      ca,
    ],
    [
      "req",
      "-new",
      "-newkey",
      "rsa:2048",
      "-nodes",
      "-sha256",
      "-subj",
      "/CN=RedDB Local Fixture",
      "-keyout",
      key,
      "-out",
      request,
    ],
    [
      "x509",
      "-req",
      "-in",
      request,
      "-CA",
      ca,
      "-CAkey",
      caKey,
      "-CAcreateserial",
      "-days",
      "2",
      "-sha256",
      "-extfile",
      extensions,
      "-out",
      cert,
    ],
  ]) {
    const openssl = process.env.REDBB_PROTOTYPE_OPENSSL ?? "openssl";
    const child = spawn(openssl, args, {
      windowsHide: true,
      cwd: run,
      env: { ...process.env, OPENSSL_CONF: config },
      stdio: ["ignore", "ignore", "pipe"],
      signal: AbortSignal.timeout(15_000),
    });
    let stderr = "";
    child.stderr.setEncoding("utf8").on("data", (chunk) => {
      stderr += chunk;
    });
    assert.equal(
      (await close(child)).code,
      0,
      `certificado TLS temporário · ${stderr}`
    );
  }
  return { ca, cert, key };
}

export async function verifyAuthentication({
  red,
  desktop,
  run,
  output,
  httpPort,
  wirePort,
  httpsPort,
  expectDottedConfig = false,
}) {
  const path = join(run, "authentication.rdb");
  const username = "prototype_admin";
  const password = randomBytes(18).toString("hex");
  const secret = randomBytes(12).toString("hex");
  const bootstrap = spawn(
    red,
    [
      "bootstrap",
      "--path",
      path,
      "--vault",
      "--username",
      username,
      "--password-stdin",
      "--json",
    ],
    {
      windowsHide: true,
      cwd: run,
      stdio: ["pipe", "pipe", "ignore"],
      signal: AbortSignal.timeout(15_000),
    }
  );
  const bootstrapDone = close(bootstrap);
  let payload = "";
  bootstrap.stdout.setEncoding("utf8").on("data", (chunk) => {
    payload += chunk;
  });
  bootstrap.stdin.on("error", () => {});
  bootstrap.stdin.end(`${password}\n`);
  assert.equal((await bootstrapDone).code, 0, "bootstrap do cofre temporário");
  const { certificate } = JSON.parse(payload);
  assert.ok(certificate);
  const http = `http://127.0.0.1:${httpPort}`;
  const https = `https://127.0.0.1:${httpsPort}`;
  const { ca, cert, key } = await wireCertificates(run);
  const wire = `reds://127.0.0.1:${wirePort}`;
  const server = spawn(
    red,
    [
      "server",
      "--path",
      path,
      "--vault",
      "true",
      "--require-auth",
      "--wire-bind",
      "127.0.0.1:0",
      "--wire-tls-bind",
      `127.0.0.1:${wirePort}`,
      "--http-tls-bind",
      `127.0.0.1:${httpsPort}`,
      "--http-tls-cert",
      cert,
      "--http-tls-key",
      key,
      "--wire-tls-cert",
      cert,
      "--wire-tls-key",
      key,
      "--http",
      "--http-bind",
      `127.0.0.1:${httpPort}`,
      "--no-log-file",
    ],
    {
      cwd: run,
      env: { ...process.env, REDDB_CERTIFICATE: certificate },
      windowsHide: true,
      stdio: "ignore",
    }
  );
  const serverDone = close(server);
  serverDone.catch(() => {});
  try {
    let ready = false;
    for (
      let attempt = 0;
      attempt < 40 && server.exitCode === null;
      attempt += 1
    ) {
      try {
        const result = await fetch(`${http}/stats`, {
          signal: AbortSignal.timeout(500),
        });
        await result.arrayBuffer();
        ready =
          result.status === 200 ||
          result.status === 401 ||
          result.status === 403;
      } catch {
        await delay(150);
      }
      if (ready) break;
    }
    assert.ok(ready, "RedDB autenticado iniciou");
    const login = await fetch(`${http}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
      signal: AbortSignal.timeout(5_000),
    });
    const { token } = await login.json();
    assert.ok(
      login.ok && token,
      "sessão de preparação do workspace temporário"
    );
    for (const query of [
      "CREATE TABLE verification_reopened (id INT PRIMARY KEY, label TEXT)",
      "INSERT INTO verification_reopened (id, label) VALUES (1, 'restored workspace')",
      "SET CONFIG prototype.untouched = 'sibling'",
    ]) {
      const result = await fetch(`${http}/query`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ query }),
        signal: AbortSignal.timeout(5_000),
      });
      assert.ok(
        result.ok && (await result.json()).ok,
        "dados do workspace temporário"
      );
    }
    const readerUsername = "prototype_reader";
    const readerPassword = randomBytes(18).toString("hex");
    const created = await fetch(`${http}/auth/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        username: readerUsername,
        password: readerPassword,
        role: "read",
      }),
      signal: AbortSignal.timeout(5_000),
    });
    assert.equal(
      created.status,
      201,
      "criar usuário leitor na instância temporária"
    );
    await created.arrayBuffer();
    const tenantPassword = randomBytes(18).toString("hex");
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
    for (const [tenant, action, resource] of [
      ["fixture_alpha", "vault:read_metadata", "vault:fixture_a/probe"],
      ["fixture_beta", "config:read", "config:red.config/prototype.typed"],
    ]) {
      const member = await fetch(`${http}/auth/tenants/${tenant}/users`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          username: "prototype_auditor",
          password: tenantPassword,
          role: "read",
        }),
        signal: AbortSignal.timeout(5_000),
      });
      assert.equal(member.status, 201, `membro de ${tenant}`);
      assert.equal((await member.json()).tenant_id, tenant);
      const id = `prototype_${tenant}_audit`;
      const policy = await fetch(`${http}/admin/policies/${id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify({
          id,
          version: 1,
          tenant,
          statements: [
            { effect: "allow", actions: [action], resources: [resource] },
          ],
        }),
        signal: AbortSignal.timeout(5_000),
      });
      assert.equal(policy.status, 200, `política de ${tenant}`);
      assert.equal((await policy.json()).id, id);
    }
    const observerUsername = "prototype_vault_observer";
    const observerPassword = randomBytes(18).toString("hex");
    const observer = await fetch(`${http}/auth/users`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        username: observerUsername,
        password: observerPassword,
        role: "write",
      }),
      signal: AbortSignal.timeout(5_000),
    });
    assert.equal(
      observer.status,
      201,
      "criar usuário com acesso limitado ao cofre"
    );
    await observer.arrayBuffer();
    const vaultPolicyId = "prototype_named_vault_metadata";
    const vaultPolicy = await fetch(`${http}/admin/policies/${vaultPolicyId}`, {
      method: "PUT",
      headers,
      body: JSON.stringify({
        id: vaultPolicyId,
        version: 1,
        statements: [
          {
            effect: "allow",
            actions: ["vault:read_metadata"],
            resources: ["vault:verification_shared.*"],
          },
        ],
      }),
      signal: AbortSignal.timeout(5_000),
    });
    assert.equal(
      vaultPolicy.status,
      200,
      "política de metadados do cofre compartilhado"
    );
    await vaultPolicy.arrayBuffer();
    for (const query of [
      `ATTACH POLICY '${vaultPolicyId}' TO USER ${observerUsername}`,
      "CREATE VAULT verification_shared",
      "CREATE VAULT verification_private",
      `VAULT PUT verification_private.prototype.check = '${secret}-private'`,
    ]) {
      const result = await fetch(`${http}/query`, {
        method: "POST",
        headers,
        body: JSON.stringify({ query }),
        signal: AbortSignal.timeout(5_000),
      });
      assert.ok(
        result.ok && (await result.json()).ok,
        "preparar cofres nomeados temporários"
      );
    }
    const input = join(run, "authentication-input.json");
    await writeFile(
      input,
      JSON.stringify({
        username,
        password,
        http,
        https,
        wire,
        ca,
        secret,
        reader_username: readerUsername,
        reader_password: readerPassword,
        observer_username: observerUsername,
        observer_password: observerPassword,
        expect_dotted_config: expectDottedConfig,
      }),
      { flag: "wx" }
    );
    for (const mode of ["--verify-auth", "--verify-auth-reopen"]) {
      const native = spawn(desktop, [mode, output, input], {
        windowsHide: true,
        stdio: ["ignore", "ignore", "pipe"],
        signal: AbortSignal.timeout(90_000),
      });
      let stderr = "";
      native.stderr.setEncoding("utf8").on("data", (chunk) => {
        stderr += chunk;
      });
      const result = await close(native).catch((error) => {
        throw new Error(
          `fluxo nativo autenticado ${mode} · ${error.message} · ${stderr}`,
          { cause: error }
        );
      });
      assert.equal(
        result.code,
        0,
        `fluxo nativo autenticado ${mode} · ${stderr}`
      );
    }
    let dottedConfigStorage;
    if (expectDottedConfig) {
      const rows = async (query) => {
        const response = await fetch(`${http}/query`, {
          method: "POST",
          headers,
          body: JSON.stringify({ query }),
          signal: AbortSignal.timeout(5_000),
        });
        const envelope = await response.json();
        assert.ok(response.ok && envelope.ok, `ler persistência · ${query}`);
        return envelope.result.records.map((record) => record.values);
      };
      const history = await rows("HISTORY CONFIG red.config prototype.list");
      const typed = history.filter(
        (row) => row.value_type === "array" && !row.tombstone
      );
      assert.deepEqual(
        typed.map((row) => row.value),
        [
          ["initial", 2],
          ["updated", 4, false],
        ]
      );
      assert.ok(history.every((row) => row.key === "prototype.list"));
      const [removed] = await rows("GET CONFIG red.config prototype.list");
      assert.equal(removed?.key, "prototype.list");
      assert.equal(removed?.tombstone, true);
      assert.deepEqual(await rows("SHOW CONFIG prototype.list"), []);
      const [sibling] = await rows("GET CONFIG red.config prototype.untouched");
      assert.equal(sibling?.value, "sibling");
      assert.equal(sibling?.tombstone, false);
      dottedConfigStorage = {
        array_schema: true,
        tombstone: true,
        sibling_preserved: true,
      };
    }
    return {
      ...JSON.parse(
        await readFile(join(output, "authentication.json"), "utf8")
      ),
      dottedConfigStorage,
      localCredentials: JSON.parse(
        await readFile(join(output, "authentication-reopen.json"), "utf8")
      ),
      securityRoles: JSON.parse(
        await readFile(join(output, "security-roles.json"), "utf8")
      ),
      namedVaultAccess: JSON.parse(
        await readFile(join(output, "named-vault-access.json"), "utf8")
      ),
    };
  } finally {
    if (server.exitCode === null && server.signalCode === null) server.kill();
    await serverDone;
  }
}
