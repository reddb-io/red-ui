import { list, endpoint, required } from "./cloud-inventory";

/** Isolated identity namespaces. The application fixes the realm before login. */
export type CloudAuthRealm = "clients" | "reddb.io";

/** OIDC issuer for the selected Cloud deployment and realm. */
export function cloudAuthIssuer(authRealm: CloudAuthRealm, environment: "prd" | "stg" = "prd"): string {
  if (environment !== "prd" && environment !== "stg") throw new Error("Invalid Cloud environment");
  const origin = environment === "prd" ? "https://auth.reddb.io" : "https://auth.reddb.dev";
  if (authRealm === "clients") return origin;
  if (authRealm === "reddb.io") return origin + "/realms/reddb.io";
  throw new Error("Invalid Cloud authentication realm");
}

/** The host supplies its authenticated Cloud client, or a same-origin session bridge. */
export type CloudFetch = (authRealm: CloudAuthRealm, path: string, init: RequestInit) => Promise<Response>;

/** Persistable routing information. Authentication is a separate host concern. */
export interface CloudDatabaseTarget {
  authRealm: CloudAuthRealm;
  organizationId: string;
  databaseId: string;
  host: string;
  port: number;
  connectionString: string;
}

interface Organization { id: string; name: string }
interface Database extends Organization {
  organizationId: string;
  region: string;
  detail: string;
  disabled: boolean;
}

export interface CloudDatabaseSnapshot {
  authRealm: CloudAuthRealm;
  organizations: readonly Organization[];
  databases: readonly Database[];
  organizationId: string;
  databaseId: string;
  loading: boolean;
  error?: string;
  target?: CloudDatabaseTarget;
}

function empty(authRealm: CloudAuthRealm): CloudDatabaseSnapshot {
  return { authRealm, organizations: [], databases: [], organizationId: "", databaseId: "", loading: false };
}

/**
 * One directory per realm and signed-in account. Dispose on identity change or
 * logout. Subscribers always receive a fresh, credential-free snapshot.
 */
export function createCloudDatabaseDirectory(authRealm: CloudAuthRealm, fetchCloud: CloudFetch) {
  cloudAuthIssuer(authRealm); // Reject unsupported realms before invoking the transport.
  let state = empty(authRealm);
  let active: AbortController | undefined;
  let targets = new Map<string, CloudDatabaseTarget>();
  const listeners = new Set<() => void>();

  function publish(next: CloudDatabaseSnapshot) {
    state = next;
    listeners.forEach(listener => listener());
  }

  function reset() {
    active?.abort();
    targets.clear();
    active = new AbortController();
    return active.signal;
  }

  async function selectOrganization(organizationId: string) {
    const organizations = state.organizations;
    if (!organizations.some(org => org.id === organizationId)) return;
    const signal = reset();
    const base = { ...empty(authRealm), organizations, organizationId };
    publish({ ...base, loading: true });
    try {
      const rows = await list(authRealm, fetchCloud, `/api/v1/orgs/${encodeURIComponent(organizationId)}/databases`, signal);
      if (signal.aborted) return;
      const available = new Map<string, CloudDatabaseTarget>();
      const databases = rows.map(({ id, name, row }) => {
        if (row.org_id !== organizationId) throw new Error("Organization mismatch");
        const target = endpoint(authRealm, row, organizationId, id);
        if (target) available.set(id, target);
        const detail = target ? "Ready" : row.status === "paused" ? "Paused" :
          row.status === "provisioning" ? "Provisioning" : "Unavailable";
        return { organizationId, id, name, region: required(row.region), detail, disabled: !target };
      });
      targets = available;
      publish({ ...base, databases });
    } catch {
      if (!signal.aborted) publish({ ...base, error: "Could not load databases." });
    }
  }

  async function load() {
    const signal = reset();
    publish({ ...empty(authRealm), loading: true });
    try {
      const rows = await list(authRealm, fetchCloud, "/api/v1/orgs", signal);
      if (signal.aborted) return;
      const organizations = rows.map(({ id, name }) => ({ id, name }));
      publish({ ...empty(authRealm), organizations });
      if (!signal.aborted && organizations.length === 1) await selectOrganization(organizations[0].id);
    } catch {
      if (!signal.aborted) publish({ ...empty(authRealm), error: "Could not load organizations." });
    }
  }

  return {
    getSnapshot: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    load,
    selectOrganization,
    selectDatabase(databaseId: string) {
      const target = targets.get(databaseId);
      publish({ ...state, databaseId: target?.databaseId ?? "", target });
    },
    retry: () => state.organizationId ? selectOrganization(state.organizationId) : load(),
    dispose() {
      active?.abort();
      targets.clear();
      publish(empty(authRealm));
      listeners.clear();
    },
  };
}
