import type { KpiCardSize, KpiCardTone, KpiCardVariant } from "../../kpi-card.variants";
import type { KpiPolarity } from "../kpi-card";
/** Portable KpiCard properties shared by native adapters. */
export interface KpiCardContract {
    /** Optional footer button for an application-owned operation on this metric. */
    action?: {
        label: string;
        onselect: () => void;
    };
    /** Name of the metric, shown above the value and used as the card's accessible name. */
    label: string;
    /**
         * The headline figure, shown as given: format it before passing it (a number is rendered as
         * is).
         */
    value: string | number;
    /**
         * Change against the comparison period, as a number (`4.2` shows `+4.2%`). Its sign sets the
         * direction and, with `polarity`, the colour; omitted or `null`, no delta is shown.
         */
    delta?: number | null;
    /** Text appended to the delta in its visible figure, such as a unit. Defaults to `%`. */
    deltaSuffix?: string;
    /**
         * Visible comparison context, also read after the delta. Defaults to
         * `versus previous period`.
         */
    deltaLabel?: string;
    /**
         * Optional visible context, such as the measured period or a short explanation, below the
         * value. The comparison label appears alongside the delta when a delta is supplied. The
         * compact layout sets it at the top end of the card, smaller, and breaks it into two lines
         * at the first ` · `. A card narrower than 20rem sets it below the value, or leaves it to
         * screen readers when a `sparkline` needs the room. Do not repeat the delta in it.
         */
    description?: string;
    /**
         * Which direction of change is good news. Delta colour follows meaning, not
         * sign: a latency drop is an improvement under `lower-is-better`, and a
         * `neutral` metric never claims a direction is good or bad.
         */
    polarity?: KpiPolarity;
    /**
         * What the metric means: `info` (blue), `success` (green), `warning` (yellow) or `danger`
         * (red); or how much it matters: `primary` (the Brand's accent) or `secondary` (the page's
         * ink), which name no state. It colours the card, its edge and its chart; the value and
         * the words stay in a readable ink. Defaults to `neutral`.
         */
    tone?: KpiCardTone;
    /**
         * How strongly the tone is drawn: `"tinted"` (default) is a quiet ground for any number of
         * cards; `"filled"` is a solid one, for the card a view leads with. A `neutral` card has
         * no colour to fill, so it stays as it is.
         */
    variant?: KpiCardVariant;
    /**
         * Density layout mode: `"default"` renders the full card with comparison copy;
         * `"compact"` switches to a wallboard/NOC tile that belongs to its value and its trend:
         * one line for the label, the delta on the value's line, the description beside both, and
         * a taller trend across the card.
         */
    layout?: "default" | "compact";
    /** Optional 0–100 target/SLA fill percentage rendered as a hairline bottom progress meter. */
    progress?: number | null;
    /**
         * `xs` to `xl`, each relative to Density: `xs` and `sm` are dense tiles on the small
         * inset and gap (`xs` sets the figure in the heading role), `md` (default) is the card,
         * `lg` opens to the large inset and gap, and `xl` sets that card's figure in the display role.
         */
    size?: KpiCardSize;
    /** Optional real-time tick direction (`"up" | "down" | "flat"`) highlighting live updates. */
    tick?: "up" | "down" | "flat";
}
