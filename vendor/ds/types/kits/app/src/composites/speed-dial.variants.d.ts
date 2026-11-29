import { type VariantProps } from "tailwind-variants";
export declare const speedDial: import("tailwind-variants").TVReturnType<{
    size: {
        sm: {};
        md: {};
        lg: {};
    };
}, {
    content: string;
    action: string;
}, undefined, {
    size: {
        sm: {};
        md: {};
        lg: {};
    };
}, {
    content: string;
    action: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        sm: {};
        md: {};
        lg: {};
    };
}, {
    content: string;
    action: string;
}>>;
export type SpeedDialVariants = VariantProps<typeof speedDial>;
export type SpeedDialSize = NonNullable<SpeedDialVariants["size"]>;
