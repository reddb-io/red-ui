import { type FieldSize } from "@reddb-io/design-system/base/recipes";
/** Where a developer panel stands. */
export interface DeveloperPanelPlace {
    open: boolean;
    maximized: boolean;
    contained: boolean;
    desktopOnly: boolean;
}
/** The classes of a developer panel's parts at `size`, with the caller's own on the root. */
export declare function developerPanelClasses(size: FieldSize, { open, maximized, contained, desktopOnly }: DeveloperPanelPlace, className?: string): {
    root: string;
    resize: string;
    bar: string;
    label: string;
    header: string;
    title: string;
    actions: string;
    control: string;
    contexts: string;
    contextsInner: string;
    contextsHeader: string;
    contextsList: string;
    context: string;
    toolbar: string;
    body: string;
};
/** The step of every control in a panel's header, one below the panel, and of the glyph in its window controls. */
export declare function developerPanelParts(size: FieldSize): {
    controls: "xs" | "sm" | "md" | "lg" | "2xs";
    glyph: "sm" | "md" | "lg";
};
