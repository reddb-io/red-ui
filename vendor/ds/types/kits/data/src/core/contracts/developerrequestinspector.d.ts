import type { FieldSize } from "@reddb-io/design-system/base";
import type { DeveloperRequest } from "../../developer-panel";
/** Portable DeveloperRequestInspector properties shared by native adapters. */
export interface DeveloperRequestInspectorContract {
    /** Sanitized request snapshot in chronological order, owned by the host. */
    requests: readonly DeveloperRequest[];
    /**
     * The size of the bars, the rows, the detail and the controls together, relative to Density.
     * Defaults to the size of the DeveloperPanel around it, else `md`.
     */
    size?: FieldSize;
}
