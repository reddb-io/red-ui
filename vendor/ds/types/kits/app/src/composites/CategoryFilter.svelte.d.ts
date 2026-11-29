import type { CategoryFilterContract } from "../core/contracts/categoryfilter";
import type { HTMLFieldsetAttributes } from "svelte/elements";
interface Props extends CategoryFilterContract, Omit<HTMLFieldsetAttributes, keyof CategoryFilterContract | "children" | "class" | "name"> {
    /** @deprecated Renamed `value` (`bind:value`, ADR 0026); removed next release. */
    values?: string[];
    /** Extra classes, merged over the root slot's own, onto the fieldset. */
    class?: string;
    /** Called with the active category values after each change. */
    onvaluechange?: (value: string[]) => void;
    /** @deprecated Renamed `onvaluechange` (ADR 0026); removed next release. */
    onvalueschange?: (values: string[]) => void;
}
declare const CategoryFilter: import("svelte").Component<Props, {}, "values" | "value">;
type CategoryFilter = ReturnType<typeof CategoryFilter>;
export default CategoryFilter;
