import type { OrderHistoryContract } from "../core/contracts/orderhistory";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends OrderHistoryContract, Omit<HTMLAttributes<HTMLElement>, keyof OrderHistoryContract | "class" | "title"> {
    /** Extra classes, merged over the root slot's own, onto the `section` element. */
    class?: string;
}
declare const OrderHistory: import("svelte").Component<Props, {}, "">;
type OrderHistory = ReturnType<typeof OrderHistory>;
export default OrderHistory;
