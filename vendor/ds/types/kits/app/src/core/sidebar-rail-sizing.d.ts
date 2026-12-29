import type { SidebarRailSizing } from "./contracts/sidebarrail";
type Style = Record<string, string>;
/** Runtime geometry belongs to explicit caller values; default classes keep their Density roles. */
export declare function sidebarRailSizing(sizing: SidebarRailSizing, labelled?: boolean): {
    root: Style;
    item: Style;
    face: Style;
    glyph: Style;
    label: Style;
    list: Style;
};
/**
 * The foot of the menu beside a rail with caller geometry: the tile that rail draws and the
 * room around its last one. A default rail's foot keeps its Density roles.
 */
export declare function sidebarRailFoot(sizing: SidebarRailSizing, labelled: boolean): Style;
/** Svelte's native style attribute uses the same declarations as React's CSSProperties. */
export declare function sidebarRailStyle(style: Style): string | undefined;
export {};
