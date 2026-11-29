import type { Snippet } from "svelte";
import type { HTMLFormAttributes } from "svelte/elements";
interface Props extends Omit<HTMLFormAttributes, "children" | "class"> {
    /** The native form element for FormData or imperative submission. */
    ref?: HTMLFormElement;
    /** Extra classes for a consumer's local arrangement. */
    class?: string;
    /** The fields, actions and other content that make up the form. */
    children?: Snippet;
}
declare const Form: import("svelte").Component<Props, {}, "ref">;
type Form = ReturnType<typeof Form>;
export default Form;
