# RedDB adapter

Opt-in RedDB connection and URL handling shared by workspace hosts. This is
not part of App Kit: select `"adapters": ["reddb"]` in a Sync manifest and
import `@reddb-io/design-system/adapters/reddb`. Its parser entry contains no
connection, storage, or platform initialization. Connection credentials are
returned to the caller and never persisted by this source.

The HTTP client is available at `@reddb-io/design-system/adapters/reddb/client`,
with separate entrypoints for CDC, diagnostics, server capabilities and response
models. Importing the connection parser does not load the HTTP client or its
compatibility diagnostics store. The client keeps the legacy default diagnostics
store; a host may inject a separate store and lifecycle for each workspace.
No module connects to a server on import.

## ASK turns

Starting with `v2026.12.167`, `RedClient.ask(question, options)` accepts
`onProgress`, `signal`, `effort` and `budget_usd`. Progress reports stage
and tool names. A completed turn returns the full answer and continuation.
Plain turns still work with servers returning JSON.

```ts
const controller = new AbortController()
const answer = await client.ask("Which collections hold the most rows?", {
  thread: "new",
  effort: "medium",
  budget_usd: "0.05",
  onProgress: ({ event, name }) => console.log(event, name),
  signal: controller.signal,
})
```

Effort levels are `low`, `medium`, `high`, `xhigh` and `xxhigh`. The limit is
a USD amount per turn expressed as a decimal string with up to six decimal
places. Controlled turns require `POST /ai/ask/stream`. Hosts providing their
own client should advertise `supportsAskControls: true` only when this
contract is enforced. Do not retry on the legacy route. Aborting a turn
cannot undo charges for a request already sent to the provider.

## Cloud resource directory

Pin `v2026.12.166` or later. Select `"framework": "react"` or `"framework": "svelte"`,
`"kits": ["app"]` and `"adapters": ["reddb"]`. Create one directory per application,
account, realm, environment and mode. Keep it outside the render loop. Dispose it
on sign-out or before replacing it. Call `load()` for an existing authenticated
session or after a redirect completes. Otherwise the sign-in button calls the
supplied host function, then loads organizations after it resolves.

```ts
import { createCloudResourceDirectory } from "@reddb-io/design-system/adapters/reddb/cloud-resources";

const database = createCloudResourceDirectory({
  mode: "database",
  authRealm: "clients",
  environment: "prd",
  fetchCloud: host.fetchCloud,
  signIn: host.signIn,
  openExternal: host.openExternal,
});

const ai = createCloudResourceDirectory({
  mode: "apiKey",
  authRealm: "clients",
  environment: "stg",
  applicationName: "Red Request",
  fetchCloud: host.fetchCloud,
  signIn: host.signIn,
  storedKeyIds: scope => vault.listIds(scope),
  storeKey: "server",
});
```

Here `host` provides the authenticated transport, system browser and OIDC flow.
`signIn` receives the realm, issuer, environment and abort signal. Resolve only
after authenticating the intended account. The host owns client registration,
PKCE, redirect or loopback callback, token refresh and logout. Keep customer
and staff sessions separate. Staff hosts need their own authorized bridge.
Automatic database creation links are available for the customer realm.

React with `"framework": "react"` can pass the snapshot directly.

```tsx
const snapshot = useSyncExternalStore(directory.subscribe, directory.getSnapshot, directory.getSnapshot);
return <CloudResourcePicker {...snapshot.picker} />;
```

Svelte with `"framework": "svelte"` can subscribe to the same directory.

```svelte
<script lang="ts">
  import { onDestroy } from "svelte";
  import { CloudResourcePicker } from "@reddb-io/design-system/app";
  import { directory } from "./session";
  let snapshot = $state.raw(directory.getSnapshot());
  const unsubscribe = directory.subscribe(() => { snapshot = directory.getSnapshot(); });
  onDestroy(unsubscribe);
</script>
<CloudResourcePicker {...snapshot.picker} />
```

- Database creation opens the Cloud form for the selected organization. Use
  Refresh on return. The selected target contains the IDs and a credential-free
  `reds://` endpoint. Database authorization is a separate Cloud operation.
- AI key inventory uses the organization's current-month `model-keys` endpoint.
  At release time Cloud enables this for eligible staging organizations and
  requires an owner or administrator. An unavailable environment stays unavailable.
  There is no automatic fallback to a different realm or deployment.
