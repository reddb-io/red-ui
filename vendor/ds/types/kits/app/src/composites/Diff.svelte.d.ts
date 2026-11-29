export type { DiffRow } from "../core/diff";
import type { DiffContract } from "../core/contracts/diff";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends DiffContract, Omit<HTMLAttributes<HTMLDivElement>, "class" | "role"> {
    /** Extra classes merged over the comparison surface. */
    class?: string;
}
declare const Diff: import("svelte").Component<Props, {}, "">;
type Diff = ReturnType<typeof Diff>;
export default Diff;
