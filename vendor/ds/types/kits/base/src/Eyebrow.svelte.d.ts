import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { type EyebrowElement } from "./eyebrow.variants";
interface Props extends Omit<HTMLAttributes<HTMLElement>, "class"> {
    /** The element rendered: `p` (default), `span` or `div` — never a heading. */
    as?: EyebrowElement;
    /** Extra classes merged onto the rendered element. */
    class?: string;
    /** The micro-label text, usually a short phrase naming the section that follows. */
    children: Snippet;
}
declare const Eyebrow: import("svelte").Component<Props, {}, "">;
type Eyebrow = ReturnType<typeof Eyebrow>;
export default Eyebrow;
