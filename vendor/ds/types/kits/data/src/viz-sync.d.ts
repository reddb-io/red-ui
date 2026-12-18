import { createVizSyncStore, type VizSyncSnapshot, type VizSyncStore } from "./core/viz-sync";
export { createVizSyncStore, type VizSyncSnapshot, type VizSyncStore };
export declare function provideVizSync(store?: VizSyncStore): VizSyncStore;
export declare function useVizSync(): VizSyncStore | null;
