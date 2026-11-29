import type { TimeRangeFieldContract } from "./core/contracts/timerangefield";
interface Props extends TimeRangeFieldContract {
    /** Called with both bounds whenever either changes (ADR 0026's value dialect). */
    onvaluechange?: (value: {
        start: string;
        end: string;
    }) => void;
    /** Extra classes merged onto the canonical Fieldset root. */
    class?: string;
}
declare const TimeRangeField: import("svelte").Component<Props, {}, "startValue" | "endValue">;
type TimeRangeField = ReturnType<typeof TimeRangeField>;
export default TimeRangeField;
