/**
 * A labelled rail's column and the one height its tiles share, from the stop's own control
 * height, which the touch floor does not raise. The rail and the menu's foot both declare it.
 */
export declare const RAIL_TILE_BOX: string;
/**
 * Classes for a Button, or a Popover's trigger, at the foot of SidebarLayout's menu: its icon
 * over its name, in the tile the rail draws. `item` goes on the control, `icon` on its Icon and
 * `label` on the name. Beside a rail with no names it is that rail's square with the icon alone,
 * so give a Button a `title`.
 */
export declare const railTile: import("tailwind-variants").TVReturnType<{
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            label?: import("tailwind-variants").ClassValue;
            item?: import("tailwind-variants").ClassValue;
            icon?: import("tailwind-variants").ClassValue;
        };
    };
} | {
    [x: string]: {
        [x: string]: import("tailwind-variants").ClassValue | {
            label?: import("tailwind-variants").ClassValue;
            item?: import("tailwind-variants").ClassValue;
            icon?: import("tailwind-variants").ClassValue;
        };
    };
} | {}, {
    item: string;
    icon: string;
    label: string;
}, undefined, {
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            label?: import("tailwind-variants").ClassValue;
            item?: import("tailwind-variants").ClassValue;
            icon?: import("tailwind-variants").ClassValue;
        };
    };
} | {}, {
    item: string;
    icon: string;
    label: string;
}, import("tailwind-variants").TVReturnTypeLike<unknown, {
    item: string;
    icon: string;
    label: string;
}>>;
