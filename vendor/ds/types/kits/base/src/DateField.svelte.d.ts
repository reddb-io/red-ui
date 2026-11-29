import type { DateFieldContract } from "./core/contracts/datefield";
interface Props extends DateFieldContract {
    /** Called with the new value whenever it changes (ADR 0026's value dialect). */
    onvaluechange?: (value: string) => void;
    /** Extra classes merged onto the canonical Field root. */
    class?: string;
}
declare const DateField: import("svelte").Component<Props, {}, "value">;
type DateField = ReturnType<typeof DateField>;
export default DateField;
