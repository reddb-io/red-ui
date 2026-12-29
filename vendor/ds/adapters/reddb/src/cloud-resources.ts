import { cloudAuthIssuer, type CloudAuthRealm, type CloudDatabaseTarget, type CloudFetch } from "./cloud-databases";
import { endpoint, list, required } from "./cloud-inventory";

type Environment = "prd" | "stg";
interface Session {
  authRealm: CloudAuthRealm;
  environment: Environment;
}
interface Scope extends Session {
  organizationId: string;
}
export interface CloudKeyTarget extends Scope {
  keyId: string;
  baseUrl?: string;
}
export type CloudResourceTarget =
  | ({ mode: "database" } & CloudDatabaseTarget)
  | ({ mode: "apiKey" } & CloudKeyTarget);

interface Host {
  authRealm: CloudAuthRealm;
  environment?: Environment;
  fetchCloud: CloudFetch;
  signIn?: (context: Session & { issuer: string; signal: AbortSignal }) => Promise<void>;
}

export type CloudResourceConfig = Host & (
  | { mode: "database"; openExternal?: (url: string) => void }
  | {
      mode: "apiKey";
      applicationName: string;
      storedKeyIds: (scope: Scope) => Promise<readonly string[]>;
      storeKey?: "server" | ((target: CloudKeyTarget, secret: string) => Promise<void>);
    }
);

interface Item { id: string; name: string }
interface Resource extends Item {
  organizationId: string;
  detail: string;
  disabled: boolean;
}

interface Fields {
  authRealm: CloudAuthRealm;
  mode: "database" | "apiKey";
  organizations: readonly Item[];
  organizationId: string;
  resources: readonly Resource[];
  resourceId: string;
  loading: boolean;
  signedOut: boolean;
  error?: string;
  confirmation?: string;
}

export function cloudDatabaseCreationUrl(organizationId: string, environment: Environment = "prd") {
  if (!organizationId.trim() || organizationId === "." || organizationId === "..") throw new Error("Invalid organization");
  if (environment !== "prd" && environment !== "stg") throw new Error("Invalid Cloud environment");
  const origin = environment === "stg" ? "https://app.reddb.dev" : "https://app.reddb.io";
  return origin + "/orgs/" + encodeURIComponent(organizationId) + "/databases/new";
}

type KeyHost = Extract<CloudResourceConfig, { mode: "apiKey" }>;
type RecordValue = Record<string, unknown>;

function keyEndpoint(environment: Environment, url: unknown) {
  if (environment === "stg" && (url === "https://ai.reddb.dev/api/v1" || url === "https://api.reddb.dev/api/v1/models/v1")) {
    return { baseUrl: url };
  }
  return {};
}

function keyPath(org: string) {
  return "/api/v1/orgs/" + encodeURIComponent(org) + "/model-keys";
}

class CloudFailure extends Error {}

async function modelKeys(config: KeyHost, scope: Scope, signal: AbortSignal) {
  const month = new Date().toISOString().slice(0, 7);
  const response = await config.fetchCloud(scope.authRealm, keyPath(scope.organizationId) + "?month=" + month,
    { method: "GET", signal, cache: "no-store", redirect: "error" });
  if (response.status === 404) throw new CloudFailure("AI API keys are unavailable in this environment.");
  if (response.status === 403) throw new CloudFailure("An organization owner or administrator must manage API keys.");
  if (!response.ok) throw new Error();
  const body = await response.json();
  const data = body?.data;
  if (body?.ok !== true || !Array.isArray(data?.installations)) throw new Error();
  if (signal.aborted) throw new Error();
  const stored = new Set(await config.storedKeyIds(scope));
  const ids = new Set<string>();
  const targets = new Map<string, CloudResourceTarget>();
  const rows: RecordValue[] = data.installations;
  const resources = rows.map(row => {
    const id = required(row.id);
    if (ids.has(id) || (row.org_id != null && row.org_id !== scope.organizationId)) throw new Error();
    ids.add(id);
    const owner = row.owner === "user" ? "Membership" : "Organization";
    const expires = row.expiresAt == null ? Infinity : Date.parse(String(row.expiresAt));
    const status = row.status !== "active" ? "Inactive" : !(expires > Date.now()) ? "Expired" :
      !stored.has(id) ? "Not saved in this app" : "Active";
    if (status === "Active") targets.set(id, { ...scope, ...keyEndpoint(scope.environment, row.baseUrl), mode: "apiKey", keyId: id });
    return { id, organizationId: scope.organizationId, name: required(row.name),
      detail: owner + " · " + status, disabled: status !== "Active" };
  });
  const terms = data.privacyTiers?.zdr;
  const revision = config.storeKey && data.keyIssuer === "app-auth" && Array.isArray(data.models) && data.models.length &&
    terms?.captureRawIo === false && typeof terms.pricingRevision === "string" ? terms.pricingRevision.trim() : "";
  return { resources, targets, revision };
}

