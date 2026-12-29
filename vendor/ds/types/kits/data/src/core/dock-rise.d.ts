/**
 * A dock at the bottom edge. Opened while it is watched, it rises from the bar it was, its header
 * first, as the Tokens' `[data-dock-rising]` draws it. One that is open from the start is simply
 * there, and closing waits on nothing.
 */
export declare class DockRise {
    #private;
    /** The dock as it stands now. */
    turn(dock: Element | null | undefined, open: boolean): void;
}
