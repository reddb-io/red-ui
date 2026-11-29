import type { HTMLInputAttributes } from "svelte/elements";
interface Props extends Omit<HTMLInputAttributes, "children" | "class" | "id" | "max" | "min" | "step" | "type" | "value" | "defaultValue"> {
    /** Required visible name supplied through Field. */
    label: string;
    /** Supporting text announced with the slider. */
    help?: string;
    /** Current validation error, announced and associated with the slider. */
    error?: string;
    /** Makes the requirement visible on the label and native on the range input. */
    required?: boolean;
    /** Explicit id for the range input; otherwise Field generates a stable one. */
    id?: string;
    /** Current native numeric value. */
    value?: number;
    /** Initial uncontrolled value, restored by native form reset. Defaults to 0. */
    defaultValue?: number;
    /** Called with the newly chosen value (ADR 0026's value dialect). */
    onvaluechange?: (value: number) => void;
    /** Lowest selectable value; defaults to `0`. */
    min?: number;
    /** Highest selectable value; defaults to `100`. */
    max?: number;
    /** Increment between selectable values, or `any` for no snapping; defaults to `1`. */
    step?: number | "any";
    /** Visible and accessible wording for the current numeric value. */
    formatValue?: (value: number) => string;
    /** Extra classes merged onto the range input itself, over its own. */
    class?: string;
    /** Extra classes merged onto the Field root that wraps the label and the slider. */
    fieldClass?: string;
    /** Extra classes merged onto the live readout of the current value. */
    outputClass?: string;
    /** The native range input, bindable for rare imperative access. */
    ref?: HTMLInputElement;
}
declare const Slider: import("svelte").Component<Props, {}, "value" | "ref">;
type Slider = ReturnType<typeof Slider>;
export default Slider;
