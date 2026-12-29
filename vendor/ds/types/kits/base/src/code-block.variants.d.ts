import { type VariantProps } from "./tv";
export declare const codeBlock: import("tailwind-variants").TVReturnType<{
    size: {
        xs: {};
        sm: {};
        md: {};
        lg: {};
        xl: {};
    };
    flush: {
        true: {
            pre: string;
        };
        false: {};
    };
    toolbar: {
        true: {};
        false: {
            pre: string;
        };
    };
}, {
    root: string;
    toolbar: string;
    language: string;
    pre: string;
    gutter: string;
    match: string;
    current: string;
    code: string;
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
}, import("tailwind-variants").TVReturnType<{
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
}>>>;
export type CodeBlockVariants = VariantProps<typeof codeBlock>;
/** One span of highlighted source: its exact text and the grammar's kind for it. */
export interface CodeToken {
    /** Grammar-owned kind; `keyword`, `type`, `function`, `string`, `number` and `comment` have a role, the rest read as text. */
    kind: string;
    /** Exact source text of the span; the spans concatenate back to the code. */
    value: string;
}
/**
 * A synchronous tokenizer. It runs wherever the CodeBlock renders — on the
 * server too — so the highlighted spans are in the prerendered HTML and
 * hydration adopts them instead of repainting the block. The Data Kit's
 * `CodeFieldGrammar` satisfies it, so one grammar highlights both.
 */
export interface CodeTokenizer {
    tokenize(code: string): readonly CodeToken[];
}
/**
 * Token kinds with a Syntax Role (`--reddb-color-syntax-<role>`, held to 4.5:1
 * on every ground in every Theme); every other kind keeps the block's
 * foreground. A grammar names its kinds with these roles and never restyles
 * them. GPUI's `SyntaxKind` paints the same roles.
 */
export declare const CODE_TOKEN_CLASSES: Readonly<Record<string, string>>;
/** A half-open span of the code, in UTF-16 offsets: `start` inclusive, `end` exclusive. */
export interface CodeRange {
    start: number;
    end: number;
}
/**
 * Every match of `query` in `code`, in order and never overlapping: a literal search where
 * ASCII letters ignore case, the same as GPUI's `code_matches`. An empty query matches nothing.
 */
export declare function codeMatchRanges(code: string, query: string): CodeRange[];
/** A token, or part of one, with the search match it falls in: its index, and whether it is current. */
export interface MarkedCodeToken extends CodeToken {
    match?: number;
    current?: boolean;
}
/** Splits the tokens at the match edges, so each part is wholly inside one match or outside every one. */
export declare function markCodeTokens(tokens: readonly CodeToken[], ranges: readonly CodeRange[], current?: number): MarkedCodeToken[];
/** The tokens, or the whole code as one text token when they would not reproduce it. */
export declare function codeTokens(code: string, tokenizer?: CodeTokenizer): readonly CodeToken[];
