export { buildJsonTree, dottedPath } from "./viewer-tree";
export type { ViewerTreeNode } from "./viewer-tree";
import type { JsonTreeContract } from "./core/contracts/jsontree";
interface Props extends JsonTreeContract {
    /** Reports the expanded paths after a node opens or closes. */
    onexpandedchange?: (expanded: readonly string[]) => void;
    /** @deprecated Renamed `onexpandedchange` (ADR 0026); removed next release. */
    onExpanded?: (expanded: readonly string[]) => void;
    /** Receives the exact dotted path stored on the newly selected node. */
    onselectedchange?: (path: string) => void;
    /** @deprecated Renamed `onselectedchange` (ADR 0026); removed next release. */
    onPath?: (path: string) => void;
    /** Extra classes, merged onto the wrapper `div` around the tree. */
    class?: string;
}
declare const JsonTree: import("svelte").Component<Props, {}, "">;
type JsonTree = ReturnType<typeof JsonTree>;
export default JsonTree;
