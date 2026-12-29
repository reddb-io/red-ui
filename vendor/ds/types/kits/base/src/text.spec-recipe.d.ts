import { type VariantProps } from "./tv";
export declare const textSpec: import("tailwind-variants").TVReturnType<{
    role: {
        body: "text-body";
        label: "text-label";
        code: "text-code";
        caption: "text-caption";
    };
    ink: {
        default: "text-foreground";
        muted: "text-ink-muted";
        hint: "text-ink-hint";
    };
}, undefined, "", {
    role: {
        body: "text-body";
        label: "text-label";
        code: "text-code";
        caption: "text-caption";
    };
    ink: {
        default: "text-foreground";
        muted: "text-ink-muted";
        hint: "text-ink-hint";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    role: {
        body: "text-body";
        label: "text-label";
        code: "text-code";
        caption: "text-caption";
    };
    ink: {
        default: "text-foreground";
        muted: "text-ink-muted";
        hint: "text-ink-hint";
    };
}, undefined>>;
export type TextSpecVariants = VariantProps<typeof textSpec>;
export declare const TEXT_SPEC_ROLE_OPTIONS: readonly ["body", "label", "code", "caption"];
export declare const TEXT_SPEC_INK_OPTIONS: readonly ["default", "muted", "hint"];
