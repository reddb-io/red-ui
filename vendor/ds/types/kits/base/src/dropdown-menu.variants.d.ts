import { type VariantProps } from "./tv";
export declare const dropdownMenu: import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            item: string;
        };
        sm: {
            item: string;
        };
        md: {
            item: string;
        };
        lg: {
            item: string;
        };
        xl: {
            item: string;
        };
    };
}, {
    content: string;
    group: string;
    heading: string;
    separator: string;
    item: string;
    icon: string;
    label: string;
    shortcut: string;
    check: string;
}, undefined, {
    size: {
        xs: {
            item: string;
        };
        sm: {
            item: string;
        };
        md: {
            item: string;
        };
        lg: {
            item: string;
        };
        xl: {
            item: string;
        };
    };
}, {
    content: string;
    item: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            item: string;
        };
        sm: {
            item: string;
        };
        md: {
            item: string;
        };
        lg: {
            item: string;
        };
        xl: {
            item: string;
        };
    };
}, {
    content: string;
    item: string;
}, undefined, {
    size: {
        xs: {
            item: string;
        };
        sm: {
            item: string;
        };
        md: {
            item: string;
        };
        lg: {
            item: string;
        };
        xl: {
            item: string;
        };
    };
}, {
    content: string;
    item: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            item: string;
        };
        sm: {
            item: string;
        };
        md: {
            item: string;
        };
        lg: {
            item: string;
        };
        xl: {
            item: string;
        };
    };
}, {
    content: string;
    item: string;
}>>>;
export type DropdownMenuVariants = VariantProps<typeof dropdownMenu>;
export type DropdownMenuSize = NonNullable<DropdownMenuVariants["size"]>;
export declare const DROPDOWN_MENU_SIZES: readonly ["xs", "sm", "md", "lg", "xl"];
