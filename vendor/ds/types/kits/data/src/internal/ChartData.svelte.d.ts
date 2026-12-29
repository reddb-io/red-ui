import type { Snippet } from "svelte";
interface Props {
    label: string;
    count: number;
    /** Each mark's select is also a row's button here (WCAG 2.5.8). */
    equivalent?: boolean;
    floating?: boolean;
    columns?: readonly string[];
    rows?: readonly {
        id: string;
        cells: readonly string[];
    }[];
    /** The table itself, for a chart whose rows carry controls. */
    children?: Snippet;
}
declare const ChartData: import("svelte").Component<Props, {}, "">;
type ChartData = ReturnType<typeof ChartData>;
export default ChartData;
