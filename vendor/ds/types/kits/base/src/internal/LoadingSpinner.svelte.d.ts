import type { HTMLAttributes } from "svelte/elements";
import { type LoadingSpinnerVariants } from "../loading-spinner.variants";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "class"> {
    label: string;
    size?: LoadingSpinnerVariants["size"];
    labelHidden?: boolean;
    class?: string;
}
declare const LoadingSpinner: import("svelte").Component<Props, {}, "">;
type LoadingSpinner = ReturnType<typeof LoadingSpinner>;
export default LoadingSpinner;
