import type { HTMLAttributes } from "svelte/elements";
import { type IconGlyph } from "./Icon.svelte";
import { type AvatarContract } from "./core/avatar";
interface SharedProps extends AvatarContract, Omit<HTMLAttributes<HTMLSpanElement>, "children" | "class"> {
    /** Decorative content alternative used whenever the image is unavailable. */
    icon?: IconGlyph;
    /** Extra classes merged onto the avatar root. */
    class?: string;
}
type Props = SharedProps & ({
    icon: IconGlyph;
    fallback?: string;
} | {
    icon?: undefined;
    fallback: string;
});
declare const Avatar: import("svelte").Component<Props, {}, "">;
type Avatar = ReturnType<typeof Avatar>;
export default Avatar;
