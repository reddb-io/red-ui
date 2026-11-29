import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { type MediaObjectAlign, type MediaObjectGap } from "./media-object.variants";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "class"> {
    /** Caller-owned leading media, commonly an Avatar or image. */
    media: Snippet;
    /** Caller-owned heading, metadata, actions, and body. */
    children: Snippet;
    /** Cross-axis alignment of media and content. */
    align?: MediaObjectAlign;
    /** Density-owned separation between media and content. */
    gap?: MediaObjectGap;
    /** Extra classes merged onto the relationship root. */
    class?: string;
    /** Extra classes merged onto the wrapper around the `media` snippet, over its own. */
    mediaClass?: string;
    /** Extra classes merged onto the wrapper around `children`, over its own. */
    contentClass?: string;
}
declare const MediaObject: import("svelte").Component<Props, {}, "">;
type MediaObject = ReturnType<typeof MediaObject>;
export default MediaObject;
