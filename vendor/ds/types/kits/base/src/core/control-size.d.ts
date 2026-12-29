export declare const CONTROL_SIZES: readonly ["3xs", "2xs", "xs", "sm", "md", "lg", "xl", "2xl"];
export type ControlSize = (typeof CONTROL_SIZES)[number];
/** The three steps a control without the full scale draws: `sm`, `md` and `lg`. */
export type CoreControlSize = "sm" | "md" | "lg";
/**
 * A group's step on a control that draws only `sm`–`lg`, or `xs`–`lg` when
 * `smallest` is `"xs"`: smaller steps take the smallest, larger take `lg`.
 */
export declare function coreControlSize(size: ControlSize): CoreControlSize;
export declare function coreControlSize(size: ControlSize, smallest: "xs"): CoreControlSize | "xs";
/** A group's step on a control that draws `xs` to `xl` (Textarea): smaller steps take `xs`, larger take `xl`. */
export declare function fieldControlSize(size: ControlSize): FieldSize;
/** The context key both adapters use to provide a group's size. */
export declare const CONTROL_SIZE_CONTEXT: unique symbol;
/** A control's size: its own, else its group's, else `md`. A field's own size may be `xs`, below the group scale. */
export declare function resolveControlSize<Own extends string = ControlSize>(own?: Own, group?: ControlSize, fallback?: ControlSize): Own | ControlSize;
/**
 * A pager's size: its own, else its group's. It is quieter than the Buttons beside it, so an
 * `md` group draws it at `sm`, the default.
 */
export declare function resolvePagerSize(own?: ControlSize, group?: ControlSize): ControlSize;
/** The five steps a choice draws: Checkbox, Switch, RadioGroup and Slider. */
export declare const CHOICE_SIZES: readonly ["xs", "sm", "md", "lg", "xl"];
export type ChoiceSize = (typeof CHOICE_SIZES)[number];
/**
 * A choice's size: its own, else the one that sits with its group's controls. A mark is quieter
 * than the Buttons and fields beside it, so `sm` and `md` groups draw it at `sm`, the default.
 */
export declare function resolveChoiceSize(own?: ChoiceSize, group?: ControlSize): ChoiceSize;
/** The five steps of the text around a control: Field and Fieldset. */
export declare const FIELD_SIZES: readonly ["xs", "sm", "md", "lg", "xl"];
export type FieldSize = (typeof FIELD_SIZES)[number];
/** A Field's or a Fieldset's size: its own, else its group's; `sm` and `md` groups read at `md`, the default. */
export declare function resolveFieldSize(own?: FieldSize, group?: ControlSize): FieldSize;
/** The text around a control of each size: `sm` and `md` controls sit under an `md` label. */
export declare function fieldTextSize(size: ControlSize): FieldSize;
/**
 * The Button step of a section's header (Accordion, Disclosure): one step quieter than the
 * section's size, so an `md` section opens under an `sm` header.
 */
export declare const HEADER_CONTROL_SIZES: {
    readonly xs: "2xs";
    readonly sm: "xs";
    readonly md: "sm";
    readonly lg: "md";
    readonly xl: "lg";
};
/** The text beside a choice of each size. */
export declare const CHOICE_FIELD_SIZES: {
    readonly xs: "xs";
    readonly sm: "md";
    readonly md: "lg";
    readonly lg: "xl";
    readonly xl: "xl";
};
/** The Button step a field part draws on: an `xs` field's Button is `sm`, narrowed by the field's own classes. */
export declare function buttonStep(size: ControlSize | "xs"): ControlSize;
