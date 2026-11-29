import type { CheckoutFormContract } from "../core/contracts/checkoutform";
import type { Snippet } from "svelte";
import type { HTMLFormAttributes } from "svelte/elements";
import { type CheckoutSection } from "./checkout-form.variants";
interface Props extends CheckoutFormContract, Omit<HTMLFormAttributes, keyof CheckoutFormContract | "children" | "class"> {
    /** Caller-owned groups whose controls use native Svelte input attributes. */
    sections?: readonly CheckoutSection[];
    /** Advanced seam for caller-owned controls and grouped business content. */
    children?: Snippet;
    /** Caller-owned submit and secondary actions. */
    actions?: Snippet;
    /** Extra classes, merged over the root slot's own, onto the form. */
    class?: string;
}
declare const CheckoutForm: import("svelte").Component<Props, {}, "">;
type CheckoutForm = ReturnType<typeof CheckoutForm>;
export default CheckoutForm;
