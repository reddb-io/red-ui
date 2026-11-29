import type { ObjectStackContract } from "./core/contracts/objectstack";
interface Props extends ObjectStackContract {
    /** Additional root classes. */
    class?: string;
}
declare const ObjectStack: import("svelte").Component<Props, {}, "">;
type ObjectStack = ReturnType<typeof ObjectStack>;
export default ObjectStack;
