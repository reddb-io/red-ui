import type { IsometricBlockContract } from "./core/contracts/isometricblock";
interface Props extends IsometricBlockContract {
    /** Additional root classes. */
    class?: string;
}
declare const IsometricBlock: import("svelte").Component<Props, {}, "">;
type IsometricBlock = ReturnType<typeof IsometricBlock>;
export default IsometricBlock;
