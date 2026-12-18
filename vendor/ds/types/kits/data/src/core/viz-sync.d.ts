import type { VizPinnedPoint, VizScaleMode } from "../viz-core";
export interface VizSyncSnapshot {
    /** Shared inspection X value (timestamp ms or numeric index) across linked charts. */
    readonly hoverX: number | null;
    /** Optional identifier of the chart currently driving the crosshair. */
    readonly hoverSource: string | null;
    /** Shared brush-to-zoom range `[startX, endX]`, or `null` for full range. */
    readonly brushRange: readonly [number, number] | null;
    /** Globally focused series id (e.g. hovered in any legend). */
    readonly focusedSeries: string | null;
    /** Globally selected category/slice/bar for cross-filtering sibling charts. */
    readonly selectedCategory: string | null;
    /** Pinned comparison anchor `A` for delta readouts (`B - A`, `%`). */
    readonly pinnedPoint: VizPinnedPoint | null;
    /** Shared analytical scale mode (`linear`, `log`, `normalized`). */
    readonly scaleMode: VizScaleMode;
}
export interface VizSyncStore {
    getSnapshot(): VizSyncSnapshot;
    subscribe(listener: (snapshot: VizSyncSnapshot) => void): () => void;
    setHoverX(x: number | null, source?: string | null): void;
    setBrushRange(range: readonly [number, number] | null): void;
    setFocusedSeries(seriesId: string | null): void;
    toggleCategory(category: string | null): void;
    setPinnedPoint(point: VizPinnedPoint | null): void;
    togglePinnedPoint(point: VizPinnedPoint): void;
    setScaleMode(mode: VizScaleMode): void;
    resetAll(): void;
}
/** Apply an absolute filter (toolbar, node or clear) without toggling a repeated selection off. */
export declare function setVizCategory(store: VizSyncStore, category: string | null): void;
export declare function createVizSyncStore(initial?: Partial<VizSyncSnapshot>): VizSyncStore;
