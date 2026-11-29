import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "aria-hidden" | "aria-label" | "children" | "class" | "role" | "title"> {
    /** Optional display-only title for the decorative title bar. */
    title?: string;
    /** Width divided by viewport height. */
    ratio?: number;
    /** Extra classes merged onto the decorative frame. */
    class?: string;
    /** Caller-owned screenshot, live embed, code sample, or other content. */
    children: Snippet;
}
declare const WindowMockup: import("svelte").Component<Props, {}, "">;
type WindowMockup = ReturnType<typeof WindowMockup>;
export default WindowMockup;
