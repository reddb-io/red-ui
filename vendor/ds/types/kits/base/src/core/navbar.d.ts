import type { LogoSurface } from "../logo.marks";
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
