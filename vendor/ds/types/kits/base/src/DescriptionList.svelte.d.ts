import type { HTMLAttributes } from "svelte/elements";
import { type DescriptionListGap, type DescriptionListItem, type DescriptionListSize } from "./description-list.variants";
interface Props extends Omit<HTMLAttributes<HTMLDListElement>, "class"> {
    /**
     * The term and detail pairs, in order; each side is a string or a Snippet. Renders nothing when
     * omitted.
     */
    items?: readonly DescriptionListItem[];
    /** Density-owned space between and within items: `sm`, `md` (the default) or `lg`. */
    gap?: DescriptionListGap;
    /** Subtle hairline separators between consecutive rows. Defaults to `true`. */
    dividers?: boolean;
    /**
     * Each pair's row: `xs` exactly row-xs in the caption role and `sm` exactly row-sm, for a dense
     * readout; `md` (the default) the padded rows `gap` sets; `lg` those rows with the lg control
     * height as their floor.
     */
    size?: DescriptionListSize;
    /** Extra classes merged onto the `dl` root. */
    class?: string;
}
declare const DescriptionList: import("svelte").Component<Props, {}, "">;
type DescriptionList = ReturnType<typeof DescriptionList>;
export default DescriptionList;
