export type { ActivityTimelineEvent, ActivityTimelineRow } from "./activity-timeline";
import { type ActivityTimelineRow } from "./activity-timeline";
interface Props {
    /** Accessible title for the timeline. */
    label: string;
    /** Activities and their child event intervals. */
    rows: readonly ActivityTimelineRow[];
    /** Optional finite, increasing time bounds. */
    domain?: readonly [number, number];
    /** Formats exact event times in the accessible list. */
    formatTime?: (value: number) => string;
    /** Visible text for the scroll control. */
    endLabel?: string;
    /** Additional outer classes. */
    class?: string;
}
declare const ActivityTimeline: import("svelte").Component<Props, {}, "">;
type ActivityTimeline = ReturnType<typeof ActivityTimeline>;
export default ActivityTimeline;
