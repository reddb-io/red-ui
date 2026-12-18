import { type VariantProps } from "./tv";
export declare const controlGroupSpec: import("tailwind-variants").TVReturnType<{
    orientation: {
        horizontal: "flex-row flex-wrap items-center";
        vertical: "flex-col items-stretch";
    };
}, undefined, "flex gap-[var(--reddb-spatial-gap-sm)] min-w-0", {
    orientation: {
        horizontal: "flex-row flex-wrap items-center";
        vertical: "flex-col items-stretch";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    orientation: {
        horizontal: "flex-row flex-wrap items-center";
        vertical: "flex-col items-stretch";
    };
}, undefined>>;
export type ControlGroupSpecVariants = VariantProps<typeof controlGroupSpec>;
export declare const CONTROL_GROUP_SPEC_ORIENTATION_OPTIONS: readonly ["horizontal", "vertical"];
