import type { SearchSelectContract } from "./core/contracts/searchselect";
interface Common extends SearchSelectContract {
    /** Extra classes merged onto the Field root. */
    class?: string;
    /** Called when the Popover opens or closes. */
    onopenchange?: (open: boolean) => void;
}
interface Single extends Common {
    /** Enable multiple selection and removable chips. Defaults to false. */
    multiple?: false;
    /** Selected string in single mode, or string array in multiple mode; use bind:value. */
    value?: string;
    /** Called with a string in single mode or string array in multiple mode, including clearing and chip removal. */
    onvaluechange?: (value: string) => void;
}
interface Multiple extends Common {
    /** Enable multiple selection and removable chips. */
    multiple: true;
    /** Selected values; use bind:value to keep them synchronized. */
    value?: string[];
    /** Called with selected values after selection, removal or clearing. */
    onvaluechange?: (value: string[]) => void;
}
type Props = Single | Multiple;
declare const SearchSelect: import("svelte").Component<Props, {}, "value" | "open">;
type SearchSelect = ReturnType<typeof SearchSelect>;
export default SearchSelect;
