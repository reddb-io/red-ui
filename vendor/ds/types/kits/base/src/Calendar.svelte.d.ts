import { type CalendarContract } from "./core/calendar";
import type { DateValue } from "@internationalized/date";
import { Calendar as Bits } from "bits-ui";
type RootProps = Extract<Bits.RootProps, {
    type: "single";
}>;
type Props = CalendarContract & Omit<RootProps, "calendarLabel" | "child" | "children" | "class" | "onPlaceholderChange" | "onValueChange" | "placeholder" | "type" | "value"> & {
    /** Focus the selected date, today or first enabled day on mount. */
    initialFocus?: boolean;
    /** Base accessible name; the visible month and year are appended by the calendar. */
    label: string;
    /** The selected date, bindable. Leave it unset for no selection. */
    value?: DateValue;
    /**
     * A date inside the month shown while nothing is selected; it moves as the user navigates.
     * Bindable.
     */
    placeholder?: DateValue;
    /** Called with the newly selected date, or `undefined` when the selection is cleared. */
    onvaluechange?: (value: DateValue | undefined) => void;
    /** Called with a date inside the visible month each time the user moves to another month. */
    onplaceholderchange?: (value: DateValue) => void;
    /** Extra classes merged onto the calendar root. */
    class?: string;
    /** Extra classes merged onto the previous-month and next-month Buttons. */
    navigationClass?: string;
    /** Extra classes merged onto each day button. */
    dayClass?: string;
};
declare const Calendar: import("svelte").Component<Props, {}, "value" | "placeholder">;
type Calendar = ReturnType<typeof Calendar>;
export default Calendar;
