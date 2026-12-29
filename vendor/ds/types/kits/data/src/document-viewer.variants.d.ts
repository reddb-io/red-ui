import { type FieldSize } from "@reddb-io/design-system/base/recipes";
/** The classes of a DocumentViewer's parts at `size`, with the caller's own on the root. */
export declare function documentViewerClasses(size: FieldSize, className?: string): {
    root: string;
    panes: string;
    browser: string;
    search: string;
    list: string;
    option: string;
    name: string;
    subtitle: string;
    none: string;
    header: string;
    title: string;
    tabs: string;
    content: string;
    body: string;
    fields: string;
    field: string;
    key: string;
    text: string;
    raw: string;
    note: string;
};
