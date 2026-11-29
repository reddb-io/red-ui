export type { VisualizationSize, VisualizationSeries } from "./visualization";
export type { SequenceData, SequenceParticipant, SequenceMessage } from "./sequence-diagram";
import type { SequenceDiagramContract } from "./core/contracts/sequencediagram";
interface Props extends SequenceDiagramContract {
    /** Reports selection for application-owned filtering or detail navigation. */
    onselectedchange?: (id: string) => void;
    /** Extra classes on the outer figure. */
    class?: string;
}
declare const SequenceDiagram: import("svelte").Component<Props, {}, "selected">;
type SequenceDiagram = ReturnType<typeof SequenceDiagram>;
export default SequenceDiagram;
