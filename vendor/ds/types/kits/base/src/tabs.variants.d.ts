import { type VariantProps } from "./tv";
export interface TabItem {
    value: string;
    label: string;
    disabled?: boolean;
}
export declare const tabs: import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            trigger: string;
        };
        sm: {
            trigger: string;
        };
        md: {
            trigger: string;
        };
        lg: {
            trigger: string;
        };
    };
    overflow: {
        wrap: {};
        scroll: {
            list: string;
            trigger: string;
        };
    };
}, {
    root: string;
    inner: string;
    header: string;
    list: string;
    trigger: string;
    content: string;
}, undefined, {
    size: {
        xs: {
            list: string;
            trigger: string;
        };
        sm: {
            list: string;
            trigger: string;
        };
        md: {
            list: string;
            trigger: string;
        };
        lg: {
            list: string;
            trigger: string;
        };
    };
    fill: {
        true: {
            root: string;
            inner: string;
            content: string;
        };
        false: {};
    };
}, {
    root: string;
    inner: string;
    header: string;
    list: string;
    trigger: string;
    content: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            list: string;
            trigger: string;
        };
        sm: {
            list: string;
            trigger: string;
        };
        md: {
            list: string;
            trigger: string;
        };
        lg: {
            list: string;
            trigger: string;
        };
    };
    fill: {
        true: {
            root: string;
            inner: string;
            content: string;
        };
        false: {};
    };
}, {
    root: string;
    inner: string;
    header: string;
    list: string;
    trigger: string;
    content: string;
}, undefined, {
    size: {
        xs: {
            list: string;
            trigger: string;
        };
        sm: {
            list: string;
            trigger: string;
        };
        md: {
            list: string;
            trigger: string;
        };
        lg: {
            list: string;
            trigger: string;
        };
    };
    fill: {
        true: {
            root: string;
            inner: string;
            content: string;
        };
        false: {};
    };
}, {
    root: string;
    inner: string;
    header: string;
    list: string;
    trigger: string;
    content: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            list: string;
            trigger: string;
        };
        sm: {
            list: string;
            trigger: string;
        };
        md: {
            list: string;
            trigger: string;
        };
        lg: {
            list: string;
            trigger: string;
        };
    };
    fill: {
        true: {
            root: string;
            inner: string;
            content: string;
        };
        false: {};
    };
}, {
    root: string;
    inner: string;
    header: string;
    list: string;
    trigger: string;
    content: string;
}>>>;
export type TabsVariants = VariantProps<typeof tabs>;
/** A Tabs' size, relative to Density: `xs` for a dense tool strip, then Button's and the fields' `sm | md | lg`. */
export type TabsSize = NonNullable<TabsVariants["size"]>;
export declare const TABS_SIZES: readonly ["xs", "sm", "md", "lg"];
/** The Button size a trigger draws on; `xs` takes `sm` and the Spec narrows it. */
export declare const tabsButtonSize: (size: TabsSize) => "sm" | "md" | "lg";
