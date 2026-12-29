import { type VariantProps } from "./tv";
export declare const codeBlockSpec: import("tailwind-variants").TVReturnType<{
    size: {
        xs: {
            toolbar: string;
            language: string;
            pre: string;
            gutter: string;
            code: string;
        };
        sm: {
            toolbar: string;
            language: string;
            pre: string;
        };
        md: {};
        lg: {
            toolbar: string;
            pre: string;
        };
        xl: {
            toolbar: string;
            language: string;
            pre: string;
            gutter: string;
            code: string;
        };
    };
    flush: {
        false: {};
        true: {
            root: string;
            pre: string;
        };
    };
}, {
    root: string;
    toolbar: string;
    language: string;
    pre: string;
    code: string;
    gutter: string;
}, undefined, {
    size: {
        xs: {
            toolbar: string;
            language: string;
            pre: string;
            gutter: string;
            code: string;
        };
        sm: {
            toolbar: string;
            language: string;
            pre: string;
        };
        md: {};
        lg: {
            toolbar: string;
            pre: string;
        };
        xl: {
            toolbar: string;
            language: string;
            pre: string;
            gutter: string;
            code: string;
        };
    };
    flush: {
        false: {};
        true: {
            root: string;
            pre: string;
        };
    };
}, {
    root: string;
    toolbar: string;
    language: string;
    pre: string;
    code: string;
    gutter: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: {
        xs: {
            toolbar: string;
            language: string;
            pre: string;
            gutter: string;
            code: string;
        };
        sm: {
            toolbar: string;
            language: string;
            pre: string;
        };
        md: {};
        lg: {
            toolbar: string;
            pre: string;
        };
        xl: {
            toolbar: string;
            language: string;
            pre: string;
            gutter: string;
            code: string;
        };
    };
    flush: {
        false: {};
        true: {
            root: string;
            pre: string;
        };
    };
}, {
    root: string;
    toolbar: string;
    language: string;
    pre: string;
    code: string;
    gutter: string;
}>>;
export type CodeBlockSpecVariants = VariantProps<typeof codeBlockSpec>;
export declare const CODE_BLOCK_SPEC_SIZE_OPTIONS: readonly ["xs", "sm", "md", "lg", "xl"];
