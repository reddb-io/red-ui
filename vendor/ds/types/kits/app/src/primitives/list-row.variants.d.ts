import { type VariantProps } from "@reddb-io/design-system/base/recipes";
export declare const listRow: import("tailwind-variants").TVReturnType<{
    size: {
        /** The default: a row you can hit with a thumb. */
        readonly md: {
            readonly root: "gap-[var(--reddb-spatial-gap-lg)] px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-sm)]";
        };
        /** For long lists where the scan matters more than the target. */
        readonly sm: {
            readonly root: "min-h-[var(--reddb-spatial-control-height-md)] gap-[var(--reddb-spatial-gap-md)] px-[var(--reddb-spatial-inset-sm)] py-[var(--reddb-spatial-gap-md)]";
        };
    };
    interactive: {
        readonly true: {
            readonly root: "cursor-pointer transition-none";
        };
        readonly false: {
            readonly root: "";
        };
    };
    selected: {
        /** The row this list is currently about. */
        readonly true: {
            readonly root: "bg-state-selected";
            readonly title: "font-medium text-foreground";
        };
        readonly false: {
            readonly root: "";
        };
    };
}, {
    root: string;
    leading: string;
    text: string;
    title: string;
    description: string;
    trailing: string;
}, undefined, {
    size: {
        /** The default: a row you can hit with a thumb. */
        readonly md: {
            readonly root: "gap-[var(--reddb-spatial-gap-lg)] px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-sm)]";
        };
        /** For long lists where the scan matters more than the target. */
        readonly sm: {
            readonly root: "min-h-[var(--reddb-spatial-control-height-md)] gap-[var(--reddb-spatial-gap-md)] px-[var(--reddb-spatial-inset-sm)] py-[var(--reddb-spatial-gap-md)]";
        };
    };
    interactive: {
        readonly true: {
            readonly root: "cursor-pointer transition-none";
        };
        readonly false: {
            readonly root: "";
        };
    };
    selected: {
        /** The row this list is currently about. */
        readonly true: {
            readonly root: "bg-state-selected";
            readonly title: "font-medium text-foreground";
        };
        readonly false: {
            readonly root: "";
        };
    };
}, {
    root: string;
    leading: string;
    text: string;
    title: string;
    description: string;
    trailing: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        /** The default: a row you can hit with a thumb. */
        readonly md: {
            readonly root: "gap-[var(--reddb-spatial-gap-lg)] px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-sm)]";
        };
        /** For long lists where the scan matters more than the target. */
        readonly sm: {
            readonly root: "min-h-[var(--reddb-spatial-control-height-md)] gap-[var(--reddb-spatial-gap-md)] px-[var(--reddb-spatial-inset-sm)] py-[var(--reddb-spatial-gap-md)]";
        };
    };
    interactive: {
        readonly true: {
            readonly root: "cursor-pointer transition-none";
        };
        readonly false: {
            readonly root: "";
        };
    };
    selected: {
        /** The row this list is currently about. */
        readonly true: {
            readonly root: "bg-state-selected";
            readonly title: "font-medium text-foreground";
        };
        readonly false: {
            readonly root: "";
        };
    };
}, {
    root: string;
    leading: string;
    text: string;
    title: string;
    description: string;
    trailing: string;
}>>;
export type ListRowVariants = VariantProps<typeof listRow>;
export type ListRowSize = NonNullable<ListRowVariants["size"]>;
export declare const LIST_ROW_SIZES: readonly ListRowSize[];
