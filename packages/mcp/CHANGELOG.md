# @reddb-io/ui-mcp

## 0.8.13

### Patch Changes

- 5cdd1e1: Adopt Design System 2026.12.51. Result tables use the dense table-row token (32 px rows at Compact instead of 42 px), button labels drop to 12 px, the navigation rail narrows, and the workspace and MCP hosts declare `text-scale`. The GPUI pilot moves from Design System 2026.11.41 to the same release.
- 1d40133: Adopt Design System 2026.12.53. The workspace opens at Tiny density: text drops to 12 px, result rows are 28 px, and the navigation rail is icon-only with 32 px items. The ASK view's executed steps use the Design System Disclosure.

## 0.8.12

## 0.8.11

### Patch Changes

- 4ecd03f: Continue an ASK conversation in the workspace and inspect the tool calls, exploratory SQL, final query and cited evidence for each answer. The Windows and Linux desktop bundles use RedDB 1.46.3.

## 0.8.10

### Patch Changes

- 303b5d3: Adopt Design System 2026.11.38. The workspace uses the shared application Navbar and the vendored RedDB adapter preserves the database unavailable message during sign-in.

## 0.8.9

### Patch Changes

- ff9a5e1: Sync Design System v2026.11.24 through the pinned Producer.

  The workspace now renders at the Application sizes as specified. The host no longer shrinks every length to 87.5%, so text, controls and touch targets are larger than before. Below `md`, destinations sit in a bottom dock instead of an icon-only rail. Words wrap whole instead of breaking mid-letter, and targets meet the 24px (44px on touch) floor. The selective distribution names `data/DataTable` instead of the renamed `data/Table` alias, and it declares the `BottomNavigation` that the dock imports.

- e36f382: Sync Design System v2026.11.25 through the pinned Producer.

  Open menus and popovers are never wider than the space beside their trigger, so on a phone they no longer run past the screen or scroll the page sideways. A range calendar keeps its days at the 44px touch floor. A Navbar that keeps its rail open wraps instead of overflowing.

- cefa670: Sync Design System v2026.11.26 through the pinned Producer.

  The workspace spends two bars fewer above the query editor. The connection's state sits inline in the top bar, Run sits beside the query, and "System columns" and "View" sit on the results bar. The top bar stays on one row on a phone, and the build version moves to the foot of the connection menu.

- 93d4add: Sync Design System v2026.11.27 through the pinned Producer.

  The query editor is as tall as its statement, three lines up to two fifths of the pane, and a divider resizes it against the result. The collections panel keeps one row of tools: search, the system collections toggle and refresh. The side rail shows glyphs on a tablet and words from 1280px up.

- a06c3ab: Sync Design System v2026.11.28 through the pinned Producer. The vendored components are the same as in v2026.11.27.

## 0.8.8

### Patch Changes

- b13cde6: Restore the query editor when a direct `/query` launch encounters an incompatible saved workspace, and reduce background database traffic with visibility-aware, non-overlapping health polling.

## 0.8.7

### Patch Changes

- 0fe8743: Bound collection discovery during connection startup so Free databases no longer exhaust their request-admission queue, and avoid probing optional VCS routes absent from modern capability discovery.

## 0.8.6

## 0.8.5

## 0.8.4

## 0.8.3

## 0.8.2

### Patch Changes

- Use Collections as the single data workspace, with a direct New query action beside the tabs and a compact toolbar scoped to the active document. Separate System collections in the browser from System columns in results, while preserving query handoffs and saved drafts.

## 0.8.1

## 0.8.0

## 0.7.29

### Patch Changes

- 995a620: Show connection progress from the start of database sign-in, including admin Connect handoffs. Keep one progress log through authentication and discovery, distinguish connecting from disconnected, and prevent competing connection attempts while sign-in is pending.

## 0.7.28

### Patch Changes

