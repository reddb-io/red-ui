export interface ChartTooltipItem {
    readonly id?: string;
    readonly label: string;
    readonly value: string;
    readonly color?: string;
    readonly detail?: string;
}
export interface ChartTooltipPayload {
    /** Pointer or anchor X coordinate relative to the plot container (px). */
    readonly x: number;
    /** Pointer or anchor Y coordinate relative to the plot container (px). */
    readonly y: number;
    /** Container width (px) for smart left/right edge flipping. */
    readonly containerWidth: number;
    /** Container height (px) for smart top/bottom edge clamping. */
    readonly containerHeight: number;
    /** Primary heading (timestamp, category, slice name, bin range). */
    readonly title?: string;
    /** Optional subtitle or aggregate summary (e.g. share %, delta). */
    readonly subtitle?: string;
    /** Structured series/value rows shown with swatches and tabular numbers. */
    readonly items: readonly ChartTooltipItem[];
}
/**
 * A lone reading takes one line, its sample beside its value: the chart's own title already
 * names it. Several readings keep the sample as their heading.
 */
export declare function tooltipReading(sample: string, items: readonly ChartTooltipItem[], alone: boolean): Pick<ChartTooltipPayload, "title" | "items">;
export interface TooltipPlacement {
    readonly left: number;
    readonly top: number;
    readonly flipX: boolean;
    readonly flipY: boolean;
}
/**
 * Computes smart clamped tooltip placement so a floating hover card never
 * clips outside its chart container or covers the hovered mark.
 */
export declare function computeTooltipPlacement(x: number, y: number, containerWidth: number, containerHeight: number, offset?: number): TooltipPlacement;
/**
 * Parses a VisualizationMark accessible label (e.g. `"Latency: 42ms (34.2%)"`
 * or `"CPU: 82 · Memory: 64"`) into structured title + tooltip items.
 */
export declare function parseMarkTooltip(label: string, titleFallback?: string, color?: string): {
    title?: string;
    items: ChartTooltipItem[];
};
