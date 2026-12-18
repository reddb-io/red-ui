import { type Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { type ControlSize } from "./core/control-size";
import { type ControlGroupOrientation } from "./control-group.variants";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "class" | "role"> {
    /** The accessible name for the related controls. */
    label: string;
    /** Visual flow without changing keyboard order. */
    orientation?: ControlGroupOrientation;
    /** Shared control height propagated to nested DS controls. */
    size?: ControlSize;
    /** The group element for rare imperative access. */
    ref?: HTMLDivElement;
    /** Extra classes merged onto the group. */
    class?: string;
    /** The related controls to arrange together; `label` names them as one group. */
    children?: Snippet;
}
declare const ControlGroup: import("svelte").Component<Props, {}, "ref">;
type ControlGroup = ReturnType<typeof ControlGroup>;
export default ControlGroup;
