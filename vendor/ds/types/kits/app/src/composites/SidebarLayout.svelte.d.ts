import type { SidebarLayoutContract } from "../core/contracts/sidebarlayout";
import { type Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { type PrimaryNavigationItem } from "./navigation.behavior";
interface Props extends SidebarLayoutContract, Omit<HTMLAttributes<HTMLDivElement>, "class"> {
    /** Sidebar navigation, filters or other content. In primary navigation mode receives the open section and the close operation; zero-argument snippets remain valid. */
    sidebar?: Snippet<[{
        item: PrimaryNavigationItem | undefined;
        close: () => void;
    }]>;
    /** Global Navbar or other product-wide header. Its disclosures share a scope with contextual menus, so opening one closes the other. */
    header?: Snippet;
    /** Optional navigation rail paired with the existing sidebar panel. The track follows its rendered width, including visible rail labels. */
    rail?: Snippet;
    /** Notifies controlled consumers when the built-in drawer dismissal closes the panel. */
    onpanelopenchange?: (open: boolean) => void;
    /** Primary caller-owned page content. */
    children?: Snippet;
    /** Extra classes merged onto the layout's root. */
    class?: string;
}
declare const SidebarLayout: import("svelte").Component<Props, {}, "railOpen" | "panelOpen">;
type SidebarLayout = ReturnType<typeof SidebarLayout>;
export default SidebarLayout;
