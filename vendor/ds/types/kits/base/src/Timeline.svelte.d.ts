export type { TimelineItem } from "./core/timeline";
import type { FieldSize } from "./core/control-size";
import type { TimelineItem } from "./core/timeline";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends Omit<HTMLAttributes<HTMLOListElement>, "class"> {
    /**
     * The entries in display order; each has a `title`, a machine-readable `datetime`, visible
     * `time` text, and optionally a `description` and an `href` that makes the title a link.
     */
    items: readonly TimelineItem[];
    /** Accessible name of the list; defaults to `Timeline`. */
    label?: string;
    /** The size of the markers, the text and the space between entries, relative to Density. Defaults to `md`. */
    size?: FieldSize;
    /** Extra classes, merged over the root slot's own. */
    class?: string;
}
declare const Timeline: import("svelte").Component<Props, {}, "">;
type Timeline = ReturnType<typeof Timeline>;
export default Timeline;
