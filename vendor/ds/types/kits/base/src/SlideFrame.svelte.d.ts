import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { type SlideSurface } from "./slide-frame.variants";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "class" | "role"> {
    /** The slide's accessible name, announced with the "slide" role description. */
    label: string;
    /** The slide's position in its deck, shown in the bottom margin when given. */
    number?: number;
    /** How many slides the deck has; shown after `number` when both are given. */
    total?: number;
    /** The ground the slide is set on: the page `background` (default) or the `raised` elevation. */
    surface?: SlideSurface;
    /** Extra classes merged onto the frame. */
    class?: string;
    /** The slide's content, laid out inside the safe title area of the canvas. */
    children?: Snippet;
}
declare const SlideFrame: import("svelte").Component<Props, {}, "">;
type SlideFrame = ReturnType<typeof SlideFrame>;
export default SlideFrame;
