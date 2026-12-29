/**
 * The parts of a chart's actions. `floating` is a chart with no row to share: its actions stand
 * over the drawing's corner, on their own ground. The classes are fixed, with no caller
 * overrides, so a chart that draws only SVG does not ship the variants library for them.
 */
export declare function chartActions(floating?: boolean): {
    /** The row's end, where a chart has a row to share. It leaves the corner to the data button of a chart around it. */
    bar: string;
    action: string;
    /** Closed, the data takes no room: its button sits in the chart's corner. */
    data: string;
    /** A `summary`, so it takes a quiet Button's states rather than the element. */
    toggle: string;
    glyph: string;
    scroll: string;
    table: string;
    headRow: string;
    head: string;
    row: string;
    rowHead: string;
    cell: string;
};
/** Room for the data button at the end of a chart's first row: an `sm` square and the gap beside it. */
export declare const chartCorner = "pe-[var(--reddb-spatial-control-height-md)] pointer-coarse:pe-[var(--reddb-spatial-target-min)]";
/** The same room, handed to a chart nested in the one that owns the button. */
export declare const chartCornerWithin = "[--reddb-composition-chart-corner:var(--reddb-spatial-control-height-md)] pointer-coarse:[--reddb-composition-chart-corner:var(--reddb-spatial-target-min)]";
