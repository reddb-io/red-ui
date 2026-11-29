export type { JourneyStage, JourneyState } from "../core/entity-journey";
import type { EntityJourneyContract } from "../core/contracts/entityjourney";
interface Props extends EntityJourneyContract {
    /** Additional root composition classes. */
    class?: string;
}
declare const EntityJourney: import("svelte").Component<Props, {}, "">;
type EntityJourney = ReturnType<typeof EntityJourney>;
export default EntityJourney;
