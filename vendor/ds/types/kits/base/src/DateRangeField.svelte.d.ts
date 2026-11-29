import type { DateRangeFieldContract } from "./core/contracts/daterangefield";
interface Props extends DateRangeFieldContract {
    /** Called with both bounds whenever either changes (ADR 0026's value dialect). */
    onvaluechange?: (value: {
        start: string;
        end: string;
    }) => void;
    /** Extra classes merged onto the canonical Fieldset root. */
    class?: string;
}
declare const DateRangeField: import("svelte").Component<Props, {}, "startValue" | "endValue">;
type DateRangeField = ReturnType<typeof DateRangeField>;
export default DateRangeField;
