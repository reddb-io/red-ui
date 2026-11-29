import type { NavigationMenuContract } from "./core/contracts/navigationmenu";
interface Props extends NavigationMenuContract {
    /** Called with the open item's id ("" when none) after it changes (ADR 0026's value dialect). */
    onvaluechange?: (value: string) => void;
    /** Extra classes, merged onto each section's anchored surface, not the landmark. */
    class?: string;
}
declare const NavigationMenu: import("svelte").Component<Props, {}, "value">;
type NavigationMenu = ReturnType<typeof NavigationMenu>;
export default NavigationMenu;
