import { type GraphOverlayOptions } from "./graph-overlays";
import { type ShapedGraphData } from "./graph";
export interface GraphEngineOptions extends GraphOverlayOptions {
    layout: "stress" | "force" | "radial";
}
export interface GraphEngineController {
    destroy(): void;
    zoom(ratio: number): void;
    fit(): void;
    focusNode(id: string | null): void;
    setData(data: ShapedGraphData, options?: GraphEngineOptions): void;
}
/** Keep the optional engines lazy even when a bundler inlines this module into the SSR entry. */
export declare function loadGraphEngine(): Promise<(host: HTMLElement, initialData: ShapedGraphData, interact?: ((kind: "node" | "edge", id: string) => void) | undefined, initialOptions?: GraphEngineOptions | undefined) => GraphEngineController>;
