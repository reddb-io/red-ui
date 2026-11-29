import type { HTMLInputAttributes } from "svelte/elements";
import type { InputSize } from "./input.variants";
interface Props extends Omit<HTMLInputAttributes, "type" | "value" | "min" | "max" | "step" | "class" | "children" | "size" | "defaultValue"> {
    /** Visible label, also used to name both stepping actions. */
    label: string;
    /** Current number; null represents an empty field. Bindable. Values outside the constraints retain native validation errors. */
    value?: number | null;
    /** Initial uncontrolled value, restored by native form reset. */
    defaultValue?: number | null;
    /** Called once for each user edit or step, and after a native form reset. */
    onvaluechange?: (value: number | null) => void;
    /** Finite inclusive lower bound, if any. */
    min?: number;
    /** Finite inclusive upper bound, if any; must not be below min. */
    max?: number;
    /** Positive finite native step, based on min or the initial value. Defaults to 1. */
    step?: number;
    /** Supporting text associated with the native input. */
    help?: string;
    /** Application validation message associated with the native input. */
    error?: string;
    /** Shared control height for the input and both buttons. Defaults to md. */
    controlSize?: InputSize;
    /** Accessible decrement action name; defaults to Decrease followed by label. */
    decrementLabel?: string;
    /** Accessible increment action name; defaults to Increase followed by label. */
    incrementLabel?: string;
    /** Extra classes on the Field root. */
    class?: string;
}
declare const NumberField: import("svelte").Component<Props, {}, "value">;
type NumberField = ReturnType<typeof NumberField>;
export default NumberField;
