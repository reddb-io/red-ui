import { type VariantProps } from "./tv";
import { type Tone } from "./tone";
/** Every tone an Alert accepts: the shared vocabulary. */
export declare const ALERT_TONES: readonly ["neutral", "info", "success", "warning", "danger"];
export type AlertTone = Tone;
/** Every size an Alert accepts, each relative to Density. `md` is the default. */
export declare const ALERT_SIZES: readonly ["xs", "sm", "md", "lg", "xl"];
export type AlertSize = (typeof ALERT_SIZES)[number];
/** Each tone's surface, edge and ink: Alert's, which Notification shares. */
export declare const ALERT_TONE_CLASSES: Record<Tone, string>;
export declare const alert: import("tailwind-variants").TVReturnType<{
    tone: Record<"neutral" | "info" | "success" | "warning" | "danger", string>;
    size: {
        xs: string;
        sm: string;
        md: string;
        lg: string;
        xl: string;
    };
}, undefined, undefined, {
    size: {
        xs: "px-[var(--reddb-spatial-gap-md)] py-[var(--reddb-spatial-gap-sm)] text-caption";
        sm: "px-[var(--reddb-spatial-inset-sm)] py-[var(--reddb-spatial-gap-md)] text-label";
        md: "px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-sm)] text-body";
        lg: "px-[var(--reddb-spatial-inset-lg)] py-[var(--reddb-spatial-inset-md)] text-body";
        xl: "px-[var(--reddb-spatial-inset-lg)] py-[var(--reddb-spatial-inset-lg)] text-heading font-regular";
    };
}, undefined, import("tailwind-variants").TVReturnType<{
    size: {
        xs: "px-[var(--reddb-spatial-gap-md)] py-[var(--reddb-spatial-gap-sm)] text-caption";
        sm: "px-[var(--reddb-spatial-inset-sm)] py-[var(--reddb-spatial-gap-md)] text-label";
        md: "px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-sm)] text-body";
        lg: "px-[var(--reddb-spatial-inset-lg)] py-[var(--reddb-spatial-inset-md)] text-body";
        xl: "px-[var(--reddb-spatial-inset-lg)] py-[var(--reddb-spatial-inset-lg)] text-heading font-regular";
    };
}, undefined, "rounded-md border border-transparent", {
    size: {
        xs: "px-[var(--reddb-spatial-gap-md)] py-[var(--reddb-spatial-gap-sm)] text-caption";
        sm: "px-[var(--reddb-spatial-inset-sm)] py-[var(--reddb-spatial-gap-md)] text-label";
        md: "px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-sm)] text-body";
        lg: "px-[var(--reddb-spatial-inset-lg)] py-[var(--reddb-spatial-inset-md)] text-body";
        xl: "px-[var(--reddb-spatial-inset-lg)] py-[var(--reddb-spatial-inset-lg)] text-heading font-regular";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: "px-[var(--reddb-spatial-gap-md)] py-[var(--reddb-spatial-gap-sm)] text-caption";
        sm: "px-[var(--reddb-spatial-inset-sm)] py-[var(--reddb-spatial-gap-md)] text-label";
        md: "px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-sm)] text-body";
        lg: "px-[var(--reddb-spatial-inset-lg)] py-[var(--reddb-spatial-inset-md)] text-body";
        xl: "px-[var(--reddb-spatial-inset-lg)] py-[var(--reddb-spatial-inset-lg)] text-heading font-regular";
    };
}, undefined>>>;
export type AlertVariants = VariantProps<typeof alert>;
