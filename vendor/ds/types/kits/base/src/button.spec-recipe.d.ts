import { type VariantProps } from "./tv";
export declare const buttonSpec: import("tailwind-variants").TVReturnType<{
    variant: {
        primary: "bg-primary border border-transparent text-on-primary";
        secondary: "bg-transparent border border-control-edge text-foreground";
        ghost: "bg-transparent border border-transparent text-ink-muted";
    };
    size: {
        sm: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)] px-[var(--reddb-spatial-inset-sm)] min-h-[var(--reddb-spatial-control-height-sm)] text-caption";
        md: "px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-md)]";
        lg: "px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-lg)]";
    };
}, undefined, "inline-flex flex-row items-center justify-center gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)] rounded-md text-label font-medium", {
    variant: {
        primary: "bg-primary border border-transparent text-on-primary";
        secondary: "bg-transparent border border-control-edge text-foreground";
        ghost: "bg-transparent border border-transparent text-ink-muted";
    };
    size: {
        sm: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)] px-[var(--reddb-spatial-inset-sm)] min-h-[var(--reddb-spatial-control-height-sm)] text-caption";
        md: "px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-md)]";
        lg: "px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-lg)]";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    variant: {
        primary: "bg-primary border border-transparent text-on-primary";
        secondary: "bg-transparent border border-control-edge text-foreground";
        ghost: "bg-transparent border border-transparent text-ink-muted";
    };
    size: {
        sm: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)] px-[var(--reddb-spatial-inset-sm)] min-h-[var(--reddb-spatial-control-height-sm)] text-caption";
        md: "px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-md)]";
        lg: "px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-lg)]";
    };
}, undefined>>;
export type ButtonSpecVariants = VariantProps<typeof buttonSpec>;
export declare const BUTTON_SPEC_VARIANT_OPTIONS: readonly ["primary", "secondary", "ghost"];
export declare const BUTTON_SPEC_SIZE_OPTIONS: readonly ["sm", "md", "lg"];
