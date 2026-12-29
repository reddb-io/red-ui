import { type VariantProps } from "./tv";
export declare const input: import("tailwind-variants").TVReturnType<{
    variant: {
        outline: "bg-background";
        filled: "bg-muted hover:border-control-edge focus-visible:border-control-edge";
    };
    size: {
        "3xs": "h-[var(--reddb-spatial-control-height-3xs)] text-editable-sm";
        "2xs": "h-[var(--reddb-spatial-control-height-2xs)] text-editable-sm";
        xs: "h-[var(--reddb-spatial-control-height-xs)] text-editable-sm";
        sm: "h-[var(--reddb-spatial-control-height-sm)] text-editable-sm";
        md: "h-[var(--reddb-spatial-control-height-md)] text-editable-md";
        lg: "h-[var(--reddb-spatial-control-height-lg)] text-editable-lg";
        xl: "h-[var(--reddb-spatial-control-height-xl)] text-editable-lg";
        "2xl": "h-[var(--reddb-spatial-control-height-2xl)] text-editable-lg";
    };
    mono: {
        true: "font-code";
        false: "";
    };
    flush: {
        true: "-mx-px hover:border-control-edge focus-visible:border-control-edge";
        false: "";
    };
}, undefined, string, {
    size: {
        "3xs": "px-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-3xs)]";
        "2xs": "px-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-2xs)]";
        xs: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-xs)]";
        sm: "px-[var(--reddb-spatial-inset-sm)] min-h-[var(--reddb-spatial-control-height-sm)]";
        md: "px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-md)]";
        lg: "px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-lg)]";
        xl: "px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-xl)]";
        "2xl": "px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-2xl)]";
    };
    variant: {
        outline: "";
        filled: "bg-muted border border-control-edge-subtle";
    };
    flush: {
        false: "";
        true: "";
    };
}, undefined, import("tailwind-variants").TVReturnType<{
    size: {
        "3xs": "px-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-3xs)]";
        "2xs": "px-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-2xs)]";
        xs: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-xs)]";
        sm: "px-[var(--reddb-spatial-inset-sm)] min-h-[var(--reddb-spatial-control-height-sm)]";
        md: "px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-md)]";
        lg: "px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-lg)]";
        xl: "px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-xl)]";
        "2xl": "px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-2xl)]";
    };
    variant: {
        outline: "";
        filled: "bg-muted border border-control-edge-subtle";
    };
    flush: {
        false: "";
        true: "";
    };
}, undefined, "flex items-center w-full rounded-md border border-control-edge", {
    size: {
        "3xs": "px-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-3xs)]";
        "2xs": "px-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-2xs)]";
        xs: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-xs)]";
        sm: "px-[var(--reddb-spatial-inset-sm)] min-h-[var(--reddb-spatial-control-height-sm)]";
        md: "px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-md)]";
        lg: "px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-lg)]";
        xl: "px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-xl)]";
        "2xl": "px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-2xl)]";
    };
    variant: {
        outline: "";
        filled: "bg-muted border border-control-edge-subtle";
    };
    flush: {
        false: "";
        true: "";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        "3xs": "px-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-3xs)]";
        "2xs": "px-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-2xs)]";
        xs: "px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-xs)]";
        sm: "px-[var(--reddb-spatial-inset-sm)] min-h-[var(--reddb-spatial-control-height-sm)]";
        md: "px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-md)]";
        lg: "px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-lg)]";
        xl: "px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-xl)]";
        "2xl": "px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-2xl)]";
    };
    variant: {
        outline: "";
        filled: "bg-muted border border-control-edge-subtle";
    };
    flush: {
        false: "";
        true: "";
    };
}, undefined>>>;
export type InputVariants = VariantProps<typeof input>;
export type InputSize = NonNullable<InputVariants["size"]>;
export type InputVariant = NonNullable<InputVariants["variant"]>;
export declare const INPUT_VARIANTS: readonly ["outline", "filled"];
export declare const INPUT_SIZES: readonly ["3xs", "2xs", "xs", "sm", "md", "lg", "xl", "2xl"];
