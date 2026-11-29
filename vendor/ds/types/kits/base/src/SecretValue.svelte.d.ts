import type { SecretValueContract } from "./core/contracts/secretvalue";
interface Props extends SecretValueContract {
    /** Additional composition classes. */
    class?: string;
}
declare const SecretValue: import("svelte").Component<Props, {}, "">;
type SecretValue = ReturnType<typeof SecretValue>;
export default SecretValue;
