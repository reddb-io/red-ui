import type { PlaybackControlsContract } from "../core/contracts/playbackcontrols";
interface Props extends PlaybackControlsContract {
    /** Additional root classes. */
    class?: string;
}
declare const PlaybackControls: import("svelte").Component<Props, {}, "">;
type PlaybackControls = ReturnType<typeof PlaybackControls>;
export default PlaybackControls;
