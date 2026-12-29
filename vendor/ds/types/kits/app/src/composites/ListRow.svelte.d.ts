import type { ListRowContract } from "../core/contracts/listrow";
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends ListRowContract, Omit<HTMLAttributes<HTMLElement>, keyof ListRowContract | "class" | "title"> {
    /** Before the text: an icon, an avatar, a status dot. */
    leading?: Snippet;
    /** After the text, pushed to the end of the row. */
    trailing?: Snippet;
    /** A control at the row's end that acts on its own and never activates the row. */
    action?: Snippet;
    /** Full control over the text block. Replaces `title`/`description`. */
    children?: Snippet;
    /** Called with the next state when the row, as a disclosure, toggles. */
    onexpandedchange?: (expanded: boolean) => void;
    /** Extra classes, merged over the root slot's own. */
    class?: string;
}
declare const ListRow: import("svelte").Component<Props, {}, "expanded">;
type ListRow = ReturnType<typeof ListRow>;
export default ListRow;
