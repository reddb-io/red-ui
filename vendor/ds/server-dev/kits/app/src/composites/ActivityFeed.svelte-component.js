ActivityFeed[$.FILENAME] = "kits/app/src/composites/ActivityFeed.svelte";
import * as $ from "svelte/internal/server";
import { Timeline } from "@reddb-io/design-system/base";
import { activityFeed } from "./activity-feed.variants.js";
function ActivityFeed($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        items,
        label = "Activity feed",
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const styles = $.derived(activityFeed);
      Timeline($$renderer2, $.spread_props([
        rest,
        {
          items,
          label,
          "data-activity-feed": true,
          class: styles().root({ class: className })
        }
      ]));
    },
    ActivityFeed
  );
}
ActivityFeed.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var ActivityFeed_default = ActivityFeed;
export {
  ActivityFeed_default as default
};
