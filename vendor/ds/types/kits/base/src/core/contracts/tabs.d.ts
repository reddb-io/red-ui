import type { TabItem, TabsSize } from "../../tabs.variants";
/** Canonical portable Tabs properties, shared by native adapters. */
export interface TabsContract {
    /** Accessible name for the tablist. */
    label: string;
    /** Stable values and visible labels; panel content remains caller-owned. */
    items: readonly TabItem[];
    /** Selected tab value; defaults to the first enabled tab. */
    value?: string;
    /**
         * Axis of the tablist, which sets `aria-orientation` and the arrow keys that move between
         * tabs. Defaults to `horizontal`.
         */
    orientation?: "horizontal" | "vertical";
    /** Disables every tab, so none can be selected. */
    disabled?: boolean;
    /** Select the panel containing a same-page fragment target. */
    followHash?: boolean;
    /**
         * The trigger size, relative to Density: `xs` for a dense tool strip, then Button's and the fields' `sm` (default, the compact tablist Tabs always drew), `md` and `lg`, so the
         * tablist sits level with peers of the same size.
         */
    size?: TabsSize;
    /**
         * Draws only the tablist. The caller renders the selected section in its own region, for a
         * tab strip that drives a split view or a panel elsewhere. Defaults to `false`.
         */
    listOnly?: boolean;
    /**
         * Fills the container's height: the panel takes the height left under the tablist and
         * scrolls inside it. Defaults to `false`.
         */
    fill?: boolean;
    /** What a tab list wider than its container does: `wrap` (more lines, the default) or `scroll` (one line). */
    overflow?: "wrap" | "scroll";
    /** Extra classes merged onto the inner Tabs container wrapping header and panels. */
    innerClass?: string;
    /** Extra classes merged onto the Tabs header bar when leading or actions are rendered. */
    headerClass?: string;
    /** Extra classes merged onto the tablist. */
    listClass?: string;
    /** Extra classes merged onto every tab trigger Button. */
    triggerClass?: string;
    /** Extra classes merged onto every tab panel. */
    contentClass?: string;
}
