import type { LogoSurface } from "../logo.marks";
import type { FieldSize } from "./control-size";
export type NavbarCollapse = "responsive" | "expanded" | "collapsed";
export type NavbarAlign = "start" | "center";
export declare const NAVBAR_ALIGNMENTS: readonly ["start", "center"];
export declare const NAVBAR_COLLAPSE: readonly ["responsive", "expanded", "collapsed"];
export interface NavbarArrangements {
    rail: boolean;
    compact: boolean;
}
/** Decide arrangements without consulting viewport state in JavaScript. */
export declare function arrangements(collapse: NavbarCollapse): NavbarArrangements;
/** Destination and local surface for the Navbar's standard Logo. */
export interface NavbarLogo {
    /** Destination of the Logo link. Omit to show a static Mark. */
    href?: string;
    /** Accessible name for a linked Logo. Defaults to the Logo's home label. */
    label?: string;
    /** Surface behind the Mark when it differs from the document Color Scheme. */
    on?: LogoSurface;
    /** Application routing handler for a linked Logo. */
    onselect?: (event: MouseEvent) => void;
}
export declare const NAVBAR_LOGO_SYMBOL_PX = 20;
export declare const NAVBAR_PRODUCT_SYMBOL_PX = 16;
/**
 * The symbol's height at each size of the bar, in pixels: the horizontal Mark, and the symbol a
 * product name stands beside. Never under the Brand's 16px minimum, so with its clearspace a
 * bar's Mark takes 24px at the smallest.
 */
export declare const NAVBAR_SYMBOLS: {
    readonly xs: {
        readonly mark: 16;
        readonly product: 16;
    };
    readonly sm: {
        readonly mark: 18;
        readonly product: 16;
    };
    readonly md: {
        readonly mark: 20;
        readonly product: 16;
    };
    readonly lg: {
        readonly mark: 24;
        readonly product: 20;
    };
    readonly xl: {
        readonly mark: 28;
        readonly product: 24;
    };
};
/** The height of the symbol a bar of `size` shows, beside a product name or alone. */
export declare function navbarSymbol(size: FieldSize, product: string | undefined): number;
/** The edge under the bar's current destination slides to the next one, as a tab's does. */
export declare function navbarIndicator(links: HTMLElement): () => void;
export declare function navbarLogo(logo: boolean | NavbarLogo): NavbarLogo | undefined;
export interface NavbarLink {
    id: string;
    label: string;
    href?: string;
    current?: boolean | "page" | "step" | "location" | "date" | "time" | "true";
    active?: boolean;
    disabled?: boolean;
    onselect?: () => void;
}
