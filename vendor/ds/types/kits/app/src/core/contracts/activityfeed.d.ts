import type { CollectionStateContract, FieldSize, TimelineItem } from "@reddb-io/design-system/base";
type ActivityFeedItem = TimelineItem;
/** Portable ActivityFeed properties shared by native adapters; its state follows the shared collection contract. */
export interface ActivityFeedContract extends CollectionStateContract {
    /** Status announced while previously loaded items remain visible. Defaults to Refreshing. */
    refreshingLabel?: string;
    /** Caller-owned activity in chronological display order. */
    items: readonly ActivityFeedItem[];
    /** Accessible name for this activity stream. */
    label?: string;
    /** The size of the Timeline and of what the feed says of its request, relative to Density. Defaults to `md`. */
    size?: FieldSize;
}
export {};
