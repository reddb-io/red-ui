import type { HTMLInputAttributes } from "svelte/elements";
interface Props extends Omit<HTMLInputAttributes, "children" | "class" | "id" | "required" | "type" | "value" | "defaultValue"> {
    /** The required visible accessible name supplied through Field. */
    label: string;
    /** Supporting text announced with the file control. */
    help?: string;
    /** Current validation error announced with the file control. */
    error?: string;
    /** Makes the requirement visible and native. */
    required?: boolean;
    /** Explicit control id; otherwise Field supplies a stable generated one. */
    id?: string;
    /** Native files; bind:files follows selection, and FileList/null sets or clears it. */
    files?: FileList | null;
    /** Called with the native FileList after user selection. */
    onfileschange?: (files: FileList | null) => void;
    /** The native file input for imperative focus or file inspection. */
    ref?: HTMLInputElement;
    /** Extra classes merged onto the native file control. */
    class?: string;
    /** Extra classes merged onto the containing Field. */
    fieldClass?: string;
}
declare const FileInput: import("svelte").Component<Props, {}, "ref" | "files">;
type FileInput = ReturnType<typeof FileInput>;
export default FileInput;
