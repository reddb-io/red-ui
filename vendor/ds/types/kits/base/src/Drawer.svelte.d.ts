import type { ComponentProps } from "svelte";
import Dialog from "./Dialog.svelte";
import { type DrawerSide } from "./drawer.variants";
type Props = Omit<ComponentProps<typeof Dialog>, "class"> & {
    /** Edge that owns the Drawer. Defaults to `right`. */
    side?: DrawerSide;
    /** Extra classes merged onto the edge surface. */
    class?: string;
};
declare const Drawer: import("svelte").Component<Props, {}, "open">;
type Drawer = ReturnType<typeof Drawer>;
export default Drawer;
