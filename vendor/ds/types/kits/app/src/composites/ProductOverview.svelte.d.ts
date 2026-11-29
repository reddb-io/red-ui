import type { ProductOverviewContract } from "../core/contracts/productoverview";
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends ProductOverviewContract, Omit<HTMLAttributes<HTMLElement>, keyof ProductOverviewContract | "children" | "class" | "title"> {
    /**
     * Caller-owned product imagery, including its own alternative text. Optional when `image` is
     * given; one of the two is required.
     */
    media?: Snippet;
    /** Caller-owned product detail, options, or fulfilment information. */
    children?: Snippet;
    /** Caller-owned canonical purchase controls. */
    actions?: Snippet;
    /** Extra classes, merged over the root slot's own, onto the `section` element. */
    class?: string;
}
declare const ProductOverview: import("svelte").Component<Props, {}, "">;
type ProductOverview = ReturnType<typeof ProductOverview>;
export default ProductOverview;
