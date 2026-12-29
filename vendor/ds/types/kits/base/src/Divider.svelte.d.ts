import type { HTMLAttributes } from "svelte/elements";
import type { FieldSize } from "./core/control-size";
import { type DividerOrientation } from "./divider.variants";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "class" | "role" | "children"> {
    /** Direction of both the separator semantics and its painted rule. */
    orientation?: DividerOrientation;
    /** Caption drawn between two rules and announced as the separator's name. Horizontal only: a vertical rule draws no label. */
    label?: string;
    /** The size of the label and of the space around the rule, relative to Density; the rule stays a hairline. Defaults to `md`. */
    size?: FieldSize;
    /** Extra classes merged onto the canonical rule. */
    class?: string;
}
declare const Divider: import("svelte").Component<Props, {}, "">;
type Divider = ReturnType<typeof Divider>;
export default Divider;
