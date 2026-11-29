import type { ProductQuickviewContract } from "../core/contracts/productquickview";
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends ProductQuickviewContract, Omit<HTMLAttributes<HTMLDivElement>, keyof ProductQuickviewContract | "children" | "class" | "title"> {
    /**
     * Custom content for the opening Button; `triggerLabel` stays its accessible name, so words it
     * shows must appear, in order, in `triggerLabel`, ideally first (WCAG 2.5.3, Label in Name):
     * `Quick view` shown, `Quick view Field notes` named.
     */
    trigger?: Snippet;
    /** Caller-owned product imagery, including its own alternative text. */
    media?: Snippet;
    /** Caller-owned product detail and controls. */
    children?: Snippet;
    /** Controls for the dialog's action region; it receives `{ close }` to dismiss the dialog. */
    actions?: Snippet<[{
        close: () => void;
    }]>;
    /** Extra classes, merged over the root slot's own, onto the wrapper around the dialog. */
    class?: string;
}
declare const ProductQuickview: import("svelte").Component<Props, {}, "">;
type ProductQuickview = ReturnType<typeof ProductQuickview>;
export default ProductQuickview;
