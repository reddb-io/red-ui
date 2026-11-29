import type { Snippet } from "svelte";
import type { TaskCardContract } from "../core/contracts/taskcard";
import { type TaskListItem } from "./task-list.behavior";
interface Props extends TaskCardContract {
    /** Application-owned controls; the card never schedules work. */
    actions?: Snippet<[TaskListItem]>;
    /** Additional root classes. */
    class?: string;
}
declare const TaskCard: import("svelte").Component<Props, {}, "">;
type TaskCard = ReturnType<typeof TaskCard>;
export default TaskCard;
