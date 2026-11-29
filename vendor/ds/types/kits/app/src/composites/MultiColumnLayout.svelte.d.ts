import type { MultiColumnLayoutContract } from "../core/contracts/multicolumnlayout";
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends MultiColumnLayoutContract, Omit<HTMLAttributes<HTMLDivElement>, keyof MultiColumnLayoutContract | "class"> {
    /** Leading column content. */
    start?: Snippet;
    /** Primary column content. */
    children?: Snippet;
    /** Optional trailing column; its presence selects the three-column form. */
    end?: Snippet;
    /** Extra classes merged onto the layout's container. */
    class?: string;
}
declare const MultiColumnLayout: import("svelte").Component<Props, {}, "">;
type MultiColumnLayout = ReturnType<typeof MultiColumnLayout>;
export default MultiColumnLayout;
