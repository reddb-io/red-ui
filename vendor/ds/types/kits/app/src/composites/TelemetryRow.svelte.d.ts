import type { TelemetryRowContract } from "../core/contracts/telemetryrow";
interface Props extends TelemetryRowContract {
    /** Additional root classes. */
    class?: string;
}
declare const TelemetryRow: import("svelte").Component<Props, {}, "">;
type TelemetryRow = ReturnType<typeof TelemetryRow>;
export default TelemetryRow;
