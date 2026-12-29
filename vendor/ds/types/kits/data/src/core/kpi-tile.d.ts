/**
 * A tile that gives a Sparkline a whole row to itself says how tall it should be. The tile
 * stays free of the chart: it names a height, and only a Sparkline inside it reads it.
 */
export declare const SPARKLINE_TILE_CONTEXT = "reddb-sparkline-tile";
/** The drawing's height in a compact KpiCard, in md control rows of the current Density. */
export declare const KPI_TILE_ROWS = 3;
/**
 * The two lines a compact card gives its description: what comes before the first ` · `,
 * and the rest. One without a separator is a single line.
 */
export declare function kpiDescriptionParts(description: string): readonly [string] | readonly [string, string];
