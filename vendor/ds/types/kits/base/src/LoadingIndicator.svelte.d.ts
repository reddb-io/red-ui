import type { HTMLAttributes } from "svelte/elements";
import { type LoadingIndicatorSize, type LoadingIndicatorVariant } from "./loading-indicator.variants";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "class"> {
    /** What is being waited for. */
    label?: string;
    /** Spinner and label size: `xs`, `sm`, `md` (the default), `lg` or `xl`. Beside its label the spinner follows the label's type role; with the label hidden it keeps the Density Icon size. */
    size?: LoadingIndicatorSize;
    /** Keep the announcement while visually hiding its sentence. */
    labelHidden?: boolean;
    /** How the wait is drawn: `spinner` (the default), `dots`, `bars`, `orbit` or the RedDB `field`, the brand's file silhouette filling with red. Each becomes one slow pulse under reduced motion. */
    variant?: LoadingIndicatorVariant;
    /** With `variant="field"`, how much is done, 0 to 1, clamped: the field fills with red up to it and the indicator becomes a progress bar. Each new value counts in on the motion level's settle time; calm and reduced motion step to it. Omitted, the field loops as an indeterminate wait. Other variants ignore it. */
    value?: number;
    /** With a `value`, the announced progress text (`aria-valuetext`), such as "42%" or "3 of 7 tables". Defaults to the rounded percentage. */
    valueText?: string;
    /** Extra classes merged onto the indicator root. */
    class?: string;
}
declare const LoadingIndicator: import("svelte").Component<Props, {}, "">;
type LoadingIndicator = ReturnType<typeof LoadingIndicator>;
export default LoadingIndicator;
