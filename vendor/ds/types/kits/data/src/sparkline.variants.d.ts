/** A Sparkline's five sizes, from its Spec: the drawing's height in md controls. */
export declare const SPARKLINE_SIZES: readonly ["xs", "sm", "md", "lg", "xl"];
export type SparklineSize = (typeof SPARKLINE_SIZES)[number];
/** The drawing's height for each size, in md control rows of the current Density. */
export declare const SPARKLINE_ROWS: Record<SparklineSize, number>;
export declare const sparkline: import("tailwind-variants").TVReturnType<{
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            dot?: import("tailwind-variants").ClassValue;
            drawing?: import("tailwind-variants").ClassValue;
            reference?: import("tailwind-variants").ClassValue;
            endpoint?: import("tailwind-variants").ClassValue;
            crosshair?: import("tailwind-variants").ClassValue;
        };
    };
} | {
    [x: string]: {
        [x: string]: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            dot?: import("tailwind-variants").ClassValue;
            drawing?: import("tailwind-variants").ClassValue;
            reference?: import("tailwind-variants").ClassValue;
            endpoint?: import("tailwind-variants").ClassValue;
            crosshair?: import("tailwind-variants").ClassValue;
        };
    };
} | {}, {
    root: string;
    drawing: string;
    reference: string;
    endpoint: string;
    crosshair: string;
    dot: string;
}, undefined, {
    [key: string]: {
        [key: string]: import("tailwind-variants").ClassValue | {
            root?: import("tailwind-variants").ClassValue;
            dot?: import("tailwind-variants").ClassValue;
            drawing?: import("tailwind-variants").ClassValue;
            reference?: import("tailwind-variants").ClassValue;
            endpoint?: import("tailwind-variants").ClassValue;
            crosshair?: import("tailwind-variants").ClassValue;
        };
    };
} | {}, {
    root: string;
    drawing: string;
    reference: string;
    endpoint: string;
    crosshair: string;
    dot: string;
}, import("tailwind-variants").TVReturnTypeLike<unknown, {
    root: string;
    drawing: string;
    reference: string;
    endpoint: string;
    crosshair: string;
    dot: string;
}>>;
