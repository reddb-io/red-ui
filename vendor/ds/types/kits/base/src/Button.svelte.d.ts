import { type Snippet } from "svelte";
import type { HTMLAnchorAttributes, HTMLButtonAttributes } from "svelte/elements";
import { type ButtonSize, type ButtonTone, type ButtonVariant } from "./button.variants";
import type { BuiltinIconName } from "./core/icon";
interface Common {
    /** Emphasis. Defaults to `secondary`, or `text` at `xs` and below inside an `AppearanceRegion` at Tiny in the Application Theme; choose `primary` for the leading action. */
    variant?: ButtonVariant;
    /** What the action means: the shared tone vocabulary. Defaults to `neutral`. */
    tone?: ButtonTone;
    /** Control height and padding. Inherits enclosing Card/Toolbar size (`sm`), or defaults to `md`. */
    size?: ButtonSize;
    /** Optional built-in leading icon rendered at the label's glyph scale (hidden while `loading`). */
    icon?: BuiltinIconName;
    /** Waiting state: keep the label, show a spinner, and become inert. */
    loading?: boolean;
    /** Finished state: the spinner or `icon` becomes a check that pops in and draws itself. Change the label too (`Copied`, `Saved`) so it is announced, and clear `done` after a moment. Ignored while `loading`. */
    done?: boolean;
    /** Full width, for a control that should fill its column. */
    block?: boolean;
    /** Out of action, using the native state available to each element. */
    disabled?: boolean;
    /** Extra classes, merged over the variant's own. */
    class?: string;
    /** The button's label or content, rendered after the spinner while `loading`. */
    children?: Snippet;
}
interface ButtonMode extends Common, Omit<HTMLButtonAttributes, "class" | "disabled"> {
    href?: never;
}
interface AnchorMode extends Common, Omit<HTMLAnchorAttributes, "class"> {
    /** Where it goes. Its presence is what makes this an <a>. */
    href: string;
}
type Props = ButtonMode | AnchorMode;
declare const Button: import("svelte").Component<Props, {}, "">;
type Button = ReturnType<typeof Button>;
export default Button;
