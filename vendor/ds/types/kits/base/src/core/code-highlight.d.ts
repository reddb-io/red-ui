import type { CodeTokenizer } from "../code-block.variants";
import { type EngineLanguage } from "./code-language-names";
export declare const codeEngineReady: (language: EngineLanguage) => boolean;
/** Share in-flight loads. Failure leaves the source readable and the language retryable. */
export declare function loadCodeEngine(language: EngineLanguage): Promise<boolean>;
export interface CodeHighlight {
    /** What colours the code now, or `undefined` for plain text. */
    grammar: CodeTokenizer | undefined;
    /** The language is known and its colours need `loadCodeEngine`. */
    pending?: EngineLanguage;
}
/** How a component colours `code` now: the caller's grammar, a built-in one, or the engine's once it is here. */
export declare function codeHighlight(component: string, language: string | undefined, grammar: CodeTokenizer | false | undefined, code: string): CodeHighlight;
/** Whether the server already coloured this block, so a page that only shows it fetches nothing. */
export declare const isCodeColoured: (element: Element | null | undefined) => boolean;
