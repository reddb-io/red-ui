import { type VariantProps } from "./tv";
declare const SIZE: {
    readonly "3xs": "font-medium leading-tight";
    readonly "2xs": "font-medium leading-tight";
    readonly xs: "font-medium leading-tight";
    readonly sm: "font-medium leading-tight";
    readonly md: "leading-tight";
    readonly lg: "leading-tight";
    readonly xl: "leading-tight";
    readonly "2xl": "leading-tight";
};
export declare const button: import("tailwind-variants").TVReturnType<{
    size: {
        readonly "3xs": "font-medium leading-tight";
        readonly "2xs": "font-medium leading-tight";
        readonly xs: "font-medium leading-tight";
        readonly sm: "font-medium leading-tight";
        readonly md: "leading-tight";
        readonly lg: "leading-tight";
        readonly xl: "leading-tight";
        readonly "2xl": "leading-tight";
    };
    variant: {
        /** The affirmative action of a view — at most one per view. */
        readonly primary: "reddb-sheen";
        /** Everything else that is still an action: outlined, not filled. */
        readonly secondary: "reddb-sheen hover:border-foreground hover:bg-state-hover";
        /**
         * A compact command with a quiet body ("+ Collection", "Copy", "Save"): the
         * faintest fill and the subtle edge at rest, the control edge and the hover
         * fill under a pointer. The quiet default for a small Button (quiet-defaults).
         */
        readonly soft: "hover:border-control-edge hover:bg-state-hover active:bg-state-pressed [&[aria-haspopup][aria-expanded=true]]:bg-state-open";
        /**
         * An action that should not compete for attention. It is the quiet-control
         * contract (quiet-control.variants.ts, wave 6A): transparent at rest, the
         * quiet fill on hover, the stronger one pressed or holding a popup open.
         */
        readonly ghost: "hover:text-foreground hover:bg-state-hover active:bg-state-pressed [&[aria-haspopup][aria-expanded=true]]:bg-state-open";
        /**
         * The quietest action, a bare label for dense inline actions (an xs "Copy" or
         * "+ add"): no fill and no edge at rest or under a pointer, only a minimal
         * inline inset. Hover and press strengthen the ink alone and the label does
         * not move; focus keeps the ring and the hit area keeps the target floor.
         */
        readonly text: "hover:text-foreground active:text-foreground aria-expanded:text-foreground hover:translate-y-0 active:scale-100";
    };
    tone: {
        readonly neutral: "";
        readonly info: "";
        readonly success: "";
        readonly warning: "";
        readonly danger: "";
    };
    block: {
        /** Fills its column — a form's submit, a drawer's confirm, a mobile action. */
        readonly true: "w-full";
        /** The default: as wide as what it says. */
        readonly false: "";
    };
}, undefined, string, {
    size: {
        "3xs": "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)] px-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-3xs)] text-caption";
        "2xs": "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)] px-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-2xs)] text-caption";
        xs: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)] px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-xs)] text-caption";
        sm: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)] px-[var(--reddb-spatial-inset-sm)] min-h-[var(--reddb-spatial-control-height-sm)] text-caption";
        md: "px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-md)]";
        lg: "px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-lg)]";
        xl: "px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-xl)]";
        "2xl": "px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-2xl)]";
    };
    variant: {
        primary: "bg-primary border border-transparent text-on-primary";
        secondary: "bg-transparent border border-control-edge text-foreground";
        soft: "bg-state-subtle border border-control-edge-subtle text-foreground";
        ghost: "bg-transparent border border-transparent text-ink-muted";
        text: "px-[var(--reddb-spatial-gap-sm)] bg-transparent border border-transparent text-ink-muted";
    };
}, undefined, import("tailwind-variants").TVReturnType<{
    size: {
        "3xs": "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)] px-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-3xs)] text-caption";
        "2xs": "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)] px-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-2xs)] text-caption";
        xs: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)] px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-xs)] text-caption";
        sm: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)] px-[var(--reddb-spatial-inset-sm)] min-h-[var(--reddb-spatial-control-height-sm)] text-caption";
        md: "px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-md)]";
        lg: "px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-lg)]";
        xl: "px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-xl)]";
        "2xl": "px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-2xl)]";
    };
    variant: {
        primary: "bg-primary border border-transparent text-on-primary";
        secondary: "bg-transparent border border-control-edge text-foreground";
        soft: "bg-state-subtle border border-control-edge-subtle text-foreground";
        ghost: "bg-transparent border border-transparent text-ink-muted";
        text: "px-[var(--reddb-spatial-gap-sm)] bg-transparent border border-transparent text-ink-muted";
    };
}, undefined, "inline-flex flex-row items-center justify-center gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-label-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-label-glyph-gap)] rounded-md text-label font-medium", {
    size: {
        "3xs": "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)] px-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-3xs)] text-caption";
        "2xs": "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)] px-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-2xs)] text-caption";
        xs: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)] px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-xs)] text-caption";
        sm: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)] px-[var(--reddb-spatial-inset-sm)] min-h-[var(--reddb-spatial-control-height-sm)] text-caption";
        md: "px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-md)]";
        lg: "px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-lg)]";
        xl: "px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-xl)]";
        "2xl": "px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-2xl)]";
    };
    variant: {
        primary: "bg-primary border border-transparent text-on-primary";
        secondary: "bg-transparent border border-control-edge text-foreground";
        soft: "bg-state-subtle border border-control-edge-subtle text-foreground";
        ghost: "bg-transparent border border-transparent text-ink-muted";
        text: "px-[var(--reddb-spatial-gap-sm)] bg-transparent border border-transparent text-ink-muted";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        "3xs": "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)] px-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-3xs)] text-caption";
        "2xs": "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)] px-[var(--reddb-spatial-gap-sm)] min-h-[var(--reddb-spatial-control-height-2xs)] text-caption";
        xs: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)] px-[var(--reddb-spatial-gap-md)] min-h-[var(--reddb-spatial-control-height-xs)] text-caption";
        sm: "gap-[var(--reddb-glyph-gap)] [--reddb-glyph-size:var(--reddb-type-caption-glyph-size)] [--reddb-glyph-gap:var(--reddb-type-caption-glyph-gap)] px-[var(--reddb-spatial-inset-sm)] min-h-[var(--reddb-spatial-control-height-sm)] text-caption";
        md: "px-[var(--reddb-spatial-inset-md)] min-h-[var(--reddb-spatial-control-height-md)]";
        lg: "px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-lg)]";
        xl: "px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-xl)]";
        "2xl": "px-[var(--reddb-spatial-inset-lg)] min-h-[var(--reddb-spatial-control-height-2xl)]";
    };
    variant: {
        primary: "bg-primary border border-transparent text-on-primary";
        secondary: "bg-transparent border border-control-edge text-foreground";
        soft: "bg-state-subtle border border-control-edge-subtle text-foreground";
        ghost: "bg-transparent border border-transparent text-ink-muted";
        text: "px-[var(--reddb-spatial-gap-sm)] bg-transparent border border-transparent text-ink-muted";
    };
}, undefined>>>;
/**
 * Merged over a Button that is a tab, a menu, nav or rail item, or a segment:
 * it stays where it is under a pointer, so a row of them never jumps away
 * from the one being reached for. It still squashes when pressed, and keeps
 * the press's hit reach. Only Buttons, IconButtons and interactive Cards lift.
 * `reddb-lift-none` displaces `reddb-lift-reach` in the shared merger
 * (type-roles.ts), so the still control gets no hover hit area below it.
 */
