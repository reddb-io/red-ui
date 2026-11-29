import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { type ListGap } from "./list.variants";
interface Props extends Omit<HTMLAttributes<HTMLUListElement>, "class"> {
    /** Render an ordered list instead of the default unordered list. */
    ordered?: boolean;
    /** Density-owned space between items. */
    gap?: ListGap;
    /** Extra classes merged onto the semantic collection. */
    class?: string;
    /** The list items, usually `li` elements. */
    children?: Snippet;
}
declare const List: import("svelte").Component<Props, {}, "">;
type List = ReturnType<typeof List>;
export default List;
