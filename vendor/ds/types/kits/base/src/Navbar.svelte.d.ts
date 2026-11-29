export { arrangements, NAVBAR_ALIGNMENTS, NAVBAR_COLLAPSE, type NavbarLink, type NavbarCollapse, type NavbarAlign, type NavbarArrangements } from "./core/navbar";
import type { NavbarContract } from "./core/contracts/navbar";
import { type Snippet } from "svelte";
interface Props extends NavbarContract {
    /** Called with the next open state (ADR 0026's open dialect). */
    onopenchange?: (open: boolean) => void;
    /** Leading identity slot, rendered in both arrangements: typically a Logo or product name. */
    brand?: Snippet;
    /**
     * Trailing slot for controls such as a search field or account menu, rendered in the rail and
     * in the compact panel.
     */
    actions?: Snippet;
    /** Extra classes, merged over the root slot's own. */
    class?: string;
}
declare const Navbar: import("svelte").Component<Props, {}, "open">;
type Navbar = ReturnType<typeof Navbar>;
export default Navbar;
