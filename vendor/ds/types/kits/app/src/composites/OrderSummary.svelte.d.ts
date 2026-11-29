import type { OrderSummaryContract } from "../core/contracts/ordersummary";
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends OrderSummaryContract, Omit<HTMLAttributes<HTMLDivElement>, keyof OrderSummaryContract | "class" | "title"> {
    /** Optional controls rendered in the footer, such as a checkout link or button. */
    actions?: Snippet;
    /** Extra classes, merged over the root slot's own, onto the underlying Card. */
    class?: string;
}
declare const OrderSummary: import("svelte").Component<Props, {}, "">;
type OrderSummary = ReturnType<typeof OrderSummary>;
export default OrderSummary;
