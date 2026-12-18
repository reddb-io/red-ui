export interface Domain {
    readonly min: number;
    readonly max: number;
}
export interface SamplePoint {
    readonly x: number;
    readonly y: number;
}
export interface HistogramBin {
    readonly x0: number;
    readonly x1: number;
    readonly count: number;
}
export interface Bounds {
    readonly minX: number;
    readonly minY: number;
    readonly maxX: number;
    readonly maxY: number;
}
export interface Viewport {
    readonly x: number;
    readonly y: number;
    readonly zoom: number;
}
export type VizMotionLevel = "calm" | "tactile" | "expressive" | "playful";
export interface VizMotionPolicy {
    readonly streamingInterpolation: boolean;
    readonly layoutMorphMs: number;
    readonly focusDimOpacity: number;
    readonly panInertia: boolean;
}
export type VizState = "ready" | "loading" | "empty" | "error" | "truncated";
export interface VizInteraction {
    readonly hoveredId: string | null;
    readonly selectedIds: readonly string[];
    readonly brushRange: readonly [number, number] | null;
    readonly viewport: Viewport;
}
export type GraphLayoutKind = "stress" | "radial" | "force";
export interface GraphNodeInput {
    readonly id: string;
    readonly label: string;
    readonly group: number;
    readonly radius: number;
}
export interface GraphEdgeInput {
    readonly id: string;
    readonly source: string;
    readonly target: string;
    readonly weight: number;
}
export interface PositionedNode extends GraphNodeInput {
    readonly x: number;
    readonly y: number;
    readonly degree: number;
}
export interface SceneEdge extends GraphEdgeInput {
    readonly sourceIndex: number;
    readonly targetIndex: number;
}
export interface SceneGraph {
    readonly layout: GraphLayoutKind;
    readonly nodes: readonly PositionedNode[];
    readonly edges: readonly SceneEdge[];
    readonly bounds: Bounds;
}
export interface FocusedGraphState {
    readonly activeNode: string | null;
    readonly highlightedNodes: ReadonlySet<string>;
    readonly highlightedEdges: ReadonlySet<string>;
}
export declare const MIN_ZOOM = 0.1;
export declare const MAX_ZOOM = 12;
export declare function vizMotionPolicy(level: VizMotionLevel, reducedMotion?: boolean): VizMotionPolicy;
export declare function finiteDomain(values: readonly number[], explicit?: Domain): Domain;
export declare function projectValue(value: number, domain: Domain, rangeStart: number, rangeEnd: number): number;
export declare function niceTicks(domain: Domain, targetCount?: number): number[];
export declare function histogramBins(values: readonly number[], binCount: number): HistogramBin[];
/** Largest-Triangle-Three-Buckets (LTTB) downsampling — matches `native/viz-core/src/downsample.rs`. */
export declare function lttbDownsample(data: readonly SamplePoint[], threshold: number): SamplePoint[];
export declare function worldToScreen(vp: Viewport, wx: number, wy: number): [number, number];
export declare function screenToWorld(vp: Viewport, sx: number, sy: number): [number, number];
export declare function fitBounds(bounds: Bounds, stageW: number, stageH: number, padding?: number): Viewport;
export declare function zoomAtPoint(vp: Viewport, factor: number, anchorX: number, anchorY: number): Viewport;
/** Deterministic 2D graph layout matching `native/viz-core/src/graph.rs` 1:1. */
export declare function computeGraphLayout(nodesIn: readonly GraphNodeInput[], edgesIn: readonly GraphEdgeInput[], layout?: GraphLayoutKind, iterations?: number): SceneGraph;
export declare function focusNeighborhood(scene: SceneGraph, focusId: string | null): FocusedGraphState;
/** Spatial quadtree for O(log N) hit-testing matching `native/viz-core/src/graph.rs`. */
export declare class Quadtree {
    private readonly bounds;
    private readonly capacity;
    private entries;
    private children;
    static build(scene: SceneGraph): Quadtree;
    private constructor();
    private contains;
    private insert;
    private insertChild;
    hitTest(wx: number, wy: number, tolerance?: number): number | null;
    private search;
}
export type VizScaleMode = "linear" | "log" | "normalized";
export type VizDensityTier = "tiny" | "compact" | "comfortable" | "spacious";
export type VizLegendPlacement = "hidden" | "inline-header" | "bottom";
export type VizAnnotationTone = "neutral" | "info" | "success" | "warning" | "danger";
export type CompactUnit = "number" | "bytes" | "duration-ms" | "percent";
export interface VizDensityProfile {
    readonly showAxes: boolean;
    readonly showGrid: boolean;
    readonly showStatsFooter: boolean;
    readonly legend: VizLegendPlacement;
    readonly maxTicks: number;
}
export declare function vizDensityProfile(tier: VizDensityTier): VizDensityProfile;
export interface VizReferenceLine {
    readonly id: string;
    readonly value: number;
    readonly label: string;
    readonly tone?: VizAnnotationTone;
    readonly dashed?: boolean;
}
export interface VizThresholdBand {
    readonly id: string;
    readonly from: number;
    readonly to: number;
    readonly label?: string;
    readonly tone?: VizAnnotationTone;
}
export interface VizEventAnnotation {
    readonly id: string;
    readonly x: number;
    readonly label: string;
    readonly tone?: VizAnnotationTone;
}
export interface VizPinnedPoint {
    readonly x: number;
    readonly y: number;
    readonly label: string;
    readonly seriesId?: string;
}
export interface VizComparisonDelta {
    readonly deltaY: number;
    readonly percentChange: number | null;
    readonly deltaX: number;
}
export declare function computeComparisonDelta(a: VizPinnedPoint, bX: number, bY: number): VizComparisonDelta;
/** A shared pin identifies an instant. Both readings must come from the receiving series. */
export declare function compareSeriesAtPin(pin: VizPinnedPoint, samples: ReadonlyMap<number, number>, currentX: number): VizComparisonDelta | null;
export interface MinMaxAvgBucket {
    readonly x: number;
    readonly x0: number;
    readonly x1: number;
    readonly min: number;
    readonly max: number;
    readonly avg: number;
    readonly count: number;
}
/** Min-Max-Avg bucket downsampling — mirrors `native/viz-core/src/downsample.rs`. */
export declare function downsampleMinMaxAvg(data: readonly SamplePoint[], buckets: number): MinMaxAvgBucket[];
/** Resolves vertical overlaps for direct end-of-line series labels within `[minY, maxY]`. */
export declare function solveLabelCollisions(targets: readonly number[], minGap: number, minY: number, maxY: number): number[];
/** Compact tabular number formatting (SI, IEC bytes, duration ms, percent). */
export declare function formatCompactNumber(value: number, unit?: CompactUnit): string;
/** Smooth Y-axis stabilizer for live streaming charts — mirrors `native/viz-core/src/stream.rs`. */
export interface YAxisHysteresis {
    update(observed: Domain): Domain;
    reset(): void;
}
export declare function createYAxisHysteresis(options?: {
    headroomRatio?: number;
    decayRate?: number;
    floor?: number;
}): YAxisHysteresis;
/** Transforms a numeric value according to analytical scale mode (`linear`, `log`, `normalized`). */
export declare function transformScaleValue(value: number, mode: VizScaleMode, baseline?: number): number;
/** Computes concise summary statistics (`min`, `avg`, `p95`, `max`) for VizFrame footers. */
export interface VizSummaryStats {
    readonly min: number;
    readonly avg: number;
    readonly p95: number;
    readonly max: number;
    readonly count: number;
}
export declare function computeSummaryStats(values: readonly number[]): VizSummaryStats | null;