- Cloud returns existing key metadata only. The host lists saved IDs within the
  current account, realm, deployment and organization. An active saved key yields
  its scoped ID and, when recognized, its model endpoint. The host resolves that
  ID in its vault when making requests. Missing, inactive or expired keys stay disabled.
- Creation uses the app name, organization ownership, all allowed models, zero
  data retention, no expiration and the organization rate limits. The action
  requires an eligible issuer, available models, current pricing, a storage
  callback and explicit approval. Save the one-time response in a trusted host
  before selection. Keep web secrets server-side by running issuance and vault
  handling in the backend and passing only display state and actions to the UI.
  Never serialize a secret into props, browser storage, logs or a connection URL.
  If issuance is interrupted, check Cloud for a newly issued key before retrying.
  Revoke any orphaned key. Creation is never retried automatically.

## Cloud database directory

For React, sync with `"framework": "react"`, `"kits": ["app"]` and
`"adapters": ["reddb"]`. For Svelte, use `"framework": "svelte"`.
Provide a fetch function that
authenticates requests to your trusted Cloud API or same-origin session bridge.
It must return a standard Response and forward the request's abort signal.
Pass the trusted application setting `authRealm` explicitly. Use `clients` for
customers and `reddb.io` for staff. The exported `cloudAuthIssuer(authRealm)`
resolves the production OIDC issuer. Pass `"stg"` as its second argument for staging.
The realm is the first argument to every transport call. Select the matching
session and verify issuer and audience in the host. Never forward a staff token
to the customer API. Staff hosts must provide an authorized bridge that maps
their inventory to the same response shape. Missing access must fail closed.

The directory reads `GET /api/v1/orgs` and `GET /api/v1/orgs/{id}/databases`.
It selects a sole organization automatically. The user always picks the database.

```tsx
import { useEffect, useMemo, useSyncExternalStore } from "react";
import { CloudDatabasePicker } from "@reddb-io/design-system/app";
import { createCloudDatabaseDirectory, type CloudFetch } from "@reddb-io/design-system/adapters/reddb/cloud-databases";

export function Destination({ authRealm, accountId, fetchCloud }: {
  authRealm: "clients" | "reddb.io"; accountId: string; fetchCloud: CloudFetch;
}) {
  // Keep fetchCloud stable during a session. Recreate the directory on identity change.
  const directory = useMemo(() => createCloudDatabaseDirectory(authRealm, fetchCloud), [authRealm, accountId, fetchCloud]);
  const { target, ...fields } = useSyncExternalStore(directory.subscribe, directory.getSnapshot, directory.getSnapshot);
  useEffect(() => {
    void directory.load();
    return () => directory.dispose();
  }, [directory]);
  return <>
    <CloudDatabasePicker {...fields} onOrganizationChange={directory.selectOrganization}
      onDatabaseChange={directory.selectDatabase} onRetry={directory.retry} />
    {target && <output>{target.connectionString}</output>}
  </>;
}
```

In Svelte, use `directory.subscribe(() => { snapshot = directory.getSnapshot() })`
to update a `$state` snapshot. Unsubscribe and dispose on teardown. Create a
directory per realm and account. Never share one between server requests.

After confirmation, the host can save `target.authRealm`,
`target.organizationId`, `target.databaseId`
and `target.connectionString` (for example `reds://orders.studio.dbs.reddb.io:5050`).
Revalidate the IDs and endpoint before reconnecting. The directory accepts ready
Cloud endpoints under `dbs.reddb.io` and `dbs.reddb.dev`. The host owns login,
consent, access checks and credential storage. Never put passwords, API keys,
or session tokens in picker props, URLs or the persisted target. A directory
entry provides no database permissions.

The source originated in the Apache-2.0 licensed reddb-io/red-ui project; the
license is included here and in the distributed source. This extraction includes
the HTTP and CDC clients, connection providers, transport/URI contracts and
permission decisions. The `connection-bootstrap` entry resolves injected, URL and persisted sources while the host supplies any native bootstrap. The `settings-authoring` entry owns configuration and vault SQL construction and response parsing; callers own authorization, secret presentation and runtime lifecycle. Platform bootstrap, hosts and UI interactions remain in
red-ui.
