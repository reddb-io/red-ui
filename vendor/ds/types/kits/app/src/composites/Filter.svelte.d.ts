import type { FilterContract } from "../core/contracts/filter";
import type { HTMLFieldsetAttributes } from "svelte/elements";
interface Props extends FilterContract, Omit<HTMLFieldsetAttributes, keyof FilterContract | "children" | "class" | "name"> {
    /** Extra classes, merged over the root slot's own, onto the ToggleGroup's fieldset. */
    class?: string;
    /** Called with the chosen option's value whenever the active filter changes. */
    onvaluechange?: (value: string) => void;
}
declare const Filter: import("svelte").Component<Props, {}, "value">;
type Filter = ReturnType<typeof Filter>;
export default Filter;
