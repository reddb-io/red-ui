import type { SelectOption } from "./choices";
/** A consumer-provided search request. Use the signal to cancel superseded requests. */
export type CollectionSearch<Item> = (query: string, signal: AbortSignal) => Promise<readonly Item[]>;
export type SearchOptions = CollectionSearch<SelectOption>;
interface SearchableItem {
    label: string;
    description?: string;
    keywords?: readonly string[];
    group?: string;
}
/** Match every term, putting substring matches ahead of single-edit word matches. */
export declare function searchChoices<Item extends SearchableItem>(items: readonly Item[], query: string): readonly Item[];
/** A query is not a selection. Never serialize a stale ID behind edited text. */
export declare function comboboxValue(options: readonly SelectOption[], value: string, text: string): string;
/** Keep constraint validation on the visible text field. Empty input uses native required. */
export declare function validateCombobox(input: HTMLInputElement, value: string): void;
/** Combine available choices by value. Later sources supply fresher labels and states. */
export declare function mergeChoices(...sources: (readonly SelectOption[])[]): SelectOption[];
export type SearchResult<Item = SelectOption> = {
    query: string;
    options: readonly Item[];
    failed?: true;
};
/** Debounce typed queries and ignore late results even when the caller cannot abort I/O. */
export declare function requestChoices<Item>(search: CollectionSearch<Item>, query: string, report: (result: SearchResult<Item>) => void): () => void;
/** Serialize one page of a suggestion lookup. The endpoint owns its allowed filter names. */
export declare function collectionSearchParams(query: string, options?: {
    /** Page size, from 1 to 100. Defaults to 25 suggestions. */
    limit?: number;
    /** Opaque continuation from the same query, filters and scope. */
    cursor?: string;
    /** Exact filters. Repeat values for alternatives within a field. */
    filters?: Readonly<Record<string, string | readonly string[]>>;
}): URLSearchParams;
export {};
