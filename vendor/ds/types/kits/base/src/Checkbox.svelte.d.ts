import type { HTMLInputAttributes } from "svelte/elements";
import { type ChoiceSize } from "./core/control-size";
interface Props extends Omit<HTMLInputAttributes, "checked" | "children" | "class" | "id" | "required" | "size" | "type"> {
    /** The required visible accessible name supplied through Field. */
    label: string;
    /** Supporting text announced with the checkbox. */
    help?: string;
    /** Current validation error announced with the checkbox. */
    error?: string;
    /** Makes the requirement visible and native. */
    required?: boolean;
    /**
     * Size of the box, its target and its text relative to Density. Defaults to the one that sits
     * with the enclosing group's controls, else `sm`.
     */
    size?: ChoiceSize;
    /** Explicit control id; otherwise Field supplies a stable generated one. */
    id?: string;
    /** Whether it is checked. Bindable: `bind:checked` follows every toggle. */
    checked?: boolean;
    /**
     * Called with the next checked state after every toggle. The
     * native `onchange` still receives the Event.
     */
    oncheckedchange?: (checked: boolean) => void;
    /** The native input element for rare imperative access. */
    ref?: HTMLInputElement;
    /** Extra classes merged onto the native checkbox. */
    class?: string;
    /** Extra classes merged onto the containing Field. */
    fieldClass?: string;
}
declare const Checkbox: import("svelte").Component<Props, {}, "ref" | "checked">;
type Checkbox = ReturnType<typeof Checkbox>;
export default Checkbox;
