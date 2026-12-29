import { codeGrammar } from "./code-languages";
import type { EngineLanguage } from "./code-language-names";
export declare const initialEngine: typeof codeGrammar;
export declare const fetchEngine: (language: EngineLanguage) => Promise<import("../code-block.variants").CodeTokenizer>;
