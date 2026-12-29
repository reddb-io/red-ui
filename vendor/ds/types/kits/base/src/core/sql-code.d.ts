import type { CodeTokenizer } from "../code-block.variants";
/**
 * SQL as RedDB speaks it: the standard statements plus documents, key-value,
 * graphs, vectors, queues and time series. General SQL grammars leave those
 * commands and the engine's own types (`IPADDR`, `PORT`, `MONEY`) as plain text.
 *
 * A type name colours only where a type can stand, after a column's name, `AS`
 * or `::`, so a column that shares its name (`port PORT`) stays plain.
 */
export declare const sqlCodeGrammar: CodeTokenizer;
