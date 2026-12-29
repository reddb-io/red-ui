import type { HTMLAttributes } from "svelte/elements";
import { type FieldSize } from "./core/control-size";
import { type CodeRange, type CodeTokenizer } from "./code-block.variants";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "class"> {
    /** Exact source shown and copied; whitespace is never normalised. */
    code: string;
    /**
     * The code's language, shown in the toolbar and used to highlight it: `sql` (with RedDB's own
     * commands), `json`, `typescript`, `javascript`, `bash`, `rust`, `python`, `go`, `xml`, `css`, `yaml`
     * or `toml`, or a common name for one (`ts`, `TypeScript`, `shell`, `html`). Any other label
     * shows as written over plain text. SQL and JSON are built in; a browser
     * downloads the others only when it has to colour one the server did not.
     */
    language?: string;
    /**
     * A synchronous tokenizer of your own (a Data Kit `CodeFieldGrammar` fits), for a language the DS
     * does not highlight; it wins over `language`. Highlighting happens during render, on the server too,
     * so the prerendered HTML is already highlighted. `false` keeps the code plain whatever its label.
     */
    grammar?: CodeTokenizer | false;
    /** Show non-selectable, decorative line numbers in the faint ink. */
    lineNumbers?: boolean;
    /** The size of the code, the language, the insets and the copy Button, relative to Density. Defaults to `md`. */
    size?: FieldSize;
    /** Draw no frame and no radius, for a block that fills a well whose ground and edges are already drawn. */
    flush?: boolean;
    /** Show the toolbar (the language and the copy Button). Off, for a pane that already offers copy beside the code. */
    toolbar?: boolean;
    /**
     * Marks every match of a literal search (ASCII letters ignore case) in the Highlight's mark
     * fill. `codeMatchRanges` gives the same matches, for a "2 of 5" count.
     */
    query?: string;
    /** Marks these spans (UTF-16 offsets, in order, not overlapping) instead of a query's matches. */
    highlight?: readonly CodeRange[];
    /** The match emphasised as current (bold over a warning underline) and scrolled into view. */
    currentMatch?: number;
    /** Accessible and visible copy labels. */
    copyLabel?: string;
    /** Label shown and announced after the code is copied. Defaults to `Copied`. */
    copiedLabel?: string;
    /** Retry label announced if clipboard access fails. Defaults to `Copy failed. Try again.`. */
    copyErrorLabel?: string;
    /**
     * Accessible name of the scrolling code region, announced when a keyboard user tabs into a
     * block too wide to show at once. Defaults to `<language> code`, or `Code sample` without one.
     */
    regionLabel?: string;
    /** Extra classes merged onto the code block root. */
    class?: string;
}
declare const CodeBlock: import("svelte").Component<Props, {}, "">;
type CodeBlock = ReturnType<typeof CodeBlock>;
export default CodeBlock;
