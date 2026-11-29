import type { HTMLAttributes } from "svelte/elements";
import { type DeprecatedMeterTone, type MeterTone } from "./meter.variants";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "class"> {
    /**
     * The measured reading, clamped into `min` through `max`; becomes `aria-valuenow` and drives
     * the fill width.
     */
    value: number;
    /** Lower bound of the scale, exposed as `aria-valuemin`; defaults to `0`. */
    min?: number;
    /**
     * Upper bound of the scale, exposed as `aria-valuemax`; defaults to `100`. A `max` not above
     * `min` is widened to one unit.
     */
    max?: number;
    /** Accessible name of the meter, also shown beside the reading; defaults to `Meter`. */
    label?: string;
    /**
     * Formats the clamped value for the visible reading and `aria-valuetext`; defaults to a
     * rounded percentage.
     */
    formatValue?: (value: number) => string;
    /**
     * What the fill means: the shared tone vocabulary (ADR 0026), ink when
     * `neutral` (the default). `primary` is deprecated for one release.
     */
    tone?: MeterTone | DeprecatedMeterTone;
    /** Arrange the track beside the reading (`inline`) or below its summary (`stacked`, the default). */
    layout?: "stacked" | "inline";
    /** Hide the visible label when a table column or surrounding heading supplies it. The meter retains its accessible name. */
    labelHidden?: boolean;
    /** Decorative divisions, bounded to 128; omitted, uses the continuous track. The exact value remains accessible. */
    segments?: number;
    /** Maximum segments per row; omitted, keeps one row. */
    segmentColumns?: number;
    /** Extra classes, merged over the root slot's own. */
    class?: string;
}
declare const Meter: import("svelte").Component<Props, {}, "">;
type Meter = ReturnType<typeof Meter>;
export default Meter;
