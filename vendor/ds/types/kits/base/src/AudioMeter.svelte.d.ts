import type { HTMLAttributes } from "svelte/elements";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "class"> {
    /** Linear input level from 0 (silence) to 1 (full scale), supplied by the host. */
    value: number;
    /** Accessible name and visible label. */
    label?: string;
    /** Show the current level or caller-supplied signed time-domain samples. */
    mode?: "level" | "waveform";
    /** Oldest to newest signed samples in -1 to 1; the host determines their time span. */
    samples?: readonly number[];
    /** Compact level display without visible label or number. */
    compact?: boolean;
    /** Extra classes on the root. */
    class?: string;
}
declare const AudioMeter: import("svelte").Component<Props, {}, "">;
type AudioMeter = ReturnType<typeof AudioMeter>;
export default AudioMeter;
