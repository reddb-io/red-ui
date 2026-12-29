import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { type BadgeSeries, type BadgeSize, type BadgeVariant } from "./badge.variants";
import type { Tone } from "./tone";
interface Props extends Omit<HTMLAttributes<HTMLSpanElement>, "class"> {
    /** Status text; required so colour can never be the whole message. */
    children: Snippet;
    /** What the status means. Defaults to `neutral`. */
    tone?: Tone;
    /** How strongly the tone is drawn: `tinted` (default), `filled`, `outline`, `neutral` (the muted fill with the tone's ink) or `text` (the ink alone). Unset inside an `AppearanceRegion` at Tiny in the Application Theme, `neutral`, or `text` for the neutral tone without a `series`. */
    variant?: BadgeVariant;
    /** `3xs` to `2xl`, each the matching control height relative to Density; `2xs` (default) is the compact label. */
    size?: BadgeSize;
    /** A categorical colour, `series-1` to `series-6` or `series-highlight` (the house red, once per view), that replaces the tone's colour for a Badge naming a kind. */
    series?: BadgeSeries;
    /** Sets the label in the code family, for a token such as an HTTP method. Defaults to `false`. */
    mono?: boolean;
    /** Extra classes, merged over the canonical appearance. */
    class?: string;
}
declare const Badge: import("svelte").Component<Props, {}, "">;
type Badge = ReturnType<typeof Badge>;
export default Badge;
