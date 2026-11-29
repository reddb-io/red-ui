import { type AppearanceSwitchContract } from "./core/appearance-switch";
import type { HTMLSelectAttributes } from "svelte/elements";
interface Props extends AppearanceSwitchContract, Omit<HTMLSelectAttributes, "children" | "class" | "onchange" | "value" | "defaultValue" | "multiple"> {
    /** Extra classes merged onto the canonical Select. */
    class?: string;
    /** Reports a user-selected value after it has been applied and persisted when available. */
    onvaluechange?: (value: string) => void;
}
declare const AppearanceSwitch: import("svelte").Component<Props, {}, "value">;
type AppearanceSwitch = ReturnType<typeof AppearanceSwitch>;
export default AppearanceSwitch;
