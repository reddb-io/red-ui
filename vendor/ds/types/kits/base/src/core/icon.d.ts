/**
 * Icon sizes shared by native adapters. `xs` is the caption glyph, the size an
 * xs Badge or tag pairs with; `sm`/`md`/`lg` are Density-owned, for a glyph
 * alone in a control; `text` follows the label it sits beside, reading the
 * glyph size `glyphLabel` sets, or `1em` outside one.
 */
export declare const ICON_SIZES: readonly ["xs", "sm", "md", "lg", "xl", "text"];
export type IconSize = (typeof ICON_SIZES)[number];
/** Glyphs available by name without installing an icon package. */
export declare const BUILTIN_ICON_NAMES: readonly ["menu", "chevron-down", "arrow-left-from-line", "arrow-right-from-line", "x", "maximize", "restore", "mic", "eye", "pencil", "check", "copy", "trash", "plus", "refresh", "external-link", "search", "funnel", "funnel-x", "window-minimize", "window-maximize", "window-restore", "send", "home", "folder", "settings", "chevron-left", "chevron-right", "chevron-up", "code", "database", "play", "plug", "loader", "sliders-horizontal", "info", "triangle-alert", "circle-alert", "star", "star-filled", "ellipsis", "grip-vertical", "arrow-right", "arrow-up", "arrow-down", "table"];
export type BuiltinIconName = (typeof BUILTIN_ICON_NAMES)[number];
/** Semantic ink roles accepted by Icon. */
export declare const ICON_COLORS: readonly ["current", "foreground", "ink-muted", "primary", "on-primary", "feedback-danger-foreground", "feedback-success-foreground", "feedback-warning-foreground", "feedback-info-foreground"];
export type IconColor = (typeof ICON_COLORS)[number];
/** Resolve a semantic role to the CSS color the glyph strokes with. */
export declare function iconColor(role: IconColor): string;
/** Density controls glyph dimensions independently of the control hit area. */
export declare function iconDimension(size: IconSize): string;
