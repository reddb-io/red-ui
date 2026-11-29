import type { TimeFieldContract } from "./core/contracts/timefield";
interface Props extends TimeFieldContract {
    /** Called with the new value whenever it changes (ADR 0026's value dialect). */
    onvaluechange?: (value: string) => void;
    /** Extra classes merged onto the canonical Field root. */
    class?: string;
}
declare const TimeField: import("svelte").Component<Props, {}, "value">;
type TimeField = ReturnType<typeof TimeField>;
export default TimeField;
