import type { Snippet } from "svelte";
interface Props {
    /** Inline in a sentence, or a centered display equation. */
    display?: "inline" | "block";
    /** Accessible MathML or other safely rendered mathematical content. */
    children?: Snippet;
    /** Accessible name of a scrollable display equation. */
    label?: string;
    /** Extra classes merged onto the root. */
    class?: string;
}
declare const MathExpression: import("svelte").Component<Props, {}, "">;
type MathExpression = ReturnType<typeof MathExpression>;
export default MathExpression;
