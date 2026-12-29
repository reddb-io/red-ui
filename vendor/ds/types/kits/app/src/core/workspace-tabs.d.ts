export interface WorkspaceTab {
    /** Stable application-owned identity. */
    id: string;
    /** Visible tab name. */
    label: string;
    /** Native destination. NavigationScope may intercept owned, unmodified clicks. */
    href?: string;
    /** Whether the application accepts close requests. */
    closable?: boolean;
    /** Caller-observed unsaved changes, independent of execution. */
    dirty?: boolean;
    /** Caller-observed operation in progress. */
    busy?: boolean;
    /** Prevent selection and closing. */
    disabled?: boolean;
}
/** The tab row's sizes, from its Component Spec. */
export type WorkspaceTabsSize = "xs" | "sm" | "md" | "lg" | "xl";
/**
 * The Button size of a tab's close cell and the new-document action: a step below the
 * tab, so the button and the cell's 2px rail fit in the row.
 */
export declare function workspaceTabsControlSize(size?: WorkspaceTabsSize): "2xs" | "xs" | "sm" | "md" | "lg";
export declare function workspaceTabs(items: readonly WorkspaceTab[]): readonly WorkspaceTab[];
export declare function workspaceSelection(items: readonly WorkspaceTab[], selected?: string | null): string;
/** Restore focus only when removing the workspace control that owned it. */
export declare function mountWorkspaceFocus(root: HTMLElement): {
    sync(items: readonly WorkspaceTab[], selected: string): void;
    destroy(): void;
};
