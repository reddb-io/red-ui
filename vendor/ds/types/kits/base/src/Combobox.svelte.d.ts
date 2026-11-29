import type { ComboboxContract } from "./core/contracts/combobox";
interface Props extends ComboboxContract {
    /** Extra classes merged onto the Field root that wraps the label, input and messages. */
    class?: string;
    /** Called with the option's `value` when the user selects an option. */
    onvaluechange?: (value: string) => void;
    /**
     * Called with the input text as the user types, and with the option's label after a selection.
     */
    oninputvaluechange?: (value: string) => void;
    /** Called with the next open state when the listbox opens or closes. */
    onopenchange?: (open: boolean) => void;
}
declare const Combobox: import("svelte").Component<Props, {}, "value" | "open" | "inputValue">;
type Combobox = ReturnType<typeof Combobox>;
export default Combobox;
