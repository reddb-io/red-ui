import type { ApplicationShellContract } from "../core/contracts/applicationshell";
import { type Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends ApplicationShellContract, Omit<HTMLAttributes<HTMLDivElement>, "class"> {
    /** Product-wide chrome before the page content. */
    header?: Snippet;
    /** Page content; its arrangement and business language stay caller-owned. */
    children?: Snippet;
    /** Product-wide status or legal chrome after the page content. */
    footer?: Snippet;
    /** Extra classes merged onto the application frame. */
    class?: string;
}
declare const ApplicationShell: import("svelte").Component<Props, {}, "">;
type ApplicationShell = ReturnType<typeof ApplicationShell>;
export default ApplicationShell;
