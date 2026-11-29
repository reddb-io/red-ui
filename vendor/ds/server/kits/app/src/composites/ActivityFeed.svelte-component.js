import * as $ from "svelte/internal/server";
import { Timeline } from "@reddb-io/design-system/base";
import { activityFeed } from "./activity-feed.variants.js";
function ActivityFeed($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
  });
}
export {
  ActivityFeed as default
};
