import type { PhaseSummaryContract } from "../core/contracts/phasesummary";
interface Props extends PhaseSummaryContract {
    /** Additional root classes. */
    class?: string;
}
declare const PhaseSummary: import("svelte").Component<Props, {}, "">;
type PhaseSummary = ReturnType<typeof PhaseSummary>;
export default PhaseSummary;
