/** Truncate at a whole reading. Keep the full accessible text and every measured width. */
export declare function fitLegend(node: HTMLElement, mode?: "scroll" | "truncate"): {
    update(next?: "scroll" | "truncate"): void;
    destroy(): void;
};
