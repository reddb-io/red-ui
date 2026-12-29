import type { LanguageFn } from "highlight.js";
import type { CodeTokenizer } from "../code-block.variants";
import { type EngineLanguage } from "./code-language-names";
/** Isolate each grammar so tokenisation never depends on which other samples the page has shown. */
export declare function engineGrammar(language: EngineLanguage, definition: LanguageFn): CodeTokenizer;
