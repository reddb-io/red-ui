import type { HTMLInputAttributes } from "svelte/elements";
import { type InputSize, type InputVariant } from "./input.variants";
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
    /** `outline` (default) on the page ground, or `filled`: a muted fill and a subtle edge that brightens on hover and focus; `filled` when unset inside an `AppearanceRegion` at Tiny in the Application Theme. */
    variant?: InputVariant;
    /**
     * Writes the text in the Code role's family, for a URL, a key or a query.
     * The size step keeps its height, inset and text size. Inside an
     * InputGroup it follows the group's `mono` unless set here.
     */
    mono?: boolean;
    /** Drops the inline inset, the edge and the ground at rest, so the text starts on its column (an editable pane title); the edge returns on hover and focus, beside the focus ring. */
    flush?: boolean;
    /** Extra classes, merged over the canonical appearance. */
    class?: string;
}
declare const Input: import("svelte").Component<Props, {}, "value" | "ref">;
type Input = ReturnType<typeof Input>;
export default Input;
