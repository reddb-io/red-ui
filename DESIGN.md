---
name: RedUI
description: A precise operational workbench for connecting to and working with RedDB.
colors:
  primary: "#ff2056"
  primary-active: "#d11a46"
  light-canvas: "#ffffff"
  light-sunken: "#f4f5f7"
  border: "#d3d6de"
  muted-ink: "#4a5162"
  dark-border: "#333949"
  dark-surface: "#12141b"
  dark-canvas: "#07080a"
typography:
  display:
    fontFamily: "Space Grotesk, Space Grotesk Fallback, system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Space Grotesk, Space Grotesk Fallback, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.25
  body:
    fontFamily: "Space Grotesk, Space Grotesk Fallback, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Space Grotesk, Space Grotesk Fallback, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.5
  mono:
    fontFamily: "JetBrains Mono, JetBrains Mono Fallback, ui-monospace, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: "0.125rem"
  md: "0.375rem"
  lg: "0.5rem"
spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "0.75rem"
  lg: "1rem"
  xl: "1.5rem"
  section: "3rem"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.dark-canvas}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0.5rem 0.75rem"
  button-primary-active:
    backgroundColor: "{colors.primary-active}"
    textColor: "{colors.light-canvas}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0.5rem 0.75rem"
  field:
    backgroundColor: "{colors.light-sunken}"
    textColor: "{colors.dark-canvas}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0.5rem 0.75rem"
  navigation:
    backgroundColor: "{colors.light-sunken}"
    textColor: "{colors.dark-canvas}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0.5rem"
---

# Design System: RedUI

## Overview

**Creative North Star: "The Operational Workbench"**

RedUI is a compact technical workbench rather than a dashboard. Navigation, editors, collection explorers, results, and recovery controls should feel like durable tools arranged around the active database task. The interface stays calm during connection failures and candidly distinguishes remote state from locally recovered work.

The Application theme supplies a crisp ground with restrained tonal layering. RedDB pink is scarce and functional: it marks primary actions, active selection, or consequential state. Familiar controls and stable placement reduce cognitive load for people who may be diagnosing a database under pressure.

**Key Characteristics:**

- Connection-first entry with explicit offline continuation.
- Compact density on precise pointer devices and safe touch targets on coarse pointers.
- Light and dark schemes with the same semantic hierarchy.
- Local work survives outages; remote intent is never replayed automatically.
- Operational evidence and actionable states replace decorative metrics.

## Colors

The palette combines cool neutral work surfaces with one vivid RedDB accent.

### Primary

- **Signal Pink** (`#ff2056`): primary actions, current selection, and the few states that need immediate operator attention.
- **Pressed Crimson** (`#d11a46`): active and pressed treatment for the primary action family.

### Neutral

- **Workbench White** (`#ffffff`): light-mode base surfaces.
- **Paper Gray** (`#f4f5f7`): sunken work areas, navigation, and subdued grouping in light mode.
- **Instrument Border** (`#d3d6de`): light-mode dividers and control edges.
- **Muted Slate** (`#4a5162`): secondary text on light surfaces.
- **Night Border** (`#333949`): dark-mode boundaries.
- **Console Surface** (`#12141b`): dark-mode primary work surfaces.
- **Deep Console** (`#07080a`): dark-mode canvas and sunken regions.

**The Signal Rule.** Signal Pink is semantic, not decorative. Keep it to primary action, selection, focus-adjacent emphasis, or critical data highlighting.

## Typography

**Display Font:** Space Grotesk (with a metric-adjusted system fallback)  
**Body Font:** Space Grotesk (with a metric-adjusted system fallback)  
**Label/Mono Font:** JetBrains Mono for code, identifiers, queries, and database values

**Character:** Space Grotesk keeps dense product labels readable without looking generic. JetBrains Mono distinguishes executable or machine-shaped content from interface prose.

### Hierarchy

- **Display** (600, `3rem`, 1.1): rare product-level or outcome headings, never ordinary panel titles.
- **Headline** (600, `1.125rem`, 1.25): major workspace regions and task outcomes.
- **Title** (600, `1.5rem`, 1.25): page or connection-state titles.
- **Body** (400, `0.875rem`, 1.5): default interface copy; prose should stay within 65 to 75 characters per line.
- **Label** (500, `0.75rem`, 1.5): control labels, metadata, statuses, and compact navigation.
- **Mono** (400, `0.875rem`, 1.5): queries, JSON, identifiers, URLs, and result values.

