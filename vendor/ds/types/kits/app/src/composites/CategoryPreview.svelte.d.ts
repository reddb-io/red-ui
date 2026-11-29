import type { CategoryPreviewContract } from "../core/contracts/categorypreview";
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends CategoryPreviewContract, Omit<HTMLAttributes<HTMLDivElement>, keyof CategoryPreviewContract | "children" | "class"> {
    /** Caller-owned category imagery, including its own alternative text. */
    media: Snippet;
    /** Extra classes, merged over the root slot's own, onto the underlying Card. */
    class?: string;
}
declare const CategoryPreview: import("svelte").Component<Props, {}, "">;
type CategoryPreview = ReturnType<typeof CategoryPreview>;
export default CategoryPreview;
