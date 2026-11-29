import type { HTMLFieldsetAttributes } from "svelte/elements";
import type { Snippet } from "svelte";
import { type RadioGroupOption } from "./radio-group.variants";
interface Props extends Omit<HTMLFieldsetAttributes, "children" | "class" | "name"> {
    /** The required visible accessible name rendered as the native legend. */
    legend: string;
    /** One native form name shared by every radio in the group. */
    name: string;
    /** Caller-owned choices; the group owns their native relationship. */
    options: readonly RadioGroupOption[];
    /** Native radio rows (list, the default) or rich bordered choices (cards). */
    variant?: "list" | "cards";
    /** Noninteractive media or metadata before the option label. The label and description remain canonical. */
    optionMedia?: Snippet<[RadioGroupOption]>;
    /** The selected native value, bindable by controlled consumers. */
    value?: string;
    /** Initial uncontrolled value, restored by native form reset. */
    defaultValue?: string;
    /** The native fieldset for imperative access. */
    ref?: HTMLFieldSetElement;
    /** Called with the newly chosen value (ADR 0026's value dialect). */
    onvaluechange?: (value: string) => void;
    /** Applies native required validation to the group. */
    required?: boolean;
    /** Supporting text announced with every radio. */
    help?: string;
    /** Current validation error, announced and associated with every radio. */
    error?: string;
    /** Prefix for option ids; otherwise Svelte supplies a stable generated one. */
    id?: string;
    /** Extra classes merged onto the native fieldset. */
    class?: string;
    /** Extra classes merged onto each visible option label. */
    optionClass?: string;
    /** Extra classes merged onto each native radio. */
    controlClass?: string;
}
declare const RadioGroup: import("svelte").Component<Props, {}, "value" | "ref">;
type RadioGroup = ReturnType<typeof RadioGroup>;
export default RadioGroup;
