export type { ProjectionPoint, ProjectionMetric, ProjectionAnnotation, ProjectionChartContract } from "./projection-chart";
import { type ProjectionChartContract } from "./projection-chart";
interface Props extends ProjectionChartContract {
    /** Additional surface classes. */
    class?: string;
}
declare const ProjectionChart: import("svelte").Component<Props, {}, "">;
type ProjectionChart = ReturnType<typeof ProjectionChart>;
export default ProjectionChart;
