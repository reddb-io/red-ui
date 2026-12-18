import { type VariantProps } from "./tv";
export declare const tabsSpec: import("tailwind-variants").TVReturnType<{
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
}>>;
export type TabsSpecVariants = VariantProps<typeof tabsSpec>;
export declare const TABS_SPEC_SIZE_OPTIONS: readonly ["xs", "sm", "md", "lg"];
