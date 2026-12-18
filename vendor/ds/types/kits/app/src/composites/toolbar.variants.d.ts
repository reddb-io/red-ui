import { type VariantProps } from "@reddb-io/design-system/base/recipes";
export declare const toolbar: import("tailwind-variants").TVReturnType<{
    appearance: {
        outline: {
            root: string;
        };
        plain: {
            root: string;
        };
    };
    orientation: {
        horizontal: {
            root: string;
        };
        vertical: {
            root: string;
        };
    };
    size: {
        sm: {
            item: string;
        };
        md: {
            item: string;
        };
        lg: {
            item: string;
        };
    };
    overflow: {
        wrap: "";
        collapse: "";
    };
}, {
    root: string;
    item: string;
    icon: string;
    divider: string;
    more: string;
}, undefined, {
    appearance: {
        outline: {
            root: string;
        };
        plain: {
            root: string;
        };
    };
    orientation: {
        horizontal: {
            root: string;
        };
        vertical: {
            root: string;
        };
    };
    size: {
        sm: {
            item: string;
        };
        md: {
            item: string;
        };
        lg: {
            item: string;
        };
    };
    overflow: {
        wrap: "";
        collapse: "";
    };
}, {
    root: string;
    item: string;
    icon: string;
    divider: string;
    more: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    appearance: {
        outline: {
            root: string;
        };
        plain: {
            root: string;
        };
    };
    orientation: {
        horizontal: {
            root: string;
        };
        vertical: {
            root: string;
        };
    };
    size: {
        sm: {
            item: string;
        };
        md: {
            item: string;
        };
        lg: {
            item: string;
        };
    };
    overflow: {
        wrap: "";
        collapse: "";
    };
}, {
    root: string;
    item: string;
    icon: string;
    divider: string;
    more: string;
}>>;
export type ToolbarVariants = VariantProps<typeof toolbar>;
export type ToolbarAppearance = NonNullable<ToolbarVariants["appearance"]>;
export type ToolbarSize = NonNullable<ToolbarVariants["size"]>;
export type ToolbarOverflow = NonNullable<ToolbarVariants["overflow"]>;
