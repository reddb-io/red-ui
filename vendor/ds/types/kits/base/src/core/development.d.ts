/** Development detection works in Vite and native React build pipelines. */
export declare function inDevelopment(): boolean;
/**
 * Warn, once per session and only in development, that `component` cannot do
 * what it was asked. `problem` says what is wrong, `fix` what to change.
 */
export declare function warnDevelopment(component: string, problem: string, fix: string): void;
/**
 * Warn in development when a mounted element is missing the styles it needs:
 * the DS stylesheet, or the Theme its region names. Without this the region
 * silently falls back to the Theme around it.
 */
export declare function checkStyles(component: string, element: Element | null | undefined): void;
/**
 * Warn in development when highlighted code draws in one colour: Tailwind did
 * not generate the token utilities, so every span inherits the ink.
 */
export declare function checkCodeColors(component: string, code: Element | null | undefined): void;
