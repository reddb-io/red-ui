import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "aria-hidden" | "aria-label" | "children" | "class" | "role"> {
    /** Width divided by viewport height. */
    ratio?: number;
    /** Extra classes merged onto the decorative phone body. */
    class?: string;
    /** Caller-owned screenshot, live embed, code sample, or other content. */
    children: Snippet;
}
declare const PhoneMockup: import("svelte").Component<Props, {}, "">;
type PhoneMockup = ReturnType<typeof PhoneMockup>;
export default PhoneMockup;
