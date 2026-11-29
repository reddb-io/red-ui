import type { ChatMessageContract } from "../core/contracts/chatmessage";
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends ChatMessageContract, Omit<HTMLAttributes<HTMLElement>, keyof ChatMessageContract | "children" | "class"> {
    /** Caller-owned message body. */
    children: Snippet;
    /** Optional caller-owned destinations and controls after the body. */
    actions?: Snippet;
    /** Extra classes, merged over the root slot's own, onto the `article` element. */
    class?: string;
}
declare const ChatMessage: import("svelte").Component<Props, {}, "">;
type ChatMessage = ReturnType<typeof ChatMessage>;
export default ChatMessage;
