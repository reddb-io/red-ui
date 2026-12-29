import { type VariantProps } from "./tv";
export declare const numberTicker: import("tailwind-variants").TVReturnType<{} | {
    family: {
        code: import("tailwind-variants").ClassValue | {
            base?: import("tailwind-variants").ClassValue;
        };
        inherit: import("tailwind-variants").ClassValue | {
            base?: import("tailwind-variants").ClassValue;
        };
    };
}, undefined, "whitespace-nowrap", {
    family: {
        code: "font-code";
        inherit: "";
    };
}, undefined, import("tailwind-variants").TVReturnType<{
    family: {
        code: "font-code";
        inherit: "";
    };
}, undefined, "numeric", {
    family: {
        code: "font-code";
        inherit: "";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    family: {
        code: "font-code";
        inherit: "";
    };
}, undefined>>>;
export type NumberTickerVariants = VariantProps<typeof numberTicker>;
