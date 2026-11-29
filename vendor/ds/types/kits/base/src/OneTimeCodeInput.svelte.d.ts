import type { HTMLFieldsetAttributes } from "svelte/elements";
import { type OneTimeCodeInputMode } from "./core/one-time-code";
interface Props extends Omit<HTMLFieldsetAttributes, "children" | "class"> {
    /** The required visible accessible name rendered as the native legend. */
    label: string;
    /** Native form name receiving the complete code. */
    name?: string;
    /** Positive integer number of one-character segments. Defaults to 6. */
    length?: number;
    /** Complete code, bindable by controlled consumers. */
    value?: string;
    /** Initial uncontrolled code, restored by native form reset. Defaults to empty. */
    defaultValue?: string;
    /** Supporting text associated with every segment. */
    help?: string;
    /** Current validation error announced and associated with every segment. */
    error?: string;
    /** Applies native required validation to every segment. */
    required?: boolean;
    /** Input mode used by every segment. */
    inputmode?: OneTimeCodeInputMode;
    /** Native pattern used by every segment. */
    pattern?: string;
    /** Prefix for segment ids; otherwise Svelte supplies a stable generated one. */
    id?: string;
    /** Called when every segment contains a character. */
    oncomplete?: (value: string) => void;
    /** Called with the new value whenever it changes (ADR 0026's value dialect). */
    onvaluechange?: (value: string) => void;
    /** Extra classes merged onto the native fieldset. */
    class?: string;
    /** Extra classes merged onto every native segment. */
    segmentClass?: string;
}
declare const OneTimeCodeInput: import("svelte").Component<Props, {}, "value">;
type OneTimeCodeInput = ReturnType<typeof OneTimeCodeInput>;
export default OneTimeCodeInput;
