/** Each flourish and the token holding its amount. */
export declare const FLOURISHES: {
    /** A released Button or Card springs past its size, then settles on the pop spring. */
    readonly release: "--reddb-motion-release-overshoot";
    /** A Checkbox, Radio or Switch mark rocks each way once. */
    readonly wiggle: "--reddb-motion-wiggle";
    /** A newly selected Tab or ToggleGroup item dims and brightens back once. */
    readonly blink: "--reddb-motion-blink";
    /** A Badge's box pops when its count or label changes. */
    readonly jump: "--reddb-motion-jump";
};
export type Flourish = keyof typeof FLOURISHES;
/** A motion token's amount where `node` is: 0 when absent, at a level without it, or under reduced motion. */
export declare function flourishAmount(node: Element, property: string): number;
/**
 * Plays `name` once on `node` (its `data-flourish` rule in tokens.css), from
 * the first frame if one is still playing. Nothing happens, and it returns
 * false, where the level's amount is 0.
 */
export declare function flourish(node: Element, name: Flourish): boolean;
/**
 * Code cells that just took a character, or the stars a rating just filled,
 * pop as a checked box does, one stagger step apart when several fill at once. Like the check it plays from tactile
 * up, by the press depth; calm and reduced motion keep still. The cell grows
 * around its centre, so the character stays in its place.
 */
export declare function popFilled(cells: readonly (HTMLElement | null | undefined)[]): void;
/**
 * What the user just changed in place (a chosen file's name, a region's content) enters as an arriving
 * row does, from the first frame each time. The mark leaves with the animation, so a panel that is
 * hidden and shown again does not play it a second time.
 */
export declare function arriveAgain(node: Element | null | undefined): void;
/** Plays the animation the Tokens Layer gives `attribute` on `node`, from the first frame, and drops the mark when it ends. */
export declare function playOnce(node: Element | null | undefined, attribute: string): void;
/**
 * Pages that take each other's place in one box, as a calendar's months: the next one comes in from
 * the side it was turned to and its title arrives with it. The first page is simply there.
 */
export declare class PageTurns {
    #private;
    /** Call with the `page` now drawn in `box`, any number that grows with the pages. */
    turn(page: number, rtl: boolean, box: HTMLElement | null | undefined, title?: Element | null): void;
}
/** A Meter whose tone just changed swells its bar once the fill gets there, as a Progress that finished does. */
export declare function swellBar(track: Element | null | undefined): void;
/**
 * Release overshoot: a press released on `node` springs it past its size and
 * back on the pop spring. A press that starts on a control inside `node` (a
 * Button in a Card) is that control's own. Tabs, toggles and menu items keep
 * still: they answer with a blink or nothing.
 */
export declare function releaseFlourish(node: HTMLElement): () => void;
/** Wiggle: a Checkbox, Radio or Switch the user just changed rocks its mark (the drawn control, or the switch itself). */
export declare function wiggleChoice(input: HTMLInputElement): boolean;
/**
 * Blink: the item of `list` matching `selected` blinks when it becomes the
 * selection right after the user pointed or typed in the list. A selection
 * set by the caller (a route, a reset) or present at mount does not blink.
 * Items of a nested list are skipped. `moving` is for a list whose items come
 * and go as the selection moves, such as a pager's window of pages.
 */
export declare function blinkOnSelect(list: HTMLElement, selected: string, moving?: boolean): () => void;
/** A destination or a choice that has just become the current one: `node`, its mark, pops as a changed Badge's box does. */
export declare function popOnChoice(node: Element | null | undefined): void;
/** Badge jump: `node`'s box pops when its text changes after mount; the text itself does not move. */
export declare function jumpOnChange(node: HTMLElement): () => void;
/**
 * Success burst: the Celebration sparks fly from `node`'s centre, from the
 * level's particle budget (`--reddb-motion-celebration-particles` × the
 * spark share). They paint in a fixed layer that takes no pointer and leaves
 * when the last spark lands, so a Button that clips its sheen does not clip
 * them. Returns the number of sparks; 0 where the level has no burst.
 */
export declare function successBurst(node: HTMLElement, seed?: number): number;
