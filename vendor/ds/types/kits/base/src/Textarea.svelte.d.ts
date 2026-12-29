import type { HTMLTextareaAttributes } from "svelte/elements";
import { type TextareaSize } from "./textarea.variants";
interface Props extends Omit<HTMLTextareaAttributes, "class" | "value"> {
    /** The current value. Bindable: `bind:value` follows every keystroke. */
    value?: HTMLTextareaAttributes["value"];
    /** Called with the new value on every input; the native `oninput` still receives the Event. */
    onvaluechange?: (value: string) => void;
    /** Size of the insets and the text relative to Density, level with an Input of the same size. Defaults to the enclosing group's, else `md`. */
    size?: TextareaSize;
    /** The native textarea, available for imperative focus or selection. */
    ref?: HTMLTextAreaElement;
    /** Extra classes, merged over the canonical appearance. */
    class?: string;
}
declare const Textarea: import("svelte").Component<Props, {}, "value" | "ref">;
type Textarea = ReturnType<typeof Textarea>;
export default Textarea;
