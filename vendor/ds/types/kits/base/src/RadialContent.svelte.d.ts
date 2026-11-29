import type { RadialContentContract } from "./core/contracts/radialcontent";
interface Props extends RadialContentContract {
    /** Extra classes merged on the central composition. */
    class?: string;
}
declare const RadialContent: import("svelte").Component<Props, {}, "">;
type RadialContent = ReturnType<typeof RadialContent>;
export default RadialContent;
