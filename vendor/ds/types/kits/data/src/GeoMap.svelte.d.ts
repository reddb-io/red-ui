export type { GeoMapPoint, GeoMapRoute, GeoMapGeography, GeoMapGeometry } from "./geo-map";
import type { GeoMapContract } from "./core/contracts/geomap";
interface Props extends GeoMapContract {
    /** Reports pointer, keyboard or data-list selection of a point. */
    onselectedchange?: (id: string) => void;
    /** Extra classes on the figure. */
    class?: string;
}
declare const GeoMap: import("svelte").Component<Props, {}, "selected">;
type GeoMap = ReturnType<typeof GeoMap>;
export default GeoMap;
