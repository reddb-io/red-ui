import { type FieldSize } from "@reddb-io/design-system/base/recipes";
/** A width that follows its value: no overshoot, so it never shows one that was not true. */
export declare const FOLLOWS = "duration-[var(--reddb-motion-slide-duration)] ease-[var(--reddb-spring-gentle)] motion-reduce:transition-none";
/** The classes of an explorer's parts at `size`, with the caller's own on the root. */
export declare function explorerClasses(size: FieldSize, className?: string): {
    root: string;
    toolbar: string;
    command: string;
    content: string;
    list: string;
    row: string;
    detail: string;
    raw: string;
    cell: string;
    value: string;
    coordinateTrack: string;
    coordinateBar: string;
    muted: string;
};
/** The size each component inside an explorer takes. Its controls stand one step below it, as in a panel's bars. */
export declare function explorerParts(size: FieldSize): {
    controls: "xs" | "sm" | "md" | "lg" | "2xs";
    field: "xs" | "sm" | "md" | "lg" | "xl";
    choice: "xs" | "sm" | "md" | "lg" | "xl";
    table: "xs" | "sm" | "md" | "lg" | "xl";
    tree: "xs" | "sm" | "md" | "lg" | "2xs";
    art: "sm" | "md" | "lg";
};
