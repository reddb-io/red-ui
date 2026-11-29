interface Props {
    /** Whether the application is currently recording. */
    recording: boolean;
    /** Linear input level from 0 to 1; ignored while not recording. */
    value?: number;
    /** Stable accessible control name. */
    label?: string;
    /** Called when the user requests starting or stopping recording. The host owns the state. */
    onrecordingchange?: (recording: boolean) => void;
    /** Prevent activation while recording is unavailable. */
    disabled?: boolean;
    /** Extra classes on the button. */
    class?: string;
}
declare const VoiceInput: import("svelte").Component<Props, {}, "">;
type VoiceInput = ReturnType<typeof VoiceInput>;
export default VoiceInput;
