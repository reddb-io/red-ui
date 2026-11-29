import type { ProductListContract } from "../core/contracts/productlist";
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { ProductListItem } from "./product-list.behavior";
interface Props extends ProductListContract, Omit<HTMLAttributes<HTMLUListElement>, keyof ProductListContract | "children" | "class"> {
    /** Caller-owned product entries with native content snippets. */
    items: readonly ProductListItem[];
    /** Caller-owned empty state, rendered as the collection's only item. */
    empty?: Snippet;
    /** Extra classes, merged over the root slot's own, onto the GridList. */
    class?: string;
}
declare const ProductList: import("svelte").Component<Props, {}, "">;
type ProductList = ReturnType<typeof ProductList>;
export default ProductList;
