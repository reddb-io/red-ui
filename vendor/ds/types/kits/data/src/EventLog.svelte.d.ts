export type { LogEvent } from "./operational";
import type { EventLogContract } from "./core/contracts/eventlog";
interface Props extends EventLogContract {
    /** Additional root classes. */
    class?: string;
}
declare const EventLog: import("svelte").Component<Props, {}, "">;
type EventLog = ReturnType<typeof EventLog>;
export default EventLog;
