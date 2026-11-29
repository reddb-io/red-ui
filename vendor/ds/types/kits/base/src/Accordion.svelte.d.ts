import type { AccordionContract } from "./core/contracts/accordion";
import { type Snippet } from "svelte";
interface Props extends AccordionContract {
    /** @deprecated Renamed `value` (`bind:value`, ADR 0026); removed next release. */
    expanded?: string[];
    /** Called with the expanded item values after each change. */
    onvaluechange?: (value: readonly string[]) => void;
    /** @deprecated Renamed `onvaluechange` (ADR 0026); removed next release. */
    onchange?: (value: readonly string[]) => void;
    /**
     * Panel content for a section, called with `{ value }` of the item it belongs to so the caller
     * picks the content.
     */
    children?: Snippet<[{
        value: string;
    }]>;
    /**
     * Extra classes merged onto the accordion root, the element that carries the accessible name.
     */
    class?: string;
}
declare const Accordion: import("svelte").Component<Props, {}, "value" | "expanded">;
type Accordion = ReturnType<typeof Accordion>;
export default Accordion;
