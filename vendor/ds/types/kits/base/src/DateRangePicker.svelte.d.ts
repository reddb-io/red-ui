import type { DateRangePickerContract } from "./core/contracts/daterangepicker";
import type { Snippet } from "svelte";
type StringDateRange = {
    start: string;
    end: string;
};
interface Props extends DateRangePickerContract {
    /** Custom content inside the trigger Button. The trigger label text is shown when omitted. */
    trigger?: Snippet;
    /** Extra classes merged onto the picker root, which lays the field and trigger out in a row. */
    class?: string;
    /**
     * Called with `{ start, end }` ISO dates once the user has chosen a complete range in the
     * calendar.
     */
    onvaluechange?: (value: StringDateRange) => void;
    /** Called with the next open state when the calendar Popover opens or closes. */
    onopenchange?: (open: boolean) => void;
}
declare const DateRangePicker: import("svelte").Component<Props, {}, "open" | "startValue" | "endValue">;
type DateRangePicker = ReturnType<typeof DateRangePicker>;
export default DateRangePicker;
