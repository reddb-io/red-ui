import type { HTMLFieldsetAttributes } from "svelte/elements";
interface Props extends Omit<HTMLFieldsetAttributes, "children" | "class" | "name"> {
    /** Required visible group name rendered as a native legend. */
    legend: string;
    /** One native name shared by every rating radio. */
    name: string;
    /** Current rating; zero means no option is selected. */
    value?: number;
    /** Initial uncontrolled rating, restored by native form reset. */
    defaultValue?: number;
    /** The native fieldset for imperative focus or inspection. */
    ref?: HTMLFieldSetElement;
    /** Called with the newly chosen value (ADR 0026's value dialect). */
    onvaluechange?: (value: number) => void;
    /** Number of stops, floored to at least one; non-finite values use five. */
    max?: number;
    /**
     * Marks every rating radio as required, so the native form refuses a submit while none is
     * chosen.
     */
    required?: boolean;
    /** Supporting text announced with every rating stop. */
    help?: string;
    /** Current validation error, announced and associated with every rating stop. */
    error?: string;
    /**
     * Prefix for the ids of the rating radios, joined with each stop's number; generated when
     * omitted.
     */
    id?: string;
    /** Extra classes, merged onto the fieldset root. */
    class?: string;
    /** Extra classes merged onto each stop's label, over its own. */
    optionClass?: string;
    /** Extra classes merged onto each visually hidden radio input. */
    controlClass?: string;
    /** Extra classes merged onto each star mark, over its own. */
    markClass?: string;
    /** Extra classes merged onto the live "n of max" readout under the stops. */
    outputClass?: string;
}
declare const Rating: import("svelte").Component<Props, {}, "value" | "ref">;
type Rating = ReturnType<typeof Rating>;
export default Rating;
