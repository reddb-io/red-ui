import { type VariantProps } from "./tv";
export declare const form: import("tailwind-variants").TVReturnType<{
    dividers: {
        false: "";
        true: "gap-0 divide-y divide-muted/60 [&>*]:py-[var(--reddb-composition-form-row-inset,var(--reddb-spatial-inset-md))] [&>*:first-child]:pt-0";
    };
    editBar: {
        true: "";
        false: "";
    };
}, undefined, "grid gap-[var(--reddb-spatial-layout-gap-md)]", {
    dividers: {
        false: "";
        true: "gap-0 divide-y divide-muted/60 [&>*]:py-[var(--reddb-composition-form-row-inset,var(--reddb-spatial-inset-md))] [&>*:first-child]:pt-0";
    };
    editBar: {
        true: "";
        false: "";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    dividers: {
        false: "";
        true: "gap-0 divide-y divide-muted/60 [&>*]:py-[var(--reddb-composition-form-row-inset,var(--reddb-spatial-inset-md))] [&>*:first-child]:pt-0";
    };
    editBar: {
        true: "";
        false: "";
    };
}, undefined>>;
export declare const formFields: import("tailwind-variants").TVReturnType<{
    measure: {
        full: "w-full";
        prose: "w-full max-w-[var(--reddb-container-prose)]";
        content: "w-full max-w-[var(--reddb-container-content)]";
    };
    dividers: {
        false: "";
        true: "gap-0 divide-y divide-muted/60 [&>*]:py-[var(--reddb-spatial-inset-md)] [&>*:first-child]:pt-0 [&>*:last-child]:pb-0";
    };
}, undefined, "grid min-w-0 gap-[var(--reddb-spatial-layout-gap-md)]", {
    measure: {
        full: "w-full";
        prose: "w-full max-w-[var(--reddb-container-prose)]";
        content: "w-full max-w-[var(--reddb-container-content)]";
    };
    dividers: {
        false: "";
        true: "gap-0 divide-y divide-muted/60 [&>*]:py-[var(--reddb-spatial-inset-md)] [&>*:first-child]:pt-0 [&>*:last-child]:pb-0";
    };
}, undefined, import("tailwind-variants").TVReturnTypeLike<{
    measure: {
        full: "w-full";
        prose: "w-full max-w-[var(--reddb-container-prose)]";
        content: "w-full max-w-[var(--reddb-container-content)]";
    };
    dividers: {
        false: "";
        true: "gap-0 divide-y divide-muted/60 [&>*]:py-[var(--reddb-spatial-inset-md)] [&>*:first-child]:pt-0 [&>*:last-child]:pb-0";
    };
}, undefined>>;
export declare const formEditBar: import("tailwind-variants").TVReturnType<{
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
    status: string;
    saved: string;
    error: string;
    actions: string;
    pencil: string;
}, undefined, {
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
    status: string;
    saved: string;
    error: string;
    actions: string;
    pencil: string;
}, import("tailwind-variants").TVReturnTypeLike<{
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
    status: string;
    saved: string;
    error: string;
    actions: string;
    pencil: string;
}>>;
export type FormVariants = VariantProps<typeof form>;
export type FormFieldsVariants = VariantProps<typeof formFields>;
export type FormEditBarVariants = VariantProps<typeof formEditBar>;
