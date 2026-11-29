import type { SidebarNavigationContract } from "../core/contracts/sidebarnavigation";
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends SidebarNavigationContract, Omit<HTMLAttributes<HTMLElement>, "class"> {
    /** Optional contextual actions above the destinations, such as Back, a workspace selector or Close. Native controls retain their normal tab order. */
    toolbar?: Snippet;
    /** Extra classes, merged over the root slot's own, onto the `nav` element. */
    class?: string;
}
declare const SidebarNavigation: import("svelte").Component<Props, {}, "">;
type SidebarNavigation = ReturnType<typeof SidebarNavigation>;
export default SidebarNavigation;
