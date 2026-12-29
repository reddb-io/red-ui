import type { LucideProps } from "@lucide/svelte";
import type { Component } from "svelte";
export { ICON_SIZES, ICON_COLORS, type IconSize, type IconColor } from "./core/icon";
import { type BuiltinIconName, type IconColor, type IconSize } from "./core/icon";
export type IconGlyphProps = LucideProps;
export type IconGlyph = Component<IconGlyphProps>;
import type { SVGAttributes } from "svelte/elements";
interface Props extends Omit<SVGAttributes<SVGSVGElement>, "color" | "height" | "stroke" | "stroke-width" | "width"> {
    /** A consumer-supplied Lucide glyph, or a built-in glyph without loading the optional icon package. */
    icon: IconGlyph | BuiltinIconName;
    /** `xs` on the caption glyph (beside an xs Badge or tag), `sm` to `lg` on the Density icon roles for a glyph alone in a control, or `text` to follow the label it sits beside. */
    size?: IconSize;
    /**
     * Semantic Theme color; raw color values are deliberately not accepted.
     * `current` inherits the surrounding ink, so a glyph follows its control's
     * hover and selected states or a caller's token-backed text class. It is
     * the default; `foreground` keeps full ink inside muted text.
     */
    color?: IconColor;
}
declare const Icon: Component<Props, {}, "">;
type Icon = ReturnType<typeof Icon>;
export default Icon;
