import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { type TextElement, type TextInk, type TextRole } from "./text.variants";
interface Props extends Omit<HTMLAttributes<HTMLElement>, "class" | "role"> {
    /** The Theme reading role. */
    role?: TextRole;
    /** Ink or secondary ink; a caption defaults to muted. */
    ink?: TextInk;
    /** @deprecated Renamed `ink` (ADR 0026: `tone` is the semantic vocabulary); removed next release. */
    tone?: TextInk;
    /** The element rendered: `p` (default), `span`, `div` or `small`. */
    as?: TextElement;
    /** Extra classes merged onto the rendered element, over its role styles. */
    class?: string;
    /** The copy rendered inside the element. */
    children: Snippet;
}
declare const Text: import("svelte").Component<Props, {}, "">;
type Text = ReturnType<typeof Text>;
export default Text;
