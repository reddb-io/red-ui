import type { IncentiveContract } from "../core/contracts/incentive";
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends IncentiveContract, Omit<HTMLAttributes<HTMLDivElement>, keyof IncentiveContract | "children" | "class" | "title"> {
    /** Decorative caller-owned artwork; the visible title carries the proposition's meaning. */
    icon: Snippet;
    /** Optional links or controls rendered at the end of the heading row. */
    actions?: Snippet;
    /** Extra classes, merged over the root slot's own, onto the media-object root. */
    class?: string;
}
declare const Incentive: import("svelte").Component<Props, {}, "">;
type Incentive = ReturnType<typeof Incentive>;
export default Incentive;
