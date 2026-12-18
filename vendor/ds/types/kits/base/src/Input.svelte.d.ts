import type { HTMLInputAttributes } from "svelte/elements";
import { type InputSize } from "./input.variants";
interface Props extends Omit<HTMLInputAttributes, "class" | "value" | "size"> {
    /** The current value. Bindable: `bind:value` follows every keystroke. */
    value?: HTMLInputAttributes["value"];
    /** Called with the new value on every input; the native `oninput` still receives the Event. */
    onvaluechange?: (value: HTMLInputAttributes["value"]) => void;
    /** The native input element, available for imperative focus or selection. */
    ref?: HTMLInputElement;
    /** `xs`, `sm`, `md` (default) or `lg`, each relative to Density; `sm` to `lg` match Button's `size`. */
    size?: InputSize | null;
    /** The native `size` attribute: the visible width in characters. */
    htmlSize?: number;
    /** Extra classes, merged over the canonical appearance. */
    class?: string;
}
declare const Input: import("svelte").Component<Props, {}, "value" | "ref">;
type Input = ReturnType<typeof Input>;
export default Input;
