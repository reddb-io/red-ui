import type { ContextMenuContract } from "../core/contracts/contextmenu";
import type { Snippet } from "svelte";
interface Props extends ContextMenuContract {
    /** Called with the new open state whenever the menu opens or closes. */
    onopenchange?: (open: boolean) => void;
    /**
     * Custom content for the trigger Button; `triggerLabel` is shown when omitted and stays its
     * accessible name, so words it shows must appear, in order, in `triggerLabel`, ideally first
     * (WCAG 2.5.3, Label in Name).
     */
    children?: Snippet;
    /** Extra classes, merged over the content slot's own, onto the menu surface. */
    class?: string;
}
declare const ContextMenu: import("svelte").Component<Props, {}, "open">;
type ContextMenu = ReturnType<typeof ContextMenu>;
export default ContextMenu;
