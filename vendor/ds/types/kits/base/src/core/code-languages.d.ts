import type { CodeTokenizer } from "../code-block.variants";
export { CODE_HIGHLIGHT_LIMIT, CODE_LANGUAGES, codeLanguage, type CodeLanguage } from "./code-language-names";
/** The grammar for a language's name or label, the same object each time, or `undefined` when it reads as plain text. */
export declare function codeGrammar(name: string | undefined): CodeTokenizer | undefined;
/**
 * The grammar a component paints with: the caller's own, none when it passes
 * `false`, or the one its `language` names.
 */
export declare function resolveCodeGrammar(component: string, language: string | undefined, grammar: CodeTokenizer | false | undefined): CodeTokenizer | undefined;
