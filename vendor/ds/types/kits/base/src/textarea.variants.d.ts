import { type VariantProps } from "./tv";
export declare const textarea: import("tailwind-variants").TVReturnType<{
    size: {
        xs: "text-editable-sm";
        sm: "text-editable-sm";
        md: "text-editable-md";
        lg: "text-editable-lg";
        xl: "text-editable-lg";
    };
}, undefined, string, {
    size: {
        xs: "px-[var(--reddb-spatial-gap-md)] py-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-sm)]";
        sm: "px-[var(--reddb-spatial-inset-sm)] py-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-md)]";
        md: "px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-sm)] min-h-[var(--reddb-spatial-control-height-lg)]";
        lg: "px-[var(--reddb-spatial-inset-lg)] py-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-xl)]";
        xl: "px-[var(--reddb-spatial-inset-lg)] py-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-2xl)]";
    };
}, undefined, import("tailwind-variants").TVReturnType<{
    size: {
        xs: "px-[var(--reddb-spatial-gap-md)] py-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-sm)]";
        sm: "px-[var(--reddb-spatial-inset-sm)] py-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-md)]";
        md: "px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-sm)] min-h-[var(--reddb-spatial-control-height-lg)]";
        lg: "px-[var(--reddb-spatial-inset-lg)] py-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-xl)]";
        xl: "px-[var(--reddb-spatial-inset-lg)] py-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-2xl)]";
    };
}, undefined, "flex w-full rounded-md border border-control-edge text-foreground", {
    size: {
        xs: "px-[var(--reddb-spatial-gap-md)] py-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-sm)]";
        sm: "px-[var(--reddb-spatial-inset-sm)] py-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-md)]";
        md: "px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-sm)] min-h-[var(--reddb-spatial-control-height-lg)]";
        lg: "px-[var(--reddb-spatial-inset-lg)] py-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-xl)]";
        xl: "px-[var(--reddb-spatial-inset-lg)] py-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-2xl)]";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: "px-[var(--reddb-spatial-gap-md)] py-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-sm)]";
        sm: "px-[var(--reddb-spatial-inset-sm)] py-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-md)]";
        md: "px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-sm)] min-h-[var(--reddb-spatial-control-height-lg)]";
        lg: "px-[var(--reddb-spatial-inset-lg)] py-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-xl)]";
        xl: "px-[var(--reddb-spatial-inset-lg)] py-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-2xl)]";
    };
}, undefined>>>;
export type TextareaVariants = VariantProps<typeof textarea>;
export type TextareaSize = NonNullable<TextareaVariants["size"]>;
export declare const TEXTAREA_SIZES: readonly ["xs", "sm", "md", "lg", "xl"];
