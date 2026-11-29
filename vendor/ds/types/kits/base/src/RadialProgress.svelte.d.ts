import type { Snippet } from "svelte";
import { type RadialReading } from "./core/radial";
import { type ColorToken } from "./core/color-token";
import type { HTMLAttributes } from "svelte/elements";
import { type RadialProgressSize } from "./radial-progress.variants";
import type { Tone } from "./tone";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "class"> {
    /** Omit the value for an indeterminate radial indicator. */
    value?: number | null;
    /** Lower bound of the scale, exposed as `aria-valuemin`; defaults to `0`. */
    min?: number;
    /**
     * Upper bound of the scale, exposed as `aria-valuemax`; defaults to `100`. A `max` not above
     * `min` is widened to one unit.
     */
    max?: number;
    /** Accessible name of the progress indicator; defaults to `Progress`. */
    label?: string;
    /**
     * Diameter of the ring, following the Density control heights: `sm`, `md` or `lg`. Defaults
     * to `md`.
     */
    size?: RadialProgressSize;
    /**
     * Formats the clamped value for the centered text and `aria-valuetext`; defaults to a rounded
     * percentage.
     */
    formatValue?: (value: number) => string;
    /** What the progress means: the shared tone vocabulary (ADR 0026). Defaults to `neutral` (ink). */
    tone?: Tone;
    /** Ring width as a fraction of outer radius, strictly between zero and one. Defaults to the original three-unit stroke. */
    thickness?: number;
    /** Color custom-property name; omitted, uses tone. */
    color?: ColorToken;
    /** Explicit diameter in pixels; omitted, follows size and Density. */
    diameter?: number;
    /** Noninteractive content replacing the default centered percentage. */
    center?: Snippet<[RadialReading]>;
    /** Extra classes, merged over the root slot's own. */
    class?: string;
}
declare const RadialProgress: import("svelte").Component<Props, {}, "">;
type RadialProgress = ReturnType<typeof RadialProgress>;
export default RadialProgress;
