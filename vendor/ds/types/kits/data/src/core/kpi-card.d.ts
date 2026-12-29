export type KpiDeltaDirection = "increase" | "decrease" | "unchanged";
/** Which direction of change is good news for this metric. */
export type KpiPolarity = "higher-is-better" | "lower-is-better" | "neutral";
/** What a delta means, independent of its sign. */
export type KpiDeltaSentiment = "improvement" | "regression" | "neutral";
export declare function kpiDeltaDirection(delta: number): KpiDeltaDirection;
export declare function kpiDeltaSentiment(delta: number, polarity?: KpiPolarity): KpiDeltaSentiment;
export { KPI_CARD_TONES, type KpiCardTone, KPI_CARD_VARIANTS, type KpiCardVariant } from "../kpi-card.variants";
export declare function formatKpiDelta(delta: number, suffix?: string): string;
