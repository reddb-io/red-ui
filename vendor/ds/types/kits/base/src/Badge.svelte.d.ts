import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { type BadgeSeries, type BadgeSize, type BadgeVariant } from "./badge.variants";
import type { Tone } from "./tone";
interface Props extends Omit<HTMLAttributes<HTMLSpanElement>, "class"> {
    /** Status text; required so colour can never be the whole message. */
    children: Snippet;
    /** What the status means. Defaults to `neutral`. */
    tone?: Tone;
    /** How strongly the tone is drawn: `tinted` (default), `filled` or `outline`. */
    variant?: BadgeVariant;
    /** `xs`, `sm` (default), `md` or `lg`, each relative to Density. */
    size?: BadgeSize;
    /** A categorical colour, `series-1` to `series-6`, that replaces the tone's colour for a Badge naming a kind. */
    series?: BadgeSeries;
    /** Extra classes, merged over the canonical appearance. */
    class?: string;
}
declare const Badge: import("svelte").Component<Props, {}, "">;
type Badge = ReturnType<typeof Badge>;
export default Badge;
