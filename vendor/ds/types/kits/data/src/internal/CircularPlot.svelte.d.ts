import type { Snippet } from "svelte";
import { type PieSlice, type DonutReading } from "../core/circular-chart";
import type { ChartPalette } from "../core/chart-color";
type $$ComponentProps = {
    data: readonly PieSlice[];
    label: string;
    thickness?: number;
    selected?: string | null;
    palette?: ChartPalette;
    labels: "none" | "value" | "percent";
    format: (value: number) => string;
    height: string;
    center?: Snippet<[DonutReading]>;
    onselect?: (id: string) => void;
};
declare const CircularPlot: import("svelte").Component<$$ComponentProps, {}, "">;
type CircularPlot = ReturnType<typeof CircularPlot>;
export default CircularPlot;
