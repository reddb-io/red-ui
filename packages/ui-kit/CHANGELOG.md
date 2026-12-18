# @reddb-io/ui-kit

## 0.8.13

## 0.8.12

## 0.8.11

## 0.8.10

## 0.8.9

## 0.8.8

### Patch Changes

- b13cde6: Restore the query editor when a direct `/query` launch encounters an incompatible saved workspace, and reduce background database traffic with visibility-aware, non-overlapping health polling.

## 0.8.7

### Patch Changes

- 0fe8743: Bound collection discovery during connection startup so Free databases no longer exhaust their request-admission queue, and avoid probing optional VCS routes absent from modern capability discovery.

## 0.8.6

### Patch Changes

- d4d3ab6: Adopt Design System v2026.11.19 through selective compiled delivery, preserve the workspace color scheme across reloads, and harden the embedded Svelte compiler/runtime contract.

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

## 0.7.20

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

### Patch Changes

- 42b6e91: Update the officially vendored Design System from v2026.10.30 to v2026.10.38.
  Receive the latest Base/Application components, tokens and Brand assets while
  retaining complete font coverage for the application's symbols and weights.
  Update the Sync launcher for the producer's catalogue
  dependency so the pinned release can be reproduced from a fresh checkout.

## 0.4.6

## 0.4.5

## 0.4.4

## 0.4.3

## 0.4.2

### Patch Changes

- 19868ef: Sync the native Svelte Design System to v2026.10.30 through its official producer. Include SecretValue, WorkspaceTabs, ChangeReview, ErrorBoundary, ShortcutHelp, and the updated Button wrapping behavior.

## 0.4.1

## 0.4.0

## 0.3.6

## 0.3.5

### Patch Changes

- 43ca0cf: Adopt the pinned Svelte Design System through ds-sync, replace local primitive styling and duplicate palettes with DS components and tokens, and include the vendored DS in public npm artifacts without a private registry dependency.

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

- Graph Phase 2 and the settings/appearance UI kit.

  Graph (PRD [#58](https://github.com/reddb-io/red-ui/issues/58)): community detection upgraded from Louvain to Leiden with a
  Louvain fallback for supply-chain safety ([#60](https://github.com/reddb-io/red-ui/issues/60)), group-in-a-box community layout
  ([#61](https://github.com/reddb-io/red-ui/issues/61)), edge bundling ([#62](https://github.com/reddb-io/red-ui/issues/62)), and supernode collapse/expand ([#63](https://github.com/reddb-io/red-ui/issues/63)) on the WebGL
  sigma renderer ([#59](https://github.com/reddb-io/red-ui/issues/59)).

  Settings & appearance (PRD [#69](https://github.com/reddb-io/red-ui/issues/69)): a routing-agnostic `SplitView` two-pane shell
  plus settings primitives — `ListRow`, `SectionHeading`, `Pill`, `NavItem`,
  `EmptyState`, `LoadingState` — in `@reddb-io/ui-kit` ([#70](https://github.com/reddb-io/red-ui/issues/70), [#72](https://github.com/reddb-io/red-ui/issues/72)); a data-driven
  settings section registry with a config-key resolver ([#73](https://github.com/reddb-io/red-ui/issues/73)); and a skin-as-data
  appearance registry with a color-mix surface ramp and dark-only preview cards
  ([#75](https://github.com/reddb-io/red-ui/issues/75)). The Core wires these through the Mountable Root router (`/settings`,
  `/appearance`) and the ⌘K command palette.

## 0.1.1

### Patch Changes

- Publish the RedDB UI packages under the @reddb-io scope, add the red-ui CLI, expose the MCP App server, and deploy the standalone UI to GitHub Pages.
