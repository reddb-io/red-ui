import { type VariantProps } from "./tv";
export declare const text: import("tailwind-variants").TVReturnType<{} | {
    role: {
        body: import("tailwind-variants").ClassValue | {};
        label: import("tailwind-variants").ClassValue | {};
        code: import("tailwind-variants").ClassValue | {};
        caption: import("tailwind-variants").ClassValue | {};
    };
    ink: {
        default: import("tailwind-variants").ClassValue | {};
        muted: import("tailwind-variants").ClassValue | {};
    };
}, undefined, undefined, {
    role: {
        body: "text-body";
        label: "text-label";
        code: "text-code";
        caption: "text-caption";
    };
    ink: {
        default: "text-foreground";
        muted: "text-ink-muted";
    };
}, undefined, import("tailwind-variants").TVReturnType<{
    role: {
        body: "text-body";
        label: "text-label";
        code: "text-code";
        caption: "text-caption";
    };
    ink: {
        default: "text-foreground";
        muted: "text-ink-muted";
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
    };
}, undefined>>>;
export type TextVariants = VariantProps<typeof text>;
export type TextRole = NonNullable<TextVariants["role"]>;
export type TextInk = NonNullable<TextVariants["ink"]>;
export declare const TEXT_ROLES: readonly TextRole[];
export declare const TEXT_INKS: readonly TextInk[];
/** The elements Text may render: block copy, an inline run, or fine print. */
export declare const TEXT_ELEMENTS: readonly ["p", "span", "div", "small"];
export type TextElement = (typeof TEXT_ELEMENTS)[number];
/** A caption supports what it sits under, so it reads muted unless told otherwise. */
export declare function defaultTextInk(role: TextRole): TextInk;