export function createCloudResourceDirectory(config: CloudResourceConfig) {
  config = { ...config };
  const { authRealm, environment = "prd", mode, fetchCloud } = config;
  const issuer = cloudAuthIssuer(authRealm, environment);
  if (mode !== "database" && mode !== "apiKey") throw new Error("Invalid resource mode");
  const name = config.mode === "apiKey" ? required(config.applicationName).trim() : "";
  if (name.length > 80) throw new Error("Application names must be at most 80 characters");
  const initial: Fields = { mode, authRealm, organizations: [], organizationId: "", resources: [], resourceId: "",
    signedOut: !!config.signIn, loading: false };
  const listeners = new Set<() => void>();
  let active = new AbortController();
  let targets = new Map<string, CloudResourceTarget>();
  let revision = "";
  let state = initial;
  let issuing = false;
  let disposed = false;

  function selectResource(id: string) {
    if (disposed || state.loading || state.confirmation || state.error) return;
    publish({ ...state, resourceId: targets.has(id) ? id : "" });
  }

  function snapshot() {
    const canCreate = !!state.organizationId && !state.loading && !state.error && !state.signedOut &&
      (config.mode === "database" ? authRealm === "clients" && !!config.openExternal : !!revision);
    return {
      picker: { ...state, actions: {
        selectOrganization, selectResource, signIn: config.signIn && signIn, refresh,
        create: canCreate ? create : undefined,
        confirm: state.confirmation ? confirm : undefined,
        cancel: state.confirmation ? cancel : undefined,
      } },
      target: state.confirmation ? undefined : targets.get(state.resourceId),
    };
  }

  let current = snapshot();
  function publish(next: Fields) {
    state = next;
    current = snapshot();
    listeners.forEach(listener => listener());
  }

  function reset() {
    active.abort();
    active = new AbortController();
    revision = "";
    targets.clear();
    return active.signal;
  }

  async function signIn() {
    if (disposed || !config.signIn || state.loading || !state.signedOut) return;
    const signal = reset();
    publish({ ...initial, loading: true });
    try {
      await config.signIn({ authRealm, environment, issuer, signal });
      if (!signal.aborted) await load();
    } catch {
      if (!signal.aborted) publish({ ...initial, error: "Could not sign in. Try again." });
    }
  }

  async function load() {
    if (disposed || issuing) return;
    const signal = reset();
    const base = { ...initial, signedOut: false };
    publish({ ...base, loading: true });
    try {
      const rows = await list(authRealm, fetchCloud, "/api/v1/orgs", signal);
      if (signal.aborted) return;
      const organizations = rows.map(({ id, name }) => ({ id, name }));
      publish({ ...base, organizations });
      if (!signal.aborted && organizations.length === 1) await selectOrganization(organizations[0].id);
    } catch {
      if (!signal.aborted) publish({ ...initial, error: "Could not load organizations." });
    }
  }

  async function selectOrganization(organizationId: string) {
    if (disposed || issuing || !state.organizations.some(o => o.id === organizationId)) return;
    const signal = reset();
    const base = { ...initial, signedOut: false, organizationId, organizations: state.organizations };
    publish({ ...base, loading: true });
    try {
      if (config.mode === "apiKey") {
        const result = await modelKeys(config, { authRealm, environment, organizationId }, signal);
        if (signal.aborted) return;
        targets = result.targets;
        revision = result.revision;
        publish({ ...base, resources: result.resources });
      } else {
        const rows = await list(authRealm, fetchCloud, "/api/v1/orgs/" + encodeURIComponent(organizationId) + "/databases", signal);
        if (signal.aborted) return;
        const available = new Map<string, CloudResourceTarget>();
        const resources = rows.map(({ id, name, row }) => {
          if (row.org_id !== organizationId) throw new Error();
          const db = endpoint(authRealm, row, organizationId, id);
          const ready = db && db.host.endsWith(environment === "stg" ? ".dbs.reddb.dev" : ".dbs.reddb.io");
          if (ready) available.set(id, { ...db, mode: "database" });
          const status = ready ? "Ready" : row.status === "paused" ? "Paused" :
            row.status === "provisioning" ? "Provisioning" : "Unavailable";
          return { id, name, organizationId, detail: required(row.region) + " · " + status, disabled: !ready };
        });
        targets = available;
        publish({ ...base, resources });
      }
    } catch (error) {
      if (!signal.aborted) publish({ ...base, error: error instanceof CloudFailure ? error.message :
        mode === "database" ? "Could not load databases." : "Could not load API keys." });
    }
  }

  function refresh() {
    return state.organizationId ? selectOrganization(state.organizationId) : load();
  }

  function create() {
    if (disposed || !current.picker.actions.create || state.confirmation) return;
    if (config.mode === "database") {
      try {
        config.openExternal?.(cloudDatabaseCreationUrl(state.organizationId, environment));
      } catch {
        publish({ ...state, resourceId: "", error: "Could not open RedDB Cloud. Refresh to try again." });
      }
    } else {
      publish({ ...state, confirmation: name + " · Organization key · All allowed models · Zero data retention · No expiration. Usage is billed to this organization under its current plan." });
    }
  }

  function cancel() {
    if (!disposed && state.confirmation) publish({ ...state, confirmation: undefined });
  }

  async function confirm() {
    if (disposed || issuing || !state.confirmation || !revision || config.mode !== "apiKey" || !config.storeKey) return;
    const { signal } = active;
    const { organizationId } = state;
    const installationId = crypto.randomUUID();
    const pricingRevision = revision;
    revision = "";
    issuing = true;
    publish({ ...state, resourceId: "", loading: true, confirmation: undefined });
    let message = "Creation could not be confirmed. Refresh the key list before trying again.";
    try {
      const response = await fetchCloud(authRealm, keyPath(organizationId), {
        method: "POST", cache: "no-store", redirect: "error", signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ installationId, name, owner: "organization", modelAccessMode: "all", models: [],
          expiresAt: null, dataRetention: "zdr", pricingRevision, acceptPayAsYouGo: true }),
      });
      if (response.status === 409) message = "Prices or model access changed. Refresh and review the terms again.";
      if (response.status === 402) message = "Check the organization's payment method before creating a key.";
      if (response.status === 403) message = "An organization owner or administrator must create the key.";
      if (!response.ok) throw new Error();
      const body = await response.json();
      if (body?.ok !== true || body.data?.id !== installationId) throw new Error();
      message = "The key was created but could not be saved. Revoke it in Cloud before trying again.";
      if (signal.aborted) return;
      const key: CloudKeyTarget = { authRealm, environment, organizationId, keyId: installationId,
        ...keyEndpoint(environment, body.data.baseUrl) };
      if (config.storeKey === "server") {
        if ("key" in body.data || !(await config.storedKeyIds({ authRealm, environment, organizationId })).includes(installationId)) {
          throw new Error();
        }
      } else {
        await config.storeKey({ ...key }, required(body.data.key));
      }
      if (signal.aborted) return;
      targets.set(installationId, { mode: "apiKey", ...key });
      const row = { id: installationId, name, organizationId, disabled: false, detail: "Organization · Active" };
      revision = pricingRevision;
      publish({ ...state, loading: false, resources: [row, ...state.resources], resourceId: installationId });
    } catch {
      if (!signal.aborted) publish({ ...state, loading: false, error: message });
    } finally {
      issuing = false;
    }
  }

  return {
    getSnapshot: () => current,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    load,
    dispose() {
      disposed = true;
      reset();
      publish(initial);
      listeners.clear();
    },
  };
}
