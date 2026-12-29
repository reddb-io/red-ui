/** The Spec owns the column, the sizes, the type roles and the inks; the web adds the page's ground, the measure and the height. */
export declare const outcomeScreen: import("tailwind-variants").TVReturnType<{
    fullPage: {
        true: {
            root: string;
        };
        false: {
            root: string;
        };
    };
}, {
    root: string;
    content: string;
    identity: string;
    title: string;
    description: string;
    note: string;
    actions: string;
}, undefined, {
    size: {
        xs: {
            root: string;
            content: string;
            title: string;
            description: string;
            actions: string;
        };
        sm: {
            root: string;
            content: string;
            title: string;
        };
        md: {};
        lg: {
            content: string;
            note: string;
        };
        xl: {
            root: string;
            content: string;
            title: string;
            note: string;
        };
    };
}, {
    root: string;
    content: string;
    identity: string;
    title: string;
    description: string;
    note: string;
    actions: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            root: string;
            content: string;
            title: string;
            description: string;
            actions: string;
        };
        sm: {
            root: string;
            content: string;
            title: string;
        };
        md: {};
        lg: {
            content: string;
            note: string;
        };
        xl: {
            root: string;
            content: string;
            title: string;
            note: string;
        };
    };
}, {
    root: string;
    content: string;
    identity: string;
    title: string;
    description: string;
    note: string;
    actions: string;
}, undefined, {
    size: {
        xs: {
            root: string;
            content: string;
            title: string;
            description: string;
            actions: string;
        };
        sm: {
            root: string;
            content: string;
            title: string;
        };
        md: {};
        lg: {
            content: string;
            note: string;
        };
        xl: {
            root: string;
            content: string;
            title: string;
            note: string;
        };
    };
}, {
    root: string;
    content: string;
    identity: string;
    title: string;
    description: string;
    note: string;
    actions: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            root: string;
            content: string;
            title: string;
            description: string;
            actions: string;
        };
        sm: {
            root: string;
            content: string;
            title: string;
        };
        md: {};
        lg: {
            content: string;
            note: string;
        };
        xl: {
            root: string;
            content: string;
            title: string;
            note: string;
        };
    };
}, {
    root: string;
    content: string;
    identity: string;
    title: string;
    description: string;
    note: string;
    actions: string;
}>>>;
/** The Heading role of the title at each size, as the Spec's `title`. */
export declare const OUTCOME_SCREEN_ROLES: {
    readonly xs: "heading";
    readonly sm: "heading";
    readonly md: "title";
    readonly lg: "title";
    readonly xl: "display";
};
/** The artwork's size at each size of the screen. */
export declare const OUTCOME_SCREEN_ART: {
    readonly xs: "sm";
    readonly sm: "md";
    readonly md: "lg";
    readonly lg: "lg";
    readonly xl: "xl";
};
