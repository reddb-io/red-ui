export type { BreadcrumbItem } from "./core/breadcrumbs";
import type { BreadcrumbItem } from "./core/breadcrumbs";
interface Props {
    /**
     * The trail in order. An item with `current` marks the page you are on; one without `href` is
     * plain text.
     */
    items: readonly BreadcrumbItem[];
    /** Accessible name of the navigation landmark. Defaults to `Breadcrumbs`. */
    label?: string;
    /**
     * Opt in to emitting the trail as a schema.org `BreadcrumbList` JSON-LD block (ADR 0028).
     * `true` keeps each `href` as written; `{ origin }` resolves root-relative hrefs to absolute
     * URLs, which search engines expect. Defaults to `false`, so a page that already emits the
     * trail elsewhere never emits it twice.
     */
    structuredData?: boolean | {
        origin: string;
    };
    /** Extra classes merged onto the `nav` root. */
    class?: string;
}
declare const Breadcrumbs: import("svelte").Component<Props, {}, "">;
type Breadcrumbs = ReturnType<typeof Breadcrumbs>;
export default Breadcrumbs;
