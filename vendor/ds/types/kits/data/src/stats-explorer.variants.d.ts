import { type FieldSize } from "@reddb-io/design-system/base/recipes";
/** The classes of a StatsExplorer's parts at `size`, with the caller's own on the root. */
export declare function statsExplorerClasses(size: FieldSize, className?: string): {
    root: string;
    toolbar: string;
    command: string;
    muted: string;
    message: string;
    content: string;
    grid: string;
    gauge: string;
    svg: string;
    arc: string;
};
