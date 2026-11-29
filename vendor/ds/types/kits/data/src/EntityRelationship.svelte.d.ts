export type { SchemaData, SchemaEntity, SchemaField, SchemaRelation } from "./schema-diagram";
export type { VisualizationSize } from "./visualization";
import type { EntityRelationshipContract } from "./core/contracts/entityrelationship";
interface Props extends EntityRelationshipContract {
    /** Reports selection for application-owned filtering or detail navigation. */
    onselectedchange?: (id: string) => void;
    /** Extra classes on the outer figure. */
    class?: string;
}
declare const EntityRelationship: import("svelte").Component<Props, {}, "selected">;
type EntityRelationship = ReturnType<typeof EntityRelationship>;
export default EntityRelationship;
