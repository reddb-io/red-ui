import type { CardHeadingContract } from "../core/contracts/cardheading";
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends CardHeadingContract, Omit<HTMLAttributes<HTMLDivElement>, keyof CardHeadingContract | "class" | "title"> {
    /**
     * Controls rendered at the end of the heading row; they wrap below the title when the row is
     * narrow.
     */
    actions?: Snippet;
    /** Extra classes, merged over the heading's own, onto the root element. */
    class?: string;
}
declare const CardHeading: import("svelte").Component<Props, {}, "">;
type CardHeading = ReturnType<typeof CardHeading>;
export default CardHeading;
