import type { SidebarPanelContract } from "../core/contracts/sidebarpanel";
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends SidebarPanelContract, Omit<HTMLAttributes<HTMLElement>, keyof SidebarPanelContract | "class" | "title" | "children"> {
    /** Optional close action. No close control is rendered without it. A custom toolbar replaces it. */
    ondismiss?: () => void;
    /** Replaces the complete contextual toolbar, including built-in Back and Close controls. */
    toolbar?: Snippet;
    /** Header actions, such as New conversation or an overflow menu. */
    actions?: Snippet;
    /** Search, filters or other controls below the heading, outside the scrolling body. */
    controls?: Snippet;
    /** Caller-owned links, rich rows and labelled groups. */
    children?: Snippet;
    /** Optional persistent account or supporting content below the scrolling body. */
    footer?: Snippet;
    /** Extra classes merged onto the panel, including its application-owned height constraint. */
    class?: string;
}
declare const SidebarPanel: import("svelte").Component<Props, {}, "">;
type SidebarPanel = ReturnType<typeof SidebarPanel>;
export default SidebarPanel;
