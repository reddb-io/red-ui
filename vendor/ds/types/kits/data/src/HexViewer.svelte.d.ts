export { formatHex, hexBytes } from "./hex";
export type { HexInput, HexRow } from "./hex";
import type { HexViewerContract } from "./core/contracts/hexviewer";
interface Props extends HexViewerContract {
    /** Extra classes, merged onto the root `section`. */
    class?: string;
}
declare const HexViewer: import("svelte").Component<Props, {}, "">;
type HexViewer = ReturnType<typeof HexViewer>;
export default HexViewer;
