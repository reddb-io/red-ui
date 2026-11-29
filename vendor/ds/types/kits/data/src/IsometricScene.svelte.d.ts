export type { IsometricItem } from "./isometric";
import type { IsometricSceneContract } from "./core/contracts/isometricscene";
interface Props extends IsometricSceneContract {
    /** Additional root classes. */
    class?: string;
}
declare const IsometricScene: import("svelte").Component<Props, {}, "">;
type IsometricScene = ReturnType<typeof IsometricScene>;
export default IsometricScene;
