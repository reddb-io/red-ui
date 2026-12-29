import { type MarkedCodeToken } from "../code-block.variants";
/** Text as markup shows it. */
export declare const encodeCode: (text: string) => string;
/**
 * The escaped markup inside a CodeBlock's `<code>`. It is one string in both
 * frameworks, so hydration keeps the server's colours while the browser does
 * not have the language yet.
 */
export declare function codeBlockHtml(tokens: readonly MarkedCodeToken[], plain: boolean, matchClass: (kind: string, current: boolean) => string | undefined): string;
