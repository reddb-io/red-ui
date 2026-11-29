export type { WorkflowData, WorkflowNode, WorkflowPort, WorkflowEdge, } from "./workflow";
import type { WorkflowDiagramContract } from "./core/contracts/workflowdiagram";
interface Props extends WorkflowDiagramContract {
    /** Additional root classes. */
    class?: string;
}
declare const WorkflowDiagram: import("svelte").Component<Props, {}, "">;
type WorkflowDiagram = ReturnType<typeof WorkflowDiagram>;
export default WorkflowDiagram;
