import type { SpeedDialContract } from "../core/contracts/speeddial";
import type { Snippet } from "svelte";
interface Props extends SpeedDialContract {
    /** Called with the new open state whenever the actions are revealed or hidden. */
    onopenchange?: (open: boolean) => void;
    /** Custom content for the trigger Button; `triggerLabel` is shown when omitted. */
    trigger?: Snippet;
    /** Extra classes, merged over the content slot's own, onto the revealed actions surface. */
    class?: string;
}
declare const SpeedDial: import("svelte").Component<Props, {}, "open">;
type SpeedDial = ReturnType<typeof SpeedDial>;
export default SpeedDial;
