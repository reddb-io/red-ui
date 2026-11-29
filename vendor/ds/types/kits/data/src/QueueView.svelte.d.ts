export type { QueueSlot } from "./core/contracts/queueview";
import type { QueueViewContract } from "./core/contracts/queueview";
interface Props extends QueueViewContract {
    /** Additional root classes. */
    class?: string;
}
declare const QueueView: import("svelte").Component<Props, {}, "">;
type QueueView = ReturnType<typeof QueueView>;
export default QueueView;
