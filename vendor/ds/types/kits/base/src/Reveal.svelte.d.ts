import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { type RevealDirection } from "./core/reveal";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "class"> {
    /** The edge content enters from. */
    direction?: RevealDirection;
    /** Milliseconds to wait before entering. */
    delay?: number;
    /** Show the entry range while tuning a composition. */
    debug?: boolean;
    /** Extra classes merged onto the primitive. */
    class?: string;
    /** Content that enters the viewport with the reveal. */
    children?: Snippet;
}
declare const Reveal: import("svelte").Component<Props, {
    RevealDirection: typeof RevealDirection;
}, "">;
type Reveal = ReturnType<typeof Reveal>;
export default Reveal;
