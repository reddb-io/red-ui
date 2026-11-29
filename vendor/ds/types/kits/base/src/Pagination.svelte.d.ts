export type { PaginationPage } from "./core/pagination";
import type { PaginationPage } from "./core/pagination";
interface Props {
    /**
     * The page links in display order; each carries its page number and `href`, and `current`
     * marks the page being viewed.
     */
    pages: readonly PaginationPage[];
    /** Accessible name of the navigation landmark; defaults to `Pagination`. */
    label?: string;
    /** Extra classes, merged over the root slot's own. */
    class?: string;
}
declare const Pagination: import("svelte").Component<Props, {}, "">;
type Pagination = ReturnType<typeof Pagination>;
export default Pagination;
