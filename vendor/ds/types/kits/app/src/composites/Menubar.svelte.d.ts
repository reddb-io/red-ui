import type { MenubarContract } from "../core/contracts/menubar";
interface Props extends MenubarContract {
    /** Called with the open menu's id whenever a menu opens, closes or changes. */
    onvaluechange?: (value: string) => void;
    /** Extra classes, merged over the root slot's own, onto the menubar element. */
    class?: string;
}
declare const Menubar: import("svelte").Component<Props, {}, "value">;
type Menubar = ReturnType<typeof Menubar>;
export default Menubar;
