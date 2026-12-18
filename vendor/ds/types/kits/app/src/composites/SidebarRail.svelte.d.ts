export type { SidebarRailItem } from "../core/sidebar-rail";
import type { SidebarRailContract } from "../core/contracts/sidebarrail";
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends SidebarRailContract, Omit<HTMLAttributes<HTMLElement>, "class" | "onselect"> {
    /** Emits the chosen identity without retaining organization state. Prevent the event to keep a link from navigating. */
    onselect?: (id: string, event: MouseEvent) => void;
    /** Brand or home control placed above the roving item collection. */
    top?: Snippet;
    /** Account control placed below the roving item collection. */
    bottom?: Snippet;
    /** Extra classes merged onto the navigation landmark. */
    class?: string;
}
declare const SidebarRail: import("svelte").Component<Props, {}, "">;
type SidebarRail = ReturnType<typeof SidebarRail>;
export default SidebarRail;
