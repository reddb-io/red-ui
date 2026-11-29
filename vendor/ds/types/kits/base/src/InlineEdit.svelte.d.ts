import { type IconGlyph } from "./Icon.svelte";
import { type InlineEditContract } from "./core/inline-edit";
interface Props extends InlineEditContract {
    /** Optional decorative glyph, rendered through Icon in both the read view and editor. */
    icon?: IconGlyph;
    /** Reports a committed value after validation and persistence succeed. */
    onvaluechange?: (value: string) => void;
    /** Reports entry into or exit from editing. */
    oneditingchange?: (editing: boolean) => void;
    /** Optional persistence operation. A rejection keeps the draft open. */
    onconfirm?: (value: string) => void | Promise<void>;
    /** Extra classes on the field group. */
    class?: string;
}
declare const InlineEdit: import("svelte").Component<Props, {}, "value" | "editing">;
type InlineEdit = ReturnType<typeof InlineEdit>;
export default InlineEdit;
