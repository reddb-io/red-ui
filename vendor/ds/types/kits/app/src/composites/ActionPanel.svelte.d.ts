import type { ActionPanelContract } from "../core/contracts/actionpanel";
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends ActionPanelContract, Omit<HTMLAttributes<HTMLDivElement>, keyof ActionPanelContract | "class" | "title"> {
    /** The panel's canonical links and controls. */
    actions: Snippet;
    /** Optional panel content, rendered between the heading and the actions. */
    children?: Snippet;
    /** Extra classes, merged over the root slot's own, onto the underlying Card. */
    class?: string;
}
declare const ActionPanel: import("svelte").Component<Props, {}, "">;
type ActionPanel = ReturnType<typeof ActionPanel>;
export default ActionPanel;
