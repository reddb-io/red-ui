import type { NodeBadgeContract } from "../core/contracts/nodebadge";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends NodeBadgeContract, Omit<HTMLAttributes<HTMLSpanElement>, keyof NodeBadgeContract | "class"> {
    /** Extra classes, merged over the root slot's own. */
    class?: string;
}
declare const NodeBadge: import("svelte").Component<Props, {}, "">;
type NodeBadge = ReturnType<typeof NodeBadge>;
export default NodeBadge;
