import { type ChartTooltipPayload } from "./core/chart-tooltip";
/**
 * Draws the tooltip in the browser's top layer, so neither a short plot, a card nor a
 * scrolling table cuts it, and keeps it inside the window. Returns the cleanup.
 */
export declare function showChartTooltip(card: HTMLElement, payload: ChartTooltipPayload): () => void;
