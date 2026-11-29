import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "class"> {
    /** Width divided by height. Any positive ratio is supported. */
    ratio?: number;
    /** Extra classes merged onto the structural boundary. */
    class?: string;
    /** Media or other content placed inside the ratio-bound boundary. */
    children?: Snippet;
}
declare const AspectRatio: import("svelte").Component<Props, {}, "">;
type AspectRatio = ReturnType<typeof AspectRatio>;
export default AspectRatio;
