import type { SelectSeries } from "../select.variants";
/** One flat native Select option; richer groups arrive as native option children. */
export interface SelectOption {
    /** Native serialized value. */
    value: string;
    /** Visible option name. */
    label: string;
    /** Keep this option unavailable to native selection. */
    disabled?: boolean;
    /** Supporting text shown beneath the label and included in search. */
    description?: string;
    /** Other searchable terms, such as codes or aliases. */
    keywords?: readonly string[];
    /**
     * Sets the choice in a data series' copy ink, in the list and in the
     * trigger once chosen, for a value that names a kind, such as an HTTP
     * method. The label still carries the meaning. Unset keeps the foreground.
     */
    series?: SelectSeries;
}
/**
 * Single-choice controls that require an enabled choice prefer the first usable
 * candidate, then the first enabled option. An empty string is a real key.
 * Optional selections (radios, clearable selects) keep their own empty state.
 */
export declare function enabledChoiceValue(options: readonly {
    value: string;
    disabled?: boolean;
}[], ...candidates: (string | null | undefined)[]): string | undefined;
/** Stable empty list so the native option observer survives unrelated renders. */
export declare const emptySelectOptions: readonly SelectOption[];
/** Native selected values; multiple selections preserve option order. */
export type SelectValue = string | number | readonly string[];
/** Read native selection for binding and reset; callbacks keep their first-value dialect. */
export declare function readSelectValue(element: HTMLSelectElement): string | string[];
/** Apply a controlled selection after native form reset without dispatching change. */
export declare function writeSelectValue(element: HTMLSelectElement, value: SelectValue): void;
/** Keep native optgroup, disabled and option-label semantics while enriching flat choices. */
export declare function readSelectOptions(element: HTMLSelectElement, choices: readonly SelectOption[]): SelectOption[];
/** Read an existing label association for the enhanced trigger, including external labels. */
export declare function selectLabel(element: HTMLSelectElement): string;
/** Forward a picker selection through the native value and its normal change event. */
export declare function commitSelectValue(element: HTMLSelectElement, value: string | string[]): void;
/** Focus the visible picker from the native label, tab, ref or validation path. */
export declare function focusSelectTrigger(element: HTMLSelectElement): void;
/**
 * Forward only the first invalid control, including controls associated by form ID.
 * Leave the invalid event uncanceled. Canceling would make browsers skip ahead to
 * a later invalid text field after our trigger receives focus.
 */
export declare function isFirstInvalidSelect(element: HTMLSelectElement): boolean;
