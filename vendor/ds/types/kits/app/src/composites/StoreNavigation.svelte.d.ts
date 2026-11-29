import type { StoreNavigationContract } from "../core/contracts/storenavigation";
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends StoreNavigationContract, Omit<HTMLAttributes<HTMLElement>, keyof StoreNavigationContract | "class"> {
    /** Optional banner rendered above the navbar, such as a promotion or shipping notice. */
    announcement?: Snippet;
    /** Optional content at the start of the bar, usually the store's logo or name. */
    brand?: Snippet;
    /** Optional controls at the end of the bar, such as search, account or cart buttons. */
    actions?: Snippet;
    /**
     * Extra classes, merged over the root slot's own, onto the wrapper around the announcement and
     * navbar.
     */
    class?: string;
}
declare const StoreNavigation: import("svelte").Component<Props, {}, "">;
type StoreNavigation = ReturnType<typeof StoreNavigation>;
export default StoreNavigation;
