import type { Snippet } from "svelte";
import type { PropertyPanelContract } from "../core/contracts/propertypanel";
interface Props extends PropertyPanelContract {
    /** Caller-owned panel actions. */
    actions?: Snippet;
    /** Additional root classes. */
    class?: string;
}
declare const PropertyPanel: import("svelte").Component<Props, {}, "">;
type PropertyPanel = ReturnType<typeof PropertyPanel>;
export default PropertyPanel;
