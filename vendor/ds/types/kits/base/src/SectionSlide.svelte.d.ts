import type { HTMLAttributes } from "svelte/elements";
import type { HeadingLevel } from "./heading.variants";
import type { SlideSurface } from "./slide-frame.variants";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "class" | "role" | "title"> {
    /** The section's title, set in the display role. */
    title: string;
    /** A micro-label above the title, such as "Part 2". */
    eyebrow?: string;
    /** One line on what the section covers, in the heading role and secondary ink. */
    summary?: string;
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
declare const SectionSlide: import("svelte").Component<Props, {}, "">;
type SectionSlide = ReturnType<typeof SectionSlide>;
export default SectionSlide;
