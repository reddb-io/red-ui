import { type Snippet } from "svelte";
import { type ToggleGroupContract } from "./core/toggle-group";
import type { HTMLFieldsetAttributes } from "svelte/elements";
import { type ToggleGroupOption } from "./toggle-group.variants";
interface Props extends ToggleGroupContract, Omit<HTMLFieldsetAttributes, "children" | "class" | "name" | "disabled"> {
    /** Extra classes merged onto the native fieldset. */
    class?: string;
    /** Non-interactive visual content per segment, e.g. an Icon. The option label stays its accessible name. */
    optionContent?: Snippet<[ToggleGroupOption]>;
    /** Called with a newly selected option; reset does not emit a user change. */
    onvaluechange?: (value: string) => void;
}
declare const ToggleGroup: import("svelte").Component<Props, {}, "value">;
type ToggleGroup = ReturnType<typeof ToggleGroup>;
export default ToggleGroup;
