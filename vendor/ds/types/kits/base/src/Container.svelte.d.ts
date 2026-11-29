import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { type ContainerSize } from "./container.variants";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "class"> {
    /** The DS-named maximum width: `prose`, `content`, `wide` (the default) or `full`. */
    size?: ContainerSize;
    /** Extra classes merged onto the canonical content boundary. */
    class?: string;
    /** Page or section content held inside the width-limited boundary. */
    children?: Snippet;
}
declare const Container: import("svelte").Component<Props, {}, "">;
type Container = ReturnType<typeof Container>;
export default Container;
