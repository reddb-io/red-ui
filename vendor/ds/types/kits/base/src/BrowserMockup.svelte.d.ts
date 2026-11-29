import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "aria-hidden" | "aria-label" | "children" | "class" | "role"> {
    /** Optional display-only address. It is never rendered as a link or control. */
    address?: string;
    /** Width divided by viewport height. */
    ratio?: number;
    /** Extra classes merged onto the decorative frame. */
    class?: string;
    /** Caller-owned screenshot, live embed, code sample, or other content. */
    children: Snippet;
}
declare const BrowserMockup: import("svelte").Component<Props, {}, "">;
type BrowserMockup = ReturnType<typeof BrowserMockup>;
export default BrowserMockup;
