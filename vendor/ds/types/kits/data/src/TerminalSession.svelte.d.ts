export type { TerminalAppearance, TerminalEngine, TerminalEngineFactory, TerminalEngineOptions, TerminalInteraction, TerminalSessionHandle } from "./terminal-session";
import type { TerminalSessionContract } from "./core/contracts/terminalsession";
import type { Snippet } from "svelte";
import type { TerminalInteraction, TerminalSessionHandle } from "./terminal-session";
interface Props extends TerminalSessionContract {
    /** Reports a live session handle, then null when it is disposed or replaced. */
    onsessionchange?: (session: TerminalSessionHandle | null) => void;
    /** Application transport boundary for input bytes and valid cell-size changes. */
    oninteraction?: (interaction: TerminalInteraction) => void;
    /** Optional caller-owned header controls; the component adds no connection actions. */
    actions?: Snippet;
    /** Classes merged onto the session region. */
    class?: string;
}
declare const TerminalSession: import("svelte").Component<Props, {}, "">;
type TerminalSession = ReturnType<typeof TerminalSession>;
export default TerminalSession;
