import type { SchemaPlotContract } from "../core/contracts/schemaplot";
interface Props extends SchemaPlotContract {
    onselectedchange?: (id: string) => void;
    class?: string;
}
declare const SchemaPlot: import("svelte").Component<Props, {}, "selected">;
type SchemaPlot = ReturnType<typeof SchemaPlot>;
export default SchemaPlot;
