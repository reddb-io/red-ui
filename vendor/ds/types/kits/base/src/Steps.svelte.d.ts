export type { StepItem, StepState } from "./core/steps";
import type { StepItem } from "./core/steps";
interface Props {
    /**
     * The steps in order; each has an `id`, a `label`, a `state` of `complete`, `current` or
     * `upcoming`, and an optional `href` that makes a non-current step a link.
     */
    items: readonly StepItem[];
    /** Accessible name of the navigation landmark; defaults to `Progress`. */
    label?: string;
    /** Extra classes, merged over the root slot's own. */
    class?: string;
}
declare const Steps: import("svelte").Component<Props, {}, "">;
type Steps = ReturnType<typeof Steps>;
export default Steps;