export declare const BUTTON_STILL = "hover:translate-none reddb-lift-none";
/**
 * The loading indicator, inheriting the Button variant's current colour. It
 * sits beside the label, so it takes the label's glyph size, the
 * size a leading `Icon size="text"` takes: the two match at every Density
 * stop and type scale.
 */
export declare const buttonSpinner: import("tailwind-variants").TVReturnType<{
    size: Record<keyof typeof SIZE, {
        root: string;
    }>;
}, {
    root: string;
    track: string;
    head: string;
}, undefined, {
    size: Record<keyof typeof SIZE, {
        root: string;
    }>;
}, {
    root: string;
    track: string;
    head: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: Record<keyof typeof SIZE, {
        root: string;
    }>;
}, {
    root: string;
    track: string;
    head: string;
}>>;
/**
 * The check a `done` Button leads with, in the spinner's or icon's place. It
 * pops in place on the motion level's pop spring, bouncing visibly at
 * expressive and playful, while its stroke draws from the corner. Calm and
 * reduced motion settle in 0ms, so the check simply appears.
 */
export declare const buttonDone: import("tailwind-variants").TVReturnType<{} | {} | {}, undefined, string, {} | {}, undefined, import("tailwind-variants").TVReturnTypeLike<unknown, undefined>>;
export type ButtonVariants = VariantProps<typeof button>;
export type ButtonVariant = NonNullable<ButtonVariants["variant"]>;
export type ButtonTone = NonNullable<ButtonVariants["tone"]>;
export type ButtonSize = NonNullable<ButtonVariants["size"]>;
export declare const BUTTON_VARIANTS: readonly ButtonVariant[];
export declare const BUTTON_TONES: readonly ButtonTone[];
export declare const BUTTON_SIZES: readonly ButtonSize[];
export {};
