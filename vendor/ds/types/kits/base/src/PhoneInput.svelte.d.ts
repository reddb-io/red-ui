import type { PhoneInputContract, PhoneCountry } from "./core/contracts/phoneinput";
interface Props extends PhoneInputContract {
    /** Additional classes on the field root. */
    class?: string;
    /** Reports unmasked international values after user edits and native form reset. */
    onvaluechange?: (value: string) => void;
    /** Reports country changes from selection or an international paste. */
    oncountrychange?: (country: PhoneCountry) => void;
}
declare const PhoneInput: import("svelte").Component<Props, {}, "value">;
type PhoneInput = ReturnType<typeof PhoneInput>;
export default PhoneInput;
