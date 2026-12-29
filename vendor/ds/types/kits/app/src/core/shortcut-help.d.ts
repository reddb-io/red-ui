export interface ShortcutCommand {
    /** Stable identity within its group. */
    id: string;
    /** Visible purpose of the command. */
    label: string;
    /** Ordered keys of one chord, supplied for the application's platform. */
    keys: readonly string[];
}
export interface ShortcutGroup {
    /** Unique group identity. */
    id: string;
    /** Context in which these commands apply. */
    label: string;
    /** Optional context explanation. */
    description?: string;
    /** Displayed commands; this component registers no keyboard handlers. */
    items: readonly ShortcutCommand[];
}
/** One command among every group's, for telling which ones joined. */
export declare function shortcutKey(group: ShortcutGroup, command: ShortcutCommand): string;
/** The commands on screen, in order: none while the reference is closed, so opening it is a first look. */
export declare function shownShortcuts(groups: readonly ShortcutGroup[], open: boolean): string[];
export declare function shortcutGroups(groups: readonly ShortcutGroup[]): ShortcutGroup[];
