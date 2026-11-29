export type { StateCell } from "./operational";
import type { StateGridContract } from "./core/contracts/stategrid";
interface Props extends StateGridContract {
    /** Additional root classes. */
    class?: string;
}
declare const StateGrid: import("svelte").Component<Props, {}, "">;
type StateGrid = ReturnType<typeof StateGrid>;
export default StateGrid;
