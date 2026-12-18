export declare const CONTROL_SIZES: readonly ["sm", "md", "lg"];
export type ControlSize = (typeof CONTROL_SIZES)[number];
/** The context key both adapters use to provide a group's size. */
export declare const CONTROL_SIZE_CONTEXT: unique symbol;
/** A control's size: its own, else its group's, else `md`. A field's own size may be `xs`, below the group scale. */
export declare function resolveControlSize<Own extends string = ControlSize>(own?: Own, group?: ControlSize, fallback?: ControlSize): Own | ControlSize;
/** The Button step a field part draws on: an `xs` field's Button is `sm`, narrowed by the field's own classes. */
export declare function buttonStep(size: ControlSize | "xs"): ControlSize;
