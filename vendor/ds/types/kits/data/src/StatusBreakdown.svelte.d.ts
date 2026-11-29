export type { StatusCount } from "./core/status-breakdown";
import type { StatusBreakdownContract } from "./core/contracts/statusbreakdown";
interface Props extends StatusBreakdownContract {
    /** Additional root classes. */
    class?: string;
}
declare const StatusBreakdown: import("svelte").Component<Props, {}, "">;
type StatusBreakdown = ReturnType<typeof StatusBreakdown>;
export default StatusBreakdown;
