export { variableTokenGrammar } from "./code-field";
export type { CodeFieldCompletion, CodeFieldCompletionResult, CodeFieldGrammar, CodeFieldSuggestion, CodeFieldToken, VariableResolution, VariableResolver, } from "./code-field";
import type { CodeFieldContract } from "./core/contracts/codefield";
interface Props extends CodeFieldContract {
    /** Reports every edit and accepted completion (ADR 0026's value dialect). */
    onvaluechange?: (value: string) => void;
    /** @deprecated Renamed `onvaluechange` (ADR 0026); removed next release. */
    onValue?: (value: string) => void;
    /**
     * Extra classes, merged onto the outer wrapper that holds the label, the control and the help
     * text.
     */
    class?: string;
}
declare const CodeField: import("svelte").Component<Props, {}, "value">;
type CodeField = ReturnType<typeof CodeField>;
export default CodeField;
