import { type FieldSize } from "@reddb-io/design-system/base/recipes";
/** The classes of a request inspector's parts at `size`. */
export declare function developerRequestInspectorClasses(size: FieldSize): {
    root: string;
    panes: string;
    list: string;
    bar: string;
    rows: string;
    row: string;
    line: string;
    about: string;
    target: string;
    status: string;
    time: string;
    source: string;
    reader: string;
    summary: string;
    address: string;
    actions: string;
    tabs: string;
    tabsInner: string;
    header: string;
    detail: string;
    stack: string;
    code: string;
    heading: string;
    note: string;
    empty: string;
    cell: string;
};
/** The size each component inside takes: every control one step below the inspector, and a status that fits its row. */
export declare function developerRequestInspectorParts(size: FieldSize): {
    controls: "xs" | "sm" | "md" | "lg" | "2xs";
    badge: "xs" | "sm" | "3xs" | "2xs";
    row: "xs" | "sm" | "md" | "lg";
};
