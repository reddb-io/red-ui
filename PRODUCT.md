# Product

## Register

product

## Users

RedUI serves developers, database administrators, site reliability engineers, and people learning RedDB. They use it in browsers and desktop shells to connect to embedded, server, Docker, and replicated RedDB deployments, inspect collections, run queries, recover local work, and understand operational state without exposing credentials.

## Product Purpose

RedUI is the universal operational client for RedDB. It turns a connection into a durable workspace while keeping the boundary between local drafts and remote database actions explicit. Success means that users can enter safely, understand whether they are online or offline, continue useful local work during an outage, and execute database operations without accidental replay or hidden mutation.

## Brand Personality

Precise, calm, and operational. The interface should feel trustworthy under pressure, compact enough for sustained technical work, and candid about incomplete, unavailable, or recovered state.

## Anti-references

- A generic SaaS dashboard with decorative KPI cards.
- Database chrome or empty data surfaces shown before a connection is ready.
- Raw transport errors such as “Failed to fetch” presented as user guidance.
- Automatic connection or query replay that can surprise the operator.
- Credentials, bearer tokens, or other secrets exposed in URLs, history, recovery records, or diagnostics.
- Decorative gradients, glass surfaces, novelty controls, or animation that competes with the task.

## Design Principles

1. **Connection before chrome.** Establish or intentionally bypass the remote connection before mounting database-dependent surfaces.
2. **Preserve work, never replay intent.** Recover documents and drafts, but require the user to execute remote mutations again.
3. **State is part of the product.** Loading, offline, empty, error, recovery, and partial-capability states must be explicit and actionable.
4. **Operational evidence over decoration.** Every chart, status, capability, and action must be backed by real data or clearly marked as unavailable.
5. **One workspace across surfaces.** Browser, PWA, desktop, embed, and MCP hosts share the same interaction model while preserving each host’s security boundary.

## Accessibility & Inclusion

Keyboard navigation, visible focus, screen-reader semantics, light and dark color schemes, reduced-motion preferences, coarse-pointer targets, responsive layouts, and Shadow DOM embedding are first-class requirements. Editable controls must remain usable without browser zoom surprises, and color must never be the only carrier of state.
