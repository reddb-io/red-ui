export * from "./core/breakdown-bar";
import type { BreakdownBarContract } from "./core/contracts/breakdownbar";
interface Props extends BreakdownBarContract {
    /** Called when a group is selected or cleared, for application-owned drill-down. */
    onselectedchange?: (id: string | null) => void;
    /** Extra classes merged on the composition. */
    class?: string;
}
declare const BreakdownBar: import("svelte").Component<Props, {}, "selected">;
type BreakdownBar = ReturnType<typeof BreakdownBar>;
export default BreakdownBar;
