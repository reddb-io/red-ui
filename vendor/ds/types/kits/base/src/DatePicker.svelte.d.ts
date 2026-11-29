import type { DatePickerContract } from "./core/contracts/datepicker";
import type { Snippet } from "svelte";
interface Props extends DatePickerContract {
    /** Optional caller-owned content inside the canonical trigger Button. */
    trigger?: Snippet;
    /** Extra classes merged onto the picker root, which lays the field and trigger out in a row. */
    class?: string;
    /** Called with the complete ISO date after the user picks one in the Calendar. */
    onvaluechange?: (value: string) => void;
    /** Called with the next open state when the calendar Popover opens or closes. */
    onopenchange?: (open: boolean) => void;
}
declare const DatePicker: import("svelte").Component<Props, {}, "value" | "open">;
type DatePicker = ReturnType<typeof DatePicker>;
export default DatePicker;
