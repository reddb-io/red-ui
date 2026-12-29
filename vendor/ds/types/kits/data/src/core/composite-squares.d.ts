import type { CompositeTick, ResolvedCompositePoint } from "./composite-chart";
export interface CompositeSquares {
    /** The series they count. */
    id: string;
    /** Whether they stand in a lane of their own, with its scale. */
    lane: boolean;
    /** How many units one square stands for. */
    unit: number;
    /** One square with its gap, up. */
    pitch: number;
    /** How many columns fit across the plot. */
    columns: number;
    /** Where the lowest square stands, from the top of the plot. */
    floor: number;
    /** The top of the lane, from the top of the plot. */
    top: number;
    /** Whether the lane has room for its name. */
    named: boolean;
    /** The lane's own scale. */
    ticks: CompositeTick[];
}
/** One square for each unit; for 2, 5, 10, 20 and so on when they would be too small to count. */
export declare function squaresScale(peak: number, room: number): {
    unit: number;
    rows: number;
};
/**
 * Every sample gets a column while one fits, and as many as keep the squares square when there
 * is more room: `cell` is the room between two samples. Closer than that, a column shows the
 * sample nearest to it.
 */
export declare function squaresPitch(pitch: number, room: number, cell: number, width: number): {
    pitch: number;
    columns: number;
};
/** The least room between two samples, on the sample axis. */
export declare function squaresInterval(points: readonly ResolvedCompositePoint[], interval: number): number;
/** Where the squares stand in a plot `height` tall, and what the lane leaves to the other layers. */
export declare function squaresLayout(series: {
    id: string;
    placement?: "behind" | "lane";
}, peak: number, height: number, options: {
    alone: boolean;
    minimal: boolean;
    width: number;
    cell: number;
}): {
    squares: CompositeSquares;
    plotHeight: number;
};
/** One column of squares, with the sample it shows. */
export interface CompositeSquareColumn {
    key: number;
    path: string;
}
/** The columns across the plot. A count that does not fill its last square leaves it lower. */
export declare function compositeSquareColumns(points: readonly ResolvedCompositePoint[], squares: CompositeSquares, domain: readonly [number, number], width: number, interval: number): CompositeSquareColumn[];
