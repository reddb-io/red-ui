import type { FieldSize } from "@reddb-io/design-system/base";
/** A host-defined developer panel context. */
export interface DeveloperPanelContext {
    /** Stable identifier for this context. */
    value: string;
    /** Visible context name. */
    label: string;
}
/** Portable developer panel properties. The application owns the source and sanitization of all data. */
export interface DeveloperPanelContract {
    /** Accessible and visible name; defaults to Developer panel. */
    label?: string;
    /** Host-defined contexts. */
    contexts?: readonly DeveloperPanelContext[];
    /** Context values that show the supplied toolbar; omitted means all contexts. */
    toolbarContexts?: readonly string[];
    /** Whether the bottom panel is expanded. */
    open?: boolean;
    /** Hide the panel below the desktop breakpoint. Defaults to false. */
    desktopOnly?: boolean;
    /** Whether the panel is positioned within its host instead of the viewport. */
    contained?: boolean;
    /**
     * The size of the header, the names and the body's type together, relative to Density. Defaults
     * to `md`. Every control in the header stands one step below it, and so do the ones the
     * application puts inside; a DeveloperRequestInspector inside takes the panel's own size.
     */
    size?: FieldSize;
}
