export type { PaginationPage } from "./core/pagination";
import { type ControlSize } from "./core/control-size";
import { type PaginationPage } from "./core/pagination";
interface Props {
    /**
     * The pages in display order; each carries its page number, an `href` when it is a link,
     * and `current` marks the page being viewed.
     */
    pages: readonly PaginationPage[];
    /** Accessible name of the navigation landmark; defaults to `Pagination`. */
    label?: string;
    /**
     * Reports the page a person chose. Given, every page is a button that calls it instead of a
     * link, for state-local pagers such as the Data `DataTable`.
     */
    onpagechange?: (page: number) => void;
    /** Visible name of a Previous control before the pages (link with `rel="prev"` or button with `onpagechange`). */
    previousLabel?: string;
    /** Visible name of a Next control after the pages (link with `rel="next"` or button with `onpagechange`). */
    nextLabel?: string;
    /** Explicit Previous destination in link mode; defaults to the previous listed page's `href`. */
    previousHref?: string;
    /** Explicit Next destination in link mode; defaults to the next listed page's `href`. */
    nextHref?: string;
    /** Total number of pages, so Next disables on the last page when `pages` lists only a window. Defaults to the highest listed page. */
    pageCount?: number;
    /** Polite live text after the controls announcing the position, such as `Page 2 of 9`. */
    status?: string;
    /** The size of every page and step, relative to Density. Defaults to the group's, or `sm`. */
    size?: ControlSize;
    /** Extra classes, merged over the root slot's own. */
    class?: string;
}
declare const Pagination: import("svelte").Component<Props, {}, "">;
type Pagination = ReturnType<typeof Pagination>;
export default Pagination;
