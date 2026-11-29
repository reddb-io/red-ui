export { buildXmlTree, dottedPath } from "./viewer-tree";
export type { ViewerTreeNode } from "./viewer-tree";
import type { XmlTreeContract } from "./core/contracts/xmltree";
interface Props extends XmlTreeContract {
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
declare const XmlTree: import("svelte").Component<Props, {}, "">;
type XmlTree = ReturnType<typeof XmlTree>;
export default XmlTree;
