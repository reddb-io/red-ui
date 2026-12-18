import type { IconGlyph, Tone } from "@reddb-io/design-system/base";
/** Application-owned presence or health, independent of navigation selection. */
export interface NavigationStatus {
    /** Meaning announced alongside the destination, such as Online or Service unavailable. */
    label: string;
    /** Semantic tone of the status mark. Defaults to neutral. */
    tone?: Tone;
}
/** Optional notifications and status shared by the sidebar surfaces. */
export interface NavigationMarkers {
    /** Notification count or short text; undefined omits it. Numeric counts above 99 display 99+ while retaining the exact accessible count. */
    badge?: number | string;
    /** Complete accessible notification description, e.g. 91 unread conversations. */
    badgeLabel?: string;
    /** Semantic notification tone. Defaults to neutral. */
    badgeTone?: Tone;
    /** Presence or health indicator; its required label carries meaning beyond colour. */
    status?: NavigationStatus;
}
export declare function navigationBadge(value: number | string): string;
export declare function navigationMarkerLabel(item: NavigationMarkers, label: string): string;
/** One destination shared by the Application Kit's navigation surfaces. */
export interface ApplicationNavigationItem extends NavigationMarkers {
    /** Optional section title shared by consecutive destinations. */
    group?: string;
    /** Stable identity and the value matched by a surface's required `currentId`. */
    id: string;
    /** Visible destination name. */
    label: string;
    /** Native destination, kept mandatory so navigation remains keyboard reachable. */
    href: string;
    /** Optional decorative glyph, drawn through the Base Icon contract beside the label. */
    icon?: IconGlyph;
    /** Present but unavailable and removed from the tab order by canonical NavItem. */
    disabled?: boolean;
    /** Optional consumer action performed when the destination is chosen. */
    onselect?: () => void;
}
/** Preserve input order and a single current destination across sections. */
export declare function navigationSections<T extends {
    group?: string;
}>(items: readonly T[]): {
    title?: string;
    items: T[];
}[];
/** A destination after the surface has resolved its single current item. */
export interface ResolvedApplicationNavigationItem extends ApplicationNavigationItem {
    current: boolean;
}
/** Resolve current-item state once, refusing ambiguous or missing identities. Without a currentId no item is current. */
export declare function navigationItems<T extends {
    id: string;
}>(items: readonly T[], currentId: string | undefined): readonly (T & {
    current: boolean;
})[];
/** A primary destination. Without href, or with `menu`, it owns a contextual menu. */
export interface PrimaryNavigationItem extends NavigationMarkers {
    /** Stable section identity; distinct from whether its menu is open. */
    id: string;
    /** Visible label on the mobile bar and accessible desktop name. */
    label: string;
    /** Native link destination. Omit for a section that only opens a contextual sidebar. */
    href?: string;
    /** Pair a link with a contextual sidebar: it opens with the page, and choosing the current area again folds it away. */
    menu?: boolean;
    /** Decorative glyph rendered through Base Icon. */
    icon?: IconGlyph;
    /** Optional initials when there is no glyph. */
    fallback?: string;
    /** Unavailable entries retain their place and cannot be activated. */
    disabled?: boolean;
    /** Optional action when activated; routing and currentId remain application-owned. */
    onselect?: () => void;
}
/** Whether a primary destination owns a contextual menu. */
export declare function ownsMenu(item: PrimaryNavigationItem): boolean;
interface Activation {
    button?: number;
    metaKey?: boolean;
    ctrlKey?: boolean;
    shiftKey?: boolean;
    altKey?: boolean;
    preventDefault?: () => void;
}
/**
 * What choosing a primary destination does to the contextual menu. A link to
 * another page leaves the menu to the page it opens; the current area keeps the
 * reader in place and toggles its own.
 */
export declare function primaryActivation(item: PrimaryNavigationItem, currentId: string | undefined, open: boolean, event?: Activation): "leave" | "close" | "open" | "toggle";
export {};
