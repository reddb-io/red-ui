import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { type ContentMaskShape } from "./content-mask.variants";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "class"> {
    /** The named geometry that clips the caller-owned content. */
    shape: ContentMaskShape;
    /** Content keeps its own semantics, accessible name, and interaction. */
    children: Snippet;
    /** Extra classes merged onto the structural boundary. */
    class?: string;
}
declare const ContentMask: import("svelte").Component<Props, {}, "">;
type ContentMask = ReturnType<typeof ContentMask>;
export default ContentMask;
