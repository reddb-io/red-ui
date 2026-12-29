import type { Tone } from "@reddb-io/design-system/base";
import type { PillSize, PillVariant } from "../../primitives/pill.variants";
/** Portable Pill properties shared by native adapters. */
export interface PillContract {
    /** What the Pill means: the shared tone vocabulary. Defaults to `neutral`. */
    tone?: Tone;
    /** How strongly the tone is drawn: `tinted` (default), `filled` or `outline`. */
    variant?: PillVariant;
    /** The control height of its name, `xs` to `xl`, relative to Density. Defaults to `md`. */
    size?: PillSize;
    /** Accessible name for the dismiss affordance. */
    dismissLabel?: string;
}
