import { type InputSize } from "./input.variants";
/** One look per control size, for a `size` variant. */
export declare function bySize<Look>(look: (size: InputSize) => Look): Record<InputSize, Look>;
/** A centred segment of a date or a time: the Input skin, as wide as its digits need. */
export declare function segment(size: InputSize, digits?: 2 | 4): string;
