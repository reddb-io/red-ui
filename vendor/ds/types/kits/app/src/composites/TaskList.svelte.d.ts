import type { TaskListContract } from "../core/contracts/tasklist";
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { type TaskListItem } from "./task-list.behavior";
interface Props extends TaskListContract, Omit<HTMLAttributes<HTMLDivElement>, keyof TaskListContract | "class" | "children"> {
    /** Caller-owned controls per task; receives the current item and never assumes an execution API. */
    actions?: Snippet<[TaskListItem]>;
    /** Optional custom empty content, replacing the canonical empty state. */
    empty?: Snippet;
    /** Extra classes on the root. */
    class?: string;
}
declare const TaskList: import("svelte").Component<Props, {}, "">;
type TaskList = ReturnType<typeof TaskList>;
export default TaskList;
