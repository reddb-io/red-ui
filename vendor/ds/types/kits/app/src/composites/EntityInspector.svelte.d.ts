export type { InspectorEntity } from "../core/entity-inspector";
import type { Snippet } from "svelte";
import type { EntityInspectorContract } from "../core/contracts/entityinspector";
interface Props extends EntityInspectorContract {
    /** Caller-owned details for the selected entity. */
    children?: Snippet;
    /** Caller-owned actions below the selected entity details. */
    actions?: Snippet;
    /** Additional root classes, including application-owned height constraints. */
    class?: string;
}
declare const EntityInspector: import("svelte").Component<Props, {}, "">;
type EntityInspector = ReturnType<typeof EntityInspector>;
export default EntityInspector;
