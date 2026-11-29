import type { HTMLAttributes } from "svelte/elements";
interface Props extends Omit<HTMLAttributes<HTMLDListElement>, "class"> {
    /** Caller-owned name for the measured value. */
    label: string;
    /** Machine-readable scalar; formatting changes only its visible form. */
    value: number | string;
    /**
     * Formats `value` for the visible reading; the machine-readable `data` value is unchanged.
     * Defaults to `String`.
     */
    formatValue?: (value: number | string) => string;
    /** Optional supporting text shown beside the value, such as a period or comparison. */
    description?: string;
    /** Brief paint-only feedback on value changes; semantic readings update immediately. */
    animate?: boolean;
    /** Extra classes, merged over the root slot's own. */
    class?: string;
}
declare const Statistic: import("svelte").Component<Props, {}, "">;
type Statistic = ReturnType<typeof Statistic>;
export default Statistic;
