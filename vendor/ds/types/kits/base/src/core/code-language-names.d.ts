import type { CodeTokenizer } from "../code-block.variants";
/** The languages the DS highlights by name. */
export declare const CODE_LANGUAGES: readonly ["bash", "css", "go", "javascript", "json", "python", "rust", "sql", "toml", "typescript", "xml", "yaml"];
export type CodeLanguage = (typeof CODE_LANGUAGES)[number];
export type EngineLanguage = Exclude<CodeLanguage, "sql" | "json">;
/** Above this many UTF-16 units a named language renders as plain text, so a large body never blocks a render. */
export declare const CODE_HIGHLIGHT_LIMIT = 50000;
/**
 * The DS language behind a name or a label (`ts`, `TypeScript` and `tsx` are
 * `typescript`), `text` for a label that means no language, or `undefined` for
 * one the DS does not know.
 */
export declare function codeLanguage(name: string | undefined): CodeLanguage | "text" | undefined;
/** Leaves a body above the limit plain. */
export declare function limited(grammar: CodeTokenizer): CodeTokenizer;
/** The grammars the DS wrote itself. They are small, so they come with every component that highlights. */
export declare const BUILT_IN_GRAMMARS: Readonly<Partial<Record<CodeLanguage, CodeTokenizer>>>;
/**
 * In development, a language the DS does not know says so once instead of
 * silently reading as plain text. A label of several words (`Audit
 * verification`) is a title, so it never warns.
 */
export declare function warnUnknownLanguage(component: string, language: string | undefined): void;
