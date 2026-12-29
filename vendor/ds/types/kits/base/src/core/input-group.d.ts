/** The sizes of an InputGroup and its parts, each relative to Density. */
export declare const INPUT_GROUP_SIZES: readonly ["xs", "sm", "md", "lg", "xl"];
export type InputGroupSize = (typeof INPUT_GROUP_SIZES)[number];
/** The context key both adapters use to provide the nearest group. */
export declare const INPUT_GROUP_CONTEXT: unique symbol;
/** What a part reads from its group: the size and the classes for its kind. */
export interface InputGroupContext {
    /** The size every part takes unless it names its own. */
    readonly size: InputGroupSize;
    /** Whether the field writes in the Code role's family unless it names its own `mono`. */
    readonly mono: boolean;
    /** Classes for a leading Select. */
    readonly addon: string;
    /** Classes for the Input that takes the rest of the row. */
    readonly field: string;
    /** Classes for a trailing Button. */
    readonly action: string;
}
/** Merges the group's part classes before the caller's own. */
export declare function groupPartClass(part: string | undefined, own: string | undefined): string | undefined;
