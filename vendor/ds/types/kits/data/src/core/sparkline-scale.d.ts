import type { SparklineVariant } from "../chart";
/**
 * The values a Sparkline's drawing runs between, for the trend and for every mark over it: the
 * latest dot, the reference line and the point under the pointer. A line spans its readings, and
 * a flat one runs through the middle. Areas and columns stand on zero, so a run of zeros lies on
 * the floor.
 */
export declare function sparklineDomain(values: Iterable<number>, variant: SparklineVariant): readonly [low: number, high: number];
