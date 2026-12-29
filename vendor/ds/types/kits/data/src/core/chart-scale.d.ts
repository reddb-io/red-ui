/** Round tick values inside a domain. `count` is how many steps have room. */
export declare function chartTicks(domain: readonly [number, number], count: number, format?: (value: number) => string): number[];
/** An automatic domain, opened to the nearest round step at each end. */
export declare function niceDomain(low: number, high: number, format?: (value: number) => string): [number, number];
