import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { AlertFeedbackRole } from "./alert.variants";
import type { Tone } from "./tone";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "class" | "title"> {
    /** What the notification means, announced with Alert's canonical urgency. Defaults to `neutral`. */
    tone?: Tone;
    /** @deprecated Renamed `tone` (ADR 0026); removed next release. */
    feedback?: AlertFeedbackRole;
    /** Required announcement text. */
    title: string;
    /** Optional caller-owned detail. */
    children?: Snippet;
    /** Accessible and visible label for the dismissal control. */
    dismissLabel?: string;
    /** Called after the notification removes itself. */
    ondismiss?: () => void;
    /** Extra classes merged over the notification root. */
    class?: string;
}
declare const Notification: import("svelte").Component<Props, {}, "">;
type Notification = ReturnType<typeof Notification>;
export default Notification;
