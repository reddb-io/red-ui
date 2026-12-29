import type { ToolbarItem } from "../../composites/command-surfaces.behavior";
import type { ToolbarAppearance, ToolbarLabels, ToolbarOverflow, ToolbarSize } from "../../composites/toolbar.variants";
type Orientation = "horizontal" | "vertical";
/** Portable Toolbar properties shared by native adapters. */
export interface ToolbarContract {
    /** Accessible name for the toolbar. */
    label: string;
    /**
         * Actions and destinations in order; an enabled item with an `href` renders as a link, any
         * other as a button that calls its `onselect`.
         */
    items?: readonly ToolbarItem[];
    /**
         * Layout direction and the arrow-key axis: `horizontal` or `vertical`. Defaults to
         * `horizontal`.
         */
    orientation?: Orientation;
    /** Size of the item controls, `3xs` to `2xl`, as a Button's. Unset follows the group's control size, else `md`. */
    size?: ToolbarSize;
    /** `outline` draws its own box. `plain` sits inside a panel, header or footer that already has one. Defaults to `outline`. */
    appearance?: ToolbarAppearance;
    /**
         * Where an item's name goes. `beside` follows the glyph, and only for an item with `showLabel`;
         * `below` puts every name under its glyph, in tiles that share the toolbar's width and wrap
         * instead of collapsing. Defaults to `beside`.
         */
    labels?: ToolbarLabels;
    /**
         * Whether arrow-key focus wraps from the last item back to the first, and the reverse. Defaults
         * to `true`.
         */
    loop?: boolean;
    /**
         * What a horizontal toolbar does when its items do not fit: `wrap` adds lines, or
         * `collapse` keeps one line, measures it and moves the items past the fit into a labelled
         * "More" menu. A collapsing toolbar takes the full width its container gives it; a vertical
         * toolbar always stacks. Defaults to `wrap`.
         */
    overflow?: ToolbarOverflow;
    /** Accessible name and visible text of the "More" menu trigger when items collapse. Defaults to `More`. */
    moreLabel?: string;
}
export {};
