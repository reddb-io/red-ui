import type { CloudAuthRealm, CloudFetch, CloudDatabaseTarget } from "./cloud-databases";

export function required(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) throw new Error("Missing field");
  return value;
}

type Row = Record<string, unknown>;

export async function list(authRealm: CloudAuthRealm, fetchCloud: CloudFetch, path: string, signal: AbortSignal) {
  const response = await fetchCloud(authRealm, path, { method: "GET", cache: "no-store", redirect: "error", signal });
  if (!response.ok) throw new Error("Cloud listing failed");
  const body = await response.json();
  if (body?.ok !== true || !Array.isArray(body.data)) throw new Error("Invalid Cloud response");
  const ids = new Set<string>();
  return body.data.map((row: Row) => {
    const id = required(row.id);
    if (ids.has(id) || id === "." || id === "..") throw new Error("Invalid identifier");
    ids.add(id);
    return { row, id, name: required(row.name) };
  }) as Array<{ row: Row; id: string; name: string }>;
}

export function endpoint(authRealm: CloudAuthRealm, row: Row, organizationId: string, databaseId: string): CloudDatabaseTarget | undefined {
  const host = row.connection_host;
  const port = row.connection_port ?? 5050;
  if (row.status !== "ready" || row.public_hostname_ready === false ||
      typeof host !== "string" || typeof port !== "number" || !Number.isInteger(port) ||
      port < 1 || port > 65535 || host.length > 253) return;
  const match = /^([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+dbs\.reddb\.(io|dev)$/.exec(host);
  if (!match || (row.environment != null && row.environment !== (match[2] === "io" ? "prd" : "stg"))) return;
  return { authRealm, organizationId, databaseId, host, port, connectionString: `reds://${host}:${port}` };
}
