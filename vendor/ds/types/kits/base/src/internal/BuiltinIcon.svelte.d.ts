import type { SVGAttributes } from "svelte/elements";
import { type BuiltinIconName, type IconColor, type IconSize } from "../core/icon";
interface Props extends Omit<SVGAttributes<SVGSVGElement>, "color" | "height" | "stroke" | "stroke-width" | "width"> {
    icon: BuiltinIconName;
    size: IconSize;
    color?: IconColor;
}
declare const BuiltinIcon: import("svelte").Component<Props, {}, "">;
type BuiltinIcon = ReturnType<typeof BuiltinIcon>;
export default BuiltinIcon;
