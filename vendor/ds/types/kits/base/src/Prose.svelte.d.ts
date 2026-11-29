import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { type ProseElement, type ProseMeasure } from "./prose.variants";
interface Props extends Omit<HTMLAttributes<HTMLElement>, "class"> {
    /** The reading width, on DS-named widths: `prose` (65ch of the body size, the default), `content` or `full`. */
    measure?: ProseMeasure;
    /** Tint every other body row of the document's tables, for long tables read across. */
    striped?: boolean;
    /** The element rendered: `div` (default), `article` or `section`. */
    as?: ProseElement;
    /** Extra classes merged onto the document root, such as the caller's own inset. */
    class?: string;
    /** The rendered document: unclassed CommonMark or GFM markup, or sanitised `{@html}`. */
    children?: Snippet;
}
declare const Prose: import("svelte").Component<Props, {}, "">;
type Prose = ReturnType<typeof Prose>;
export default Prose;
