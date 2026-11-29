import type { ShoppingCartContract } from "../core/contracts/shoppingcart";
import type { Snippet } from "svelte";
import type { HTMLFormAttributes } from "svelte/elements";
import { type ShoppingCartItem } from "./shopping-cart.variants";
interface Props extends ShoppingCartContract, Omit<HTMLFormAttributes, keyof ShoppingCartContract | "children" | "class" | "title"> {
    /** Caller-owned cart rows with native media, detail and action snippets. */
    items: readonly ShoppingCartItem[];
    /** Caller-owned recovery content rendered when the cart has no items. */
    empty?: Snippet;
    /** Optional controls, such as checkout, rendered after the total while the cart has items. */
    actions?: Snippet;
    /** Extra classes, merged over the root slot's own, onto the form. */
    class?: string;
    /**
     * Called with the row's `id` and the typed quantity on each input; the quantity is `NaN` when
     * the field is cleared.
     */
    onquantitychange?: (id: string, quantity: number) => void;
    /**
     * Called with the row's `id` when its Remove button is pressed. Without it, no Remove buttons
     * are rendered.
     */
    onremove?: (id: string) => void;
}
declare const ShoppingCart: import("svelte").Component<Props, {}, "">;
type ShoppingCart = ReturnType<typeof ShoppingCart>;
export default ShoppingCart;
