import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { HeadingLevel } from "./heading.variants";
import type { SlideSurface } from "./slide-frame.variants";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "class" | "role" | "title"> {
    /** The slide's title, set in the title role: say what the figure shows. */
    title: string;
    /** A micro-label above the title. */
    eyebrow?: string;
    /** The figure itself. It fills the height left under the title, so a chart should size to its parent. */
    figure: Snippet;
    /** A caption under the figure: its source, unit or period. */
    caption?: string;
    /** The title's outline level. Defaults to 2. */
    level?: HeadingLevel;
    /** The slide's accessible name. Defaults to `title`. */
    label?: string;
    /** The slide's position in its deck, shown in the bottom margin when given. */
    number?: number;
    /** How many slides the deck has; shown after `number` when both are given. */
    total?: number;
    /** The ground the slide is set on: the page `background` (default) or the `raised` elevation. */
    surface?: SlideSurface;
    /** Extra classes merged onto the frame. */
    class?: string;
}
declare const FigureSlide: import("svelte").Component<Props, {}, "">;
type FigureSlide = ReturnType<typeof FigureSlide>;
export default FigureSlide;
