export { diffFields, diffLines, formatDiffValue } from "./diff";
export type { DiffEntry, DiffKind, DiffResult, DiffSummary } from "./diff";
import type { DiffContract } from "./core/contracts/diff";
interface Props extends DiffContract {
    /** Extra classes, merged onto the root `section`. */
    class?: string;
}
declare const Diff: import("svelte").Component<Props, {}, "">;
type Diff = ReturnType<typeof Diff>;
export default Diff;
