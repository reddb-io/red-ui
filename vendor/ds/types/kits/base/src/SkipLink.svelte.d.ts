import type { Snippet } from "svelte";
import type { HTMLAnchorAttributes } from "svelte/elements";
interface Props extends Omit<HTMLAnchorAttributes, "class"> {
    /** In-page destination. Defaults to the shared main-content landmark. */
    href?: string;
    /** Extra classes merged onto the focused bypass control. */
    class?: string;
    /** Optional local wording; the default is already a complete accessible name. */
    children?: Snippet;
}
declare const SkipLink: import("svelte").Component<Props, {}, "">;
type SkipLink = ReturnType<typeof SkipLink>;
export default SkipLink;
