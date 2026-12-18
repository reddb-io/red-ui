/**
 * Ensures `target="_blank"` anchors always include `noopener` and `noreferrer`,
 * merging with any caller-supplied `rel` tokens (`nofollow`, `sponsored`, `ugc`,
 * `external`, `prev`, `next`, `tag`, `author`, …) without duplicating tokens.
 */
export declare function safeRel(target: string | null | undefined, rel: string | null | undefined): string | undefined;
