import type { EngineLanguage } from "./code-language-names";
import type { CodeTokenizer } from "../code-block.variants";
export declare const initialEngine: undefined;
export declare function fetchEngine(language: EngineLanguage): Promise<CodeTokenizer>;
