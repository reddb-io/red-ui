import type { ListRowSize } from "../../primitives/list-row.variants";
/** Portable ListRow properties shared by native adapters. */
export interface ListRowContract {
    /** The row's primary line. Ignored when a `children` snippet is given. */
    title?: string;
    /** The secondary line under the title. */
    description?: string;
    /** Renders the row as a link to here. */
    href?: string;
    /**
     * Row height and inset, relative to Density: `xs`, `sm` (exactly a one-line table row),
     * `md` (the default) or `lg`.
     */
    size?: ListRowSize;
    /** Mark the row as the one the list is currently about. */
    selected?: boolean;
    /** The row cannot be activated: it keeps its place, half-strength, and ignores the pointer. */
    disabled?: boolean;
    /** Nesting level, from `0`: each level indents the row by one inset, as in a tree. */
    depth?: number;
}
