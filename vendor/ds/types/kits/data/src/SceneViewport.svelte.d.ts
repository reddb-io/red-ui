export type { SceneBounds, SceneEngine, SceneEngineContext, SceneEngineFactory, } from "./scene-viewport";
export type { SceneAnnotation } from "./scene-annotations";
import { type Snippet } from "svelte";
import type { SceneViewportContract } from "./core/contracts/sceneviewport";
interface Props extends SceneViewportContract {
    /** Accessible static content, retained if a renderer is unavailable. */
    children: Snippet;
    /** Additional root classes. */
    class?: string;
}
declare const SceneViewport: import("svelte").Component<Props, {}, "following">;
type SceneViewport = ReturnType<typeof SceneViewport>;
export default SceneViewport;