**The Executable Type Rule.** Use mono type only when the value can be copied, executed, queried, or matched exactly.

## Elevation

The workbench is layered primarily through surface tone and one-pixel borders. Shadows are structural and reserved for raised or overlay surfaces, never used as ambient decoration. Base surfaces use a `0 2px 8px` shadow only when their physical separation would otherwise be ambiguous; overlays may use the stronger `0 16px 48px` token.

### Shadow Vocabulary

- **Sunken** (`0 1px 2px color-mix(in srgb, #07080a 12%, transparent)`): inset-feeling work regions and recessed controls.
- **Base** (`0 2px 8px color-mix(in srgb, #07080a 16%, transparent)`): structurally separated panels.
- **Raised** (`0 8px 24px color-mix(in srgb, #07080a 20%, transparent)`): floating menus and transient raised surfaces.
- **Overlay** (`0 16px 48px color-mix(in srgb, #07080a 24%, transparent)`): dialogs and blocking overlays.

**The Flat-at-Rest Rule.** A surface stays flat until hierarchy or transient state requires physical separation.

## Components

### Buttons

- **Shape:** compact rounded rectangle using the medium radius (`0.375rem`).
- **Primary:** Signal Pink fill, high-contrast foreground, and compact density-driven padding.
- **Hover / Focus:** fast `150ms` color transition; a visible two-pixel focus outline with offset remains present in both schemes.
- **Secondary / Ghost:** neutral surface or transparent fill with the same geometry and state vocabulary as primary buttons.

### Chips

- **Style:** compact metadata or filter labels on neutral fills; no decorative pills.
- **State:** selection changes semantic fill and iconography, not color alone.

### Cards / Containers

- **Corner Style:** medium radius (`0.375rem`) for ordinary grouped surfaces, large (`0.5rem`) for overlays.
- **Background:** scheme-resolved Application surfaces.
- **Shadow Strategy:** flat at rest; raised only for real stacking.
- **Border:** one-pixel semantic border when two adjacent surfaces need separation.
- **Internal Padding:** density-aware spacing, normally `0.75rem` to `1rem`.

### Inputs / Fields

- **Style:** sunken neutral surface, medium radius, explicit label, and stable control height.
- **Focus:** two-pixel semantic focus outline with offset; focus never relies on color alone.
- **Error / Disabled:** semantic feedback text and icon accompany the state; disabled controls retain readable labels.

### Navigation

SidebarRail is the canonical workspace navigation. Destinations use compact labels, stable icon geometry, clear active state, keyboard focus, and a structural mobile collapse. Top and bottom regions share the same spacing contract as destinations.

### Workspace States

Connection, loading, offline, empty, error, and recovered states use the shared OutcomeScreen, ContentState, and StateIllustration vocabulary. Each state names what happened, explains whether local work is safe, and offers only actions that can actually change the state.

## Do's and Don'ts

### Do:

- **Do** establish or intentionally bypass the connection before mounting database-dependent chrome.
- **Do** use `#ff2056` only for semantic emphasis, primary action, or active selection.
- **Do** preserve drafts and workspace documents across reloads and outages without replaying queries.
- **Do** keep a visible two-pixel focus indicator and meet the coarse-pointer target floor.
- **Do** use canonical Design System components and consume them through pinned Sync.
- **Do** explain unavailable or partial state with evidence-backed, actionable copy.

### Don't:

- **Don't** create a generic SaaS dashboard with decorative KPI cards.
- **Don't** show database chrome or empty data surfaces before a connection is ready.
- **Don't** present raw transport errors such as “Failed to fetch” as user guidance.
- **Don't** automatically replay connections, queries, or mutations after recovery.
- **Don't** expose credentials, bearer tokens, or secrets in URLs, history, recovery records, or diagnostics.
- **Don't** use decorative gradients, glass surfaces, novelty controls, or animation that competes with the task.
- **Don't** use colored side-stripe borders, gradient text, nested cards, or identical decorative card grids.
