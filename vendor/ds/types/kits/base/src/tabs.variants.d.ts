import { type ButtonSize } from "./button.variants";
import { type VariantProps } from "./tv";
export interface TabItem {
    value: string;
    label: string;
    disabled?: boolean;
    /**
     * A visible eyebrow heading the run of tabs that share it, such as `Request` and `Response`
     * in a vertical nav. Tabs stay one list in reading order; the label is presentational.
     */
    group?: string;
}
export declare const tabs: import("tailwind-variants").TVReturnType<{
    variant: {
        underline: {};
        text: {
            header: string;
            list: string;
            trigger: string;
        };
    };
    accent: {
        true: {
            trigger: string;
        };
        false: {};
    };
    orientation: {
        horizontal: {};
        vertical: {
            list: string;
            trigger: string;
            content: string;
        };
    };
    size: {
        "3xs": {
            trigger: string;
        };
        "2xs": {
            trigger: string;
        };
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
        xl: {
            trigger: string;
        };
        "2xl": {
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
    group: string;
    content: string;
}, undefined, {
    size: {
        "3xs": {
            list: string;
            trigger: string;
            group: string;
        };
        "2xs": {
            list: string;
            trigger: string;
            group: string;
        };
        xs: {
            list: string;
            trigger: string;
            group: string;
        };
        sm: {
            list: string;
            trigger: string;
            group: string;
        };
        md: {
            list: string;
            trigger: string;
            group: string;
        };
        lg: {
            list: string;
            trigger: string;
            group: string;
        };
        xl: {
            list: string;
            trigger: string;
            group: string;
        };
        "2xl": {
            list: string;
            trigger: string;
            group: string;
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
    variant: {
        underline: {
            trigger: string;
        };
        text: {
            trigger: string;
        };
    };
    orientation: {
        horizontal: {
            list: string;
        };
        vertical: {
            inner: string;
            list: string;
            trigger: string;
            content: string;
        };
    };
}, {
    root: string;
    inner: string;
    header: string;
    list: string;
    trigger: string;
    group: string;
    content: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        "3xs": {
            list: string;
            trigger: string;
            group: string;
        };
        "2xs": {
            list: string;
            trigger: string;
            group: string;
        };
        xs: {
            list: string;
            trigger: string;
            group: string;
        };
        sm: {
            list: string;
            trigger: string;
            group: string;
        };
        md: {
            list: string;
            trigger: string;
            group: string;
        };
        lg: {
            list: string;
            trigger: string;
            group: string;
        };
        xl: {
            list: string;
            trigger: string;
            group: string;
        };
        "2xl": {
            list: string;
            trigger: string;
            group: string;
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
    variant: {
        underline: {
            trigger: string;
        };
        text: {
            trigger: string;
        };
    };
    orientation: {
        horizontal: {
            list: string;
        };
        vertical: {
            inner: string;
            list: string;
            trigger: string;
            content: string;
        };
    };
}, {
    root: string;
    inner: string;
    header: string;
    list: string;
    trigger: string;
    group: string;
    content: string;
}, undefined, {
    size: {
        "3xs": {
            list: string;
            trigger: string;
            group: string;
        };
        "2xs": {
            list: string;
            trigger: string;
            group: string;
        };
        xs: {
            list: string;
            trigger: string;
            group: string;
        };
        sm: {
            list: string;
            trigger: string;
            group: string;
        };
        md: {
            list: string;
            trigger: string;
            group: string;
        };
        lg: {
            list: string;
            trigger: string;
            group: string;
        };
        xl: {
            list: string;
            trigger: string;
            group: string;
        };
        "2xl": {
            list: string;
            trigger: string;
            group: string;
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
    variant: {
        underline: {
            trigger: string;
        };
        text: {
            trigger: string;
        };
    };
    orientation: {
        horizontal: {
            list: string;
        };
        vertical: {
            inner: string;
            list: string;
            trigger: string;
            content: string;
        };
    };
}, {
    root: string;
    inner: string;
    header: string;
    list: string;
    trigger: string;
    group: string;
    content: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        "3xs": {
            list: string;
            trigger: string;
            group: string;
        };
        "2xs": {
            list: string;
            trigger: string;
            group: string;
        };
        xs: {
            list: string;
            trigger: string;
            group: string;
        };
        sm: {
            list: string;
            trigger: string;
            group: string;
        };
        md: {
            list: string;
            trigger: string;
            group: string;
        };
        lg: {
            list: string;
            trigger: string;
            group: string;
        };
        xl: {
            list: string;
            trigger: string;
            group: string;
        };
        "2xl": {
            list: string;
            trigger: string;
            group: string;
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
    variant: {
        underline: {
            trigger: string;
        };
        text: {
            trigger: string;
        };
    };
    orientation: {
        horizontal: {
            list: string;
        };
        vertical: {
            inner: string;
            list: string;
            trigger: string;
            content: string;
        };
    };
}, {
    root: string;
    inner: string;
    header: string;
    list: string;
    trigger: string;
    group: string;
    content: string;
}>>>;
export type TabsVariants = VariantProps<typeof tabs>;
/** A Tabs' size, relative to Density: Button's and the fields' eight steps, `3xs` to `2xl`. */
export type TabsSize = NonNullable<TabsVariants["size"]>;
export declare const TABS_SIZES: readonly ["3xs", "2xs", "xs", "sm", "md", "lg", "xl", "2xl"];
/** How a Tabs draws its selection: `underline` (default) or the quiet `text`. */
export type TabsVariant = NonNullable<TabsVariants["variant"]>;
export declare const TABS_VARIANTS: readonly ["underline", "text"];
/** The Button size a trigger draws on: the same step, since Button draws all eight. */
export declare const tabsButtonSize: (size: TabsSize) => ButtonSize;
