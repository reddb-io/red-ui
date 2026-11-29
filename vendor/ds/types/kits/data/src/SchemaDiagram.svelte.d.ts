export type { SchemaData, SchemaEntity, SchemaField, SchemaRelation } from "./schema-diagram";
export type { VisualizationSize } from "./visualization";
import type { SchemaDiagramContract } from "./core/contracts/schemadiagram";
interface Props extends SchemaDiagramContract {
    /** Reports selection for application-owned filtering or detail navigation. */
    onselectedchange?: (id: string) => void;
    /** Extra classes on the outer figure. */
    class?: string;
}
declare const SchemaDiagram: import("svelte").Component<Props, {}, "selected">;
type SchemaDiagram = ReturnType<typeof SchemaDiagram>;
export default SchemaDiagram;
