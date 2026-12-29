import { type DialogSize } from "./dialog.variants";
import { type VariantProps } from "./tv";
/** Dialog appearance narrowed for a focused destructive decision. */
export declare const alertDialog: import("tailwind-variants").TVReturnType<{
    size: Record<DialogSize, string>;
}, undefined, string, {} | {} | {} | {} | ({} & {}) | ({} & {}), undefined, import("tailwind-variants").TVReturnType<{} | {} | {}, undefined, "gap-[var(--reddb-spatial-gap-lg)] p-[var(--reddb-spatial-inset-lg)] rounded-lg bg-elevation-overlay-surface border border-elevation-overlay-border text-foreground text-body", {} | {}, undefined, import("tailwind-variants").TVReturnTypeLike<unknown, undefined>>>;
/** Token-backed arrangement for the canonical decision controls; the Dialog Spec's root gap spaces it from the body. */
export declare const alertDialogActions: import("tailwind-variants").TVReturnType<{} | {} | {}, undefined, "flex flex-wrap justify-end gap-[var(--reddb-spatial-gap-md)]", {} | {}, undefined, import("tailwind-variants").TVReturnTypeLike<unknown, undefined>>;
export type AlertDialogVariants = VariantProps<typeof alertDialog>;
