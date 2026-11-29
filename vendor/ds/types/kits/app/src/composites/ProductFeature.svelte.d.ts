import type { ProductFeatureContract } from "../core/contracts/productfeature";
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends ProductFeatureContract, Omit<HTMLAttributes<HTMLDivElement>, keyof ProductFeatureContract | "children" | "class" | "title"> {
    /** Caller-owned product imagery, including its own alternative text. */
    media: Snippet;
    /** Optional body of the feature, rendered under the heading. */
    children?: Snippet;
    /** Optional links or controls, rendered after the body. */
    actions?: Snippet;
    /** Extra classes, merged over the root slot's own, onto the media-object root. */
    class?: string;
}
declare const ProductFeature: import("svelte").Component<Props, {}, "">;
type ProductFeature = ReturnType<typeof ProductFeature>;
export default ProductFeature;
