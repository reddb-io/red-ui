import { type CalendarContract } from "./core/calendar";
import type { DateValue } from "@internationalized/date";
import { RangeCalendar as Bits } from "bits-ui";
import type { CalendarRange as DateRange } from "./core/calendar";
type Props = CalendarContract & Omit<Bits.RootProps, "calendarLabel" | "child" | "children" | "class" | "onEndValueChange" | "onPlaceholderChange" | "onStartValueChange" | "onValueChange" | "placeholder" | "value"> & {
    /** Fewest calendar days in a complete inclusive range. */
    minDays?: number;
    /** Most calendar days in a complete inclusive range. */
    maxDays?: number;
    /** Restart a selection that would contain disabled dates. */
    excludeDisabled?: boolean;
    /** Base accessible name; the visible month and year are appended by the calendar. */
    label: string;
    /** The selected date range, with `start` and `end` dates; bindable. */
    value?: DateRange;
    /** The date that decides which month is shown while no range is selected; bindable. */
    placeholder?: DateValue;
    /** Called with the new date range after the selection changes. */
    onvaluechange?: (value: DateRange) => void;
    /** Called with the new placeholder date after the visible month changes. */
    onplaceholderchange?: (value: DateValue) => void;
    /**
     * Called with the new start date, or `undefined` when it is cleared, after the start of the
     * range changes.
     */
    onstartvaluechange?: (value: DateValue | undefined) => void;
    /**
     * Called with the new end date, or `undefined` when it is cleared, after the end of the range
     * changes.
     */
    onendvaluechange?: (value: DateValue | undefined) => void;
    /** Extra classes, merged over the root slot's own. */
    class?: string;
    /** Extra classes merged onto both the previous-month and next-month buttons. */
    navigationClass?: string;
    /** Extra classes merged onto every day button, over its own. */
    dayClass?: string;
};
declare const RangeCalendar: import("svelte").Component<Props, {}, "value" | "placeholder">;
type RangeCalendar = ReturnType<typeof RangeCalendar>;
export default RangeCalendar;
