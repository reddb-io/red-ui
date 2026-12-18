/**
 * Icon sizes shared by native adapters. `sm`/`md`/`lg` are Density-owned, for a
 * glyph alone in a control; `text` follows the label it sits beside,
 * reading the glyph size `glyphLabel` sets, or `1em` outside one.
 */
export declare const ICON_SIZES: readonly ["sm", "md", "lg", "text"];
export type IconSize = (typeof ICON_SIZES)[number];
/** Glyphs available by name without installing an icon package. */
export declare const BUILTIN_ICON_NAMES: readonly ["menu", "chevron-down", "arrow-left-from-line", "arrow-right-from-line", "x", "maximize", "restore", "mic", "eye", "pencil", "check", "copy", "trash", "plus", "refresh", "external-link", "search", "funnel", "funnel-x", "window-minimize", "window-maximize", "window-restore", "send", "home", "folder", "settings", "chevron-left", "chevron-right", "chevron-up", "code", "database", "play", "plug", "loader", "sliders-horizontal"];
export type BuiltinIconName = (typeof BUILTIN_ICON_NAMES)[number];
/** Semantic ink roles accepted by Icon. */
export declare const ICON_COLORS: readonly ["current", "foreground", "ink-muted", "primary", "on-primary", "feedback-danger-foreground", "feedback-success-foreground", "feedback-warning-foreground", "feedback-info-foreground"];
export type IconColor = (typeof ICON_COLORS)[number];
/** Resolve a semantic role to the CSS color the glyph strokes with. */
export declare function iconColor(role: IconColor): string;
/** Density controls glyph dimensions independently of the control hit area. */
export declare function iconDimension(size: IconSize): string;
