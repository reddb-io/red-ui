export type { SelectOption } from "./core/choices";
import { type SelectOption } from "./core/choices";
import type { SearchOptions } from "./core/choice-search";
import type { SearchSelectContract } from "./core/contracts/searchselect";
import type { Snippet } from "svelte";
import type { HTMLSelectAttributes } from "svelte/elements";
import { type SelectEmphasis, type SelectSize } from "./select.variants";
interface Props extends Omit<HTMLSelectAttributes, "children" | "class" | "value" | "size" | "placeholder">, Pick<SearchSelectContract, "searchPlaceholder" | "emptyText"> {
    /** Hint for the empty trigger. Null uses the empty option label or the default hint. */
    placeholder?: string | null;
    /** The native option and optgroup content. */
    children?: Snippet;
    /** Flat caller-owned choices for compositions that do not need custom option markup. */
    options?: readonly SelectOption[];
    /** Performs an API search. Defaults to local fuzzy matching. */
    searchOptions?: SearchOptions;
    /** The native select, available for imperative focus. */
    ref?: HTMLSelectElement;
    /** Current native value, bindable for canonical compositions. */
    value?: HTMLSelectAttributes["value"];
    /** Initial uncontrolled native value, including arrays for multiple selection. */
    defaultValue?: HTMLSelectAttributes["value"];
    /** Called with the newly selected value; the native `onchange` still receives the Event. */
    onvaluechange?: (value: string) => void;
    /** `xs`, `sm`, `md` (default) or `lg`, each relative to Density; `sm` to `lg` match Button's `size`. */
    size?: SelectSize | null;
    /** `default` or `strong`: `strong` sets the chosen value in bold, for a value that is the row's subject (an HTTP method, a status). */
    emphasis?: SelectEmphasis;
    /** The native `size` attribute: the number of visible rows. */
    htmlSize?: number;
    /** Extra classes, merged over the canonical appearance. */
    class?: string;
}
declare const Select: import("svelte").Component<Props, {}, "value" | "ref">;
type Select = ReturnType<typeof Select>;
export default Select;
