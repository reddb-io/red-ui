import type { ReviewContract } from "../core/contracts/review";
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends ReviewContract, Omit<HTMLAttributes<HTMLElement>, keyof ReviewContract | "children" | "class"> {
    /** Caller-owned review body. */
    children: Snippet;
    /** Optional caller-owned destinations and controls. */
    actions?: Snippet;
    /** Extra classes, merged over the root slot's own, onto the `article` element. */
    class?: string;
}
declare const Review: import("svelte").Component<Props, {}, "">;
type Review = ReturnType<typeof Review>;
export default Review;