- 1b52ff6: Make RedUI installable as a PWA with official icons, an offline application shell and safe updates. Keep database traffic outside the service worker cache and retain the session through offline startup and network recovery.

## 0.7.27

### Patch Changes

- 0a866eb: Preserve connections, query drafts, active tabs and completed results across page refresh using Design System v2026.11. Resume web authentication with the tab's session token without storing passwords or replaying queries.

## 0.7.26

### Patch Changes

- b287beb: Restore workspace hierarchy through Design System v2026.10.68: primary side rail, bounded mono query editing, distinct filter and table-header surfaces, visible grid boundaries and document tabs, and contained result scrolling.

## 0.7.25

### Patch Changes

- 6233898: Build PWA, embedded workspace and CLI from the explicitly selected Design System workspace host. Remove local screen, renderer and ui-kit implementations; preserve existing public entrypoints as source facades and carry receipted source, assets and licenses in public packages.

## 0.7.24

### Patch Changes

- dc62fa0: Adopt the canonical Design System result explorers, topology, navigation, forms, activity and outcome artwork. Remove duplicate graph/XYFlow rendering and custom palette overrides, preserve recovery and query interactions, and keep the workspace usable on narrow screens.

## 0.7.23

## 0.7.22

## 0.7.21

### Patch Changes

- 388734c: Build the MCP server from the pinned Design System host source while preserving its public entrypoint and license.

## 0.7.20

### Patch Changes

- 22358eb: Use the pinned Design System RedDB client in the MCP host.

## 0.7.19

## 0.7.18

## 0.7.17

## 0.7.16

## 0.7.15

## 0.7.14

## 0.7.13

## 0.7.12

## 0.7.11

## 0.7.10

## 0.7.9

## 0.7.8

## 0.7.7

## 0.7.6

## 0.7.5

## 0.7.4

## 0.7.3

## 0.7.2

## 0.7.1

## 0.7.0

### Minor Changes

- 610bf31: Give each mounted workspace independent connections, documents, drafts, staged edits, commands, appearance, renderer registrations and telemetry. Dispose its own queries, timers and subscriptions on unmount, and support simultaneous Shadow DOM mounts in the embed host.

  Keep published embed types usable in plain TypeScript hosts through the portable App Kit session entry and extensionless generated imports.

  **BREAKING:** mounted Workspaces now own their state. Hosts that controlled a Workspace through module-wide stores or window command events must create a `WorkspaceRuntime`, pass it to that mount and use its services and `dispatch`. Embedded handles expose their runtime. Persistence is private memory unless a mount supplies a `persistenceKey`; the standalone PWA keeps its existing profile and storage keys.

## 0.6.0

### Minor Changes

- 87af8f1: Adopt Design System command search, native linked workspace tabs, dialogs, connection forms and settings controls. Preserve query drafts, routing, credential locking and caller-owned mutation guards while using shared accessible focus and recovery behavior.

## 0.5.0

## 0.4.8

## 0.4.7

## 0.4.6

## 0.4.5

## 0.4.4

## 0.4.3

## 0.4.2

## 0.4.1

## 0.4.0

## 0.3.6

## 0.3.5

## 0.3.4

## 0.3.3

## 0.3.2

### Patch Changes

- Release binaries for every supported platform and publish them where installers can find them.

  Tags now build Linux x86_64 and aarch64, a universal macOS bundle, and Windows
  x86_64, and the release is published (not left as a draft) once every platform
  and the checksum job succeed — `/releases/latest` skips drafts, so nothing could
  install a tag before. `install.ps1` joins `install.sh` as the Windows one-liner.

  Also fixes the sidecar fetch, which pointed at a reddb release and asset names
  that do not exist, and `resolve_embedded_path`, which could not resolve a
  Windows `file:///C:/…` path or find the home directory on Windows.

## 0.3.1

## 0.3.0

## 0.2.0

### Minor Changes

