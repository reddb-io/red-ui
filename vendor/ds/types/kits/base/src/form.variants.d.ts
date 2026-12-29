import { type VariantProps } from "./tv";
export declare const form: import("tailwind-variants").TVReturnType<{
    size: {
        readonly xs: string;
        readonly sm: string;
        readonly md: string;
        readonly lg: string;
        readonly xl: string;
    };
    dividers: {
        false: "";
        true: "gap-0 divide-y divide-muted [&>*]:py-[var(--reddb-composition-form-row-inset,var(--reddb-spatial-inset-md))] [&>*:first-child]:pt-0";
    };
    editBar: {
        true: "";
        false: "";
    };
}, undefined, "grid", {
    size: {
        readonly xs: string;
        readonly sm: string;
        readonly md: string;
        readonly lg: string;
        readonly xl: string;
    };
    dividers: {
        false: "";
        true: "gap-0 divide-y divide-muted [&>*]:py-[var(--reddb-composition-form-row-inset,var(--reddb-spatial-inset-md))] [&>*:first-child]:pt-0";
    };
    editBar: {
        true: "";
        false: "";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        readonly xs: string;
        readonly sm: string;
        readonly md: string;
        readonly lg: string;
        readonly xl: string;
    };
    dividers: {
        false: "";
        true: "gap-0 divide-y divide-muted [&>*]:py-[var(--reddb-composition-form-row-inset,var(--reddb-spatial-inset-md))] [&>*:first-child]:pt-0";
    };
    editBar: {
        true: "";
        false: "";
    };
}, undefined>>;
export declare const formFields: import("tailwind-variants").TVReturnType<{
    size: {
        readonly xs: string;
        readonly sm: string;
        readonly md: string;
        readonly lg: string;
        readonly xl: string;
    };
    measure: {
        full: "w-full";
        prose: "w-full max-w-[var(--reddb-container-prose)]";
        content: "w-full max-w-[var(--reddb-container-content)]";
    };
    dividers: {
        false: "";
        true: "gap-0 divide-y divide-muted [&>*]:py-[var(--reddb-spatial-inset-md)] [&>*:first-child]:pt-0 [&>*:last-child]:pb-0";
    };
}, undefined, "grid min-w-0", {
    size: {
        readonly xs: string;
        readonly sm: string;
        readonly md: string;
        readonly lg: string;
        readonly xl: string;
    };
    measure: {
        full: "w-full";
        prose: "w-full max-w-[var(--reddb-container-prose)]";
        content: "w-full max-w-[var(--reddb-container-content)]";
    };
    dividers: {
        false: "";
        true: "gap-0 divide-y divide-muted [&>*]:py-[var(--reddb-spatial-inset-md)] [&>*:first-child]:pt-0 [&>*:last-child]:pb-0";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        readonly xs: string;
        readonly sm: string;
        readonly md: string;
        readonly lg: string;
        readonly xl: string;
    };
    measure: {
        full: "w-full";
        prose: "w-full max-w-[var(--reddb-container-prose)]";
        content: "w-full max-w-[var(--reddb-container-content)]";
    };
    dividers: {
        false: "";
        true: "gap-0 divide-y divide-muted [&>*]:py-[var(--reddb-spatial-inset-md)] [&>*:first-child]:pt-0 [&>*:last-child]:pb-0";
    };
}, undefined>>;
export declare const formEditBar: import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            bar: string;
        };
        sm: {
            bar: string;
        };
        md: {};
        lg: {
            bar: string;
        };
        xl: {
            bar: string;
        };
    };
    actionsAlign: {
        start: {
            bar: string;
            actions: string;
        };
        end: {
            bar: string;
            actions: string;
        };
    };
}, {
    bar: string;
    saved: string;
    error: string;
    pencil: string;
}, undefined, {
    size: {
        xs: {
            root: string;
            bar: string;
        };
        sm: {
            root: string;
            bar: string;
        };
        md: {};
        lg: {
            root: string;
            bar: string;
            status: string;
            saved: string;
            error: string;
        };
        xl: {
            root: string;
            bar: string;
            status: string;
            saved: string;
            error: string;
        };
    };
}, {
    root: string;
    bar: string;
    status: string;
    saved: string;
    error: string;
    actions: string;
}, import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            root: string;
            bar: string;
        };
        sm: {
            root: string;
            bar: string;
        };
        md: {};
        lg: {
            root: string;
            bar: string;
            status: string;
            saved: string;
            error: string;
        };
        xl: {
            root: string;
            bar: string;
            status: string;
            saved: string;
            error: string;
        };
    };
}, {
    root: string;
    bar: string;
    status: string;
    saved: string;
    error: string;
    actions: string;
}, undefined, {
    size: {
        xs: {
            root: string;
            bar: string;
        };
        sm: {
            root: string;
            bar: string;
        };
        md: {};
        lg: {
            root: string;
            bar: string;
            status: string;
            saved: string;
            error: string;
        };
        xl: {
            root: string;
            bar: string;
            status: string;
            saved: string;
            error: string;
        };
    };
}, {
    root: string;
    bar: string;
    status: string;
    saved: string;
    error: string;
    actions: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            root: string;
            bar: string;
        };
        sm: {
            root: string;
            bar: string;
        };
        md: {};
        lg: {
            root: string;
            bar: string;
            status: string;
            saved: string;
            error: string;
        };
        xl: {
            root: string;
            bar: string;
            status: string;
            saved: string;
            error: string;
        };
    };
}, {
    root: string;
    bar: string;
    status: string;
    saved: string;
    error: string;
    actions: string;
}>>>;
export type FormVariants = VariantProps<typeof form>;
export type FormFieldsVariants = VariantProps<typeof formFields>;
export type FormEditBarVariants = VariantProps<typeof formEditBar>;
