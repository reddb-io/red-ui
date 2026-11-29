import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends Omit<HTMLAttributes<HTMLElement>, "class"> {
    /** The deck's accessible name; it makes the deck a named region of the page. */
    label: string;
    /** Extra classes merged onto the deck. */
    class?: string;
    /** The slides, each a SlideFrame or a slide layout. */
    children?: Snippet;
}
declare const Deck: import("svelte").Component<Props, {}, "">;
type Deck = ReturnType<typeof Deck>;
export default Deck;
