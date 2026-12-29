import type { BuiltinIconName, DropdownMenuEntry, IconGlyph } from "@reddb-io/design-system/base";
/** One top-level menu in an application Menubar. */
export interface MenubarMenu {
    id: string;
    label: string;
    items: readonly DropdownMenuEntry[];
    disabled?: boolean;
}
/** Context menus share the canonical DropdownMenu row contract. */
export type ContextMenuEntry = DropdownMenuEntry;
/** One named action or destination in a command surface. */
export interface CommandItem {
    id: string;
    label: string;
    href?: string;
    disabled?: boolean;
    onselect?: () => void;
}
/** One action or destination in a Toolbar. */
export interface ToolbarItem extends CommandItem {
    /** Glyph drawn through the Base Icon contract. The label becomes its accessible name and tooltip. */
    icon?: IconGlyph | BuiltinIconName;
    /** Draw the label beside the glyph. Items without a glyph always show it. */
    showLabel?: boolean;
    /** On or off state of a toggle, such as bulk edit. */
    pressed?: boolean;
    /** Whether the region this item shows or hides is open. */
    expanded?: boolean;
    /** Id of the region this item shows or hides. */
    controls?: string;
    /** Draw a divider before this item to separate groups. It adds no focus stop. */
    separatorBefore?: boolean;
}
/** A glyph alone needs a tooltip: the label is then only its accessible name. */
export declare function toolbarIconOnly(item: ToolbarItem, labels?: "beside" | "below"): boolean;
/** The row policy a Toolbar applies: only a horizontal toolbar collapses; a vertical one stacks and tiles wrap. */
export declare function toolbarOverflow(orientation: "horizontal" | "vertical", overflow: "wrap" | "collapse", labels?: "beside" | "below"): "wrap" | "collapse";
/**
 * Toolbar items that collapsed into More, as DropdownMenu rows: an enabled
 * destination keeps its `href`, an action keeps its `onselect`, and a disabled
 * item stays disabled.
 */
export declare function toolbarMenuItems(items: readonly ToolbarItem[]): ToolbarMenuItem[];
/** Capture focus before a resize removes the item, then transfer it after rendering. */
export declare function toolbarFocusAfterCollapse(root: HTMLElement, hidden: readonly string[]): (() => void) | undefined;
/** A collapsed Toolbar item as a DropdownMenu row. A toggle stays one that is on or off. */
interface ToolbarMenuItem {
    id: string;
    label: string;
    href?: string;
    checked?: boolean;
    disabled?: boolean;
    onselect?: () => void;
}
/** One action or destination revealed by a SpeedDial. */
export type SpeedDialAction = CommandItem;
export {};
