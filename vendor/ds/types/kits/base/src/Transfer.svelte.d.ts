import type { TransferContract } from "./core/contracts/transfer";
interface Props extends TransferContract {
}
declare const Transfer: import("svelte").Component<Props, {}, "">;
type Transfer = ReturnType<typeof Transfer>;
export default Transfer;
