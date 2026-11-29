export type { ScheduleMarker, ScheduleWindow } from "./core/schedule-overlays";
export type { TimeInterval } from "./intervals";
export type { VisualizationSize } from "./visualization";
import type { GanttContract } from "./core/contracts/gantt";
interface Props extends GanttContract {
    /** Reports expanded or collapsed hierarchy state. */
    oncollapsedchange?: (ids: readonly string[]) => void;
    /** Reports selection for application-owned filtering or detail navigation. */
    onselectedchange?: (id: string) => void;
    /** Extra classes on the outer figure. */
    class?: string;
}
declare const Gantt: import("svelte").Component<Props, {}, "selected" | "collapsed">;
type Gantt = ReturnType<typeof Gantt>;
export default Gantt;
