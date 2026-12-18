import { type VariantProps } from "./tv";
export declare const button: import("tailwind-variants").TVReturnType<{
    variant: {
        /** The affirmative action of a view — at most one per view. */
        readonly primary: "reddb-sheen";
        /** Everything else that is still an action: outlined, not filled. */
        readonly secondary: "reddb-sheen hover:border-foreground hover:bg-state-hover";
        /**
         * An action that should not compete for attention. It is the quiet-control
         * contract (quiet-control.variants.ts, wave 6A): transparent at rest, the
         * quiet fill on hover, the stronger one pressed or holding a popup open.
         */
        readonly ghost: "hover:text-foreground hover:bg-state-hover active:bg-state-pressed [&[aria-haspopup][aria-expanded=true]]:bg-state-open";
    };
    tone: {
        readonly neutral: "";
        readonly info: "";
        readonly success: "";
        readonly warning: "";
        readonly danger: "";
    };
    size: {
        readonly sm: "font-medium leading-tight";
        readonly md: "leading-tight";
        readonly lg: "leading-tight";
    };
    block: {
        /** Fills its column — a form's submit, a drawer's confirm, a mobile action. */
        readonly true: "w-full";
        /** The default: as wide as what it says. */
        readonly false: "";
    };
}, undefined, string, {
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
}, undefined, import("tailwind-variants").TVReturnType<{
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
}, undefined>>>;
/**
 * The loading indicator, inheriting the Button variant's current colour. It
 * sits beside the label, so it takes the label's glyph size, the
 * size a leading `Icon size="text"` takes: the two match at every Density
 * stop and type scale.
 */
export declare const buttonSpinner: import("tailwind-variants").TVReturnType<{
    size: {
        sm: {
            root: string;
        };
        md: {
            root: string;
        };
        lg: {
            root: string;
        };
    };
}, {
    root: string;
    track: string;
    head: string;
}, undefined, {
    size: {
        sm: {
            root: string;
        };
        md: {
            root: string;
        };
        lg: {
            root: string;
        };
    };
}, {
    root: string;
    track: string;
    head: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        sm: {
            root: string;
        };
        md: {
            root: string;
        };
        lg: {
            root: string;
        };
    };
}, {
    root: string;
    track: string;
    head: string;
}>>;
export type ButtonVariants = VariantProps<typeof button>;
export type ButtonVariant = NonNullable<ButtonVariants["variant"]>;
export type ButtonTone = NonNullable<ButtonVariants["tone"]>;
export type ButtonSize = NonNullable<ButtonVariants["size"]>;
export declare const BUTTON_VARIANTS: readonly ButtonVariant[];
export declare const BUTTON_TONES: readonly ButtonTone[];
export declare const BUTTON_SIZES: readonly ButtonSize[];