- [#56](https://github.com/reddb-io/red-ui/pull/56) [`a7c6393`](https://github.com/reddb-io/red-ui/commit/a7c639358c79a52dc7f68859727fcbaebbcde9bb) Thanks [@filipeforattini](https://github.com/filipeforattini)! - The MCP App now opens a local `.rdb` `--read-only` when it is already held by
  another writer instead of failing on reddb's single-writer `flock` (ADR-0006,
  [#50](https://github.com/reddb-io/red-ui/issues/50)). When the caller does not pin a mode, `spawnLocalServer` opens read-write
  first and, if the `red server` child dies acquiring the lock, transparently
  retries with `--read-only`; reddb then reports `read_only` in `/stats` and the
  UI renders the existing read-only badge ([#23](https://github.com/reddb-io/red-ui/issues/23)). The trigger case is inspecting an
  agent's live memory `.rdb` while the agent is writing it. A file with no active
  writer still opens read-write, and an explicit `readOnly` is honoured verbatim
  with no fallback.

- [#57](https://github.com/reddb-io/red-ui/pull/57) [`e6a75a8`](https://github.com/reddb-io/red-ui/commit/e6a75a866ef4b17389dc26326b8c32d05212a895) Thanks [@filipeforattini](https://github.com/filipeforattini)! - MCP local-file mode now serves the Embeddable Lib bundle ([#37](https://github.com/reddb-io/red-ui/issues/37)) itself over
  `http://127.0.0.1:<port>` and points the embedded iframe there instead of the
  hosted HTTPS origin (ADR-0006, [#51](https://github.com/reddb-io/red-ui/issues/51)). The visual UI and the spawned `red server`
  then share an `http://` scheme, so there is no HTTPS→`http://localhost`
  mixed-content block (Chrome exempts localhost, but Firefox/Safari are
  unreliable) and a local session works fully offline. The host page imports the
  same-origin bundle and mounts red-ui through an `InjectedClientProvider` seeded
  from the `?cs=` endpoint. One embed server per MCP process, torn down with the
  local `red server` on disconnect/exit. The bundle directory is resolved from the
  installed `@reddb-io/ui` (overridable via `RED_UI_EMBED_DIR`); the `red-ui mcp`
  launcher passes it through. Remote mode is unchanged — it still loads the hosted
  UI and spawns nothing. The app resource's CSP now also allows loopback origins
  (`http://localhost:*`, `http://127.0.0.1:*`) for framing, scripts, and fetches.

- [#55](https://github.com/reddb-io/red-ui/pull/55) [`0b0ddbb`](https://github.com/reddb-io/red-ui/commit/0b0ddbb767c262bb45344ceab05d7b1028d76626) Thanks [@filipeforattini](https://github.com/filipeforattini)! - MCP App gains server-side data tools (`query`, `list`, `get`) that run a
  server-side `RedClient` in the MCP process against the resolved connection and
  return reddb reads to the model as `structuredContent` — the model reads data
  directly without driving the visual iframe (ADR-0006, [#49](https://github.com/reddb-io/red-ui/issues/49)). `query` is read-only
  (default-deny allowlist: SELECT/WITH/SHOW/EXPLAIN/DESCRIBE/MATCH; write/DDL is
  refused); `list` returns collection names or a collection's rows; `get` fetches a
  single record by id. Each tool resolves a remote endpoint per call (the tool's
  `connectionUrl`, else `RED_UI_CONNECTION_URL`); local-file targets are refused
  until the local-spawn slice ([#48](https://github.com/reddb-io/red-ui/issues/48)) lands. Auth comes from
  `RED_UI_CONNECTION_TOKEN`/`RED_UI_CONNECTION_AUTH` and is sent only as a request
  header — never logged, never returned in tool output (ADR-0005).

## 0.1.1

### Patch Changes

- Publish the RedDB UI packages under the @reddb-io scope, add the red-ui CLI, expose the MCP App server, and deploy the standalone UI to GitHub Pages.
