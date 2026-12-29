import type { HTMLAttributes } from "svelte/elements";
import type { FieldSize } from "./core/control-size";
import type { Tone } from "./tone";
interface Props extends Omit<HTMLAttributes<HTMLSpanElement>, "class"> {
    /** Consumer-owned status text; this is the semantic carrier. */
    label: string;
    /** What the status means: the shared tone vocabulary. Defaults to `neutral`. */
    tone?: Tone;
    /** Draw the label beside the mark. Hidden labels remain screen-reader text. */
    showLabel?: boolean;
    /** The size of the mark and its label together, relative to Density. Defaults to `md`. */
    size?: FieldSize;
    /** Extra classes, merged over the root slot. */
    class?: string;
}
declare const StatusIndicator: import("svelte").Component<Props, {}, "">;
type StatusIndicator = ReturnType<typeof StatusIndicator>;
export default StatusIndicator;
