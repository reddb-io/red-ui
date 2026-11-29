import type { LinkPreviewContract } from "./core/contracts/linkpreview";
import type { Snippet } from "svelte";
import type { HTMLAnchorAttributes } from "svelte/elements";
interface Props extends LinkPreviewContract, Omit<HTMLAnchorAttributes, "aria-controls" | "aria-expanded" | "aria-haspopup" | "children" | "class" | "href" | "role"> {
    /** Called with the next open state (ADR 0026's open dialect). */
    onopenchange?: (open: boolean) => void;
    /** Optional custom link content. */
    trigger?: Snippet;
    /** Caller-owned preview content. */
    children?: Snippet;
    /** Extra classes merged onto the preview surface. */
    class?: string;
}
declare const LinkPreview: import("svelte").Component<Props, {}, "open">;
type LinkPreview = ReturnType<typeof LinkPreview>;
export default LinkPreview;
