import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Timeline } from "@reddb-io/design-system/base";
import { activityFeed } from "./activity-feed.variants.js";
var rest_excludes = /* @__PURE__ */ new Set(["$$slots", "$$events", "$$legacy", "items", "label", "class"]);
function ActivityFeed($$anchor, $$props) {
  $.push($$props, true);
  let label = $.prop($$props, "label", 3, "Activity feed"), rest = $.rest_props($$props, rest_excludes);
  const styles = $.derived(activityFeed);
  {
    let $0 = $.derived(() => $.get(styles).root({ class: $$props.class }));
    Timeline($$anchor, $.spread_props(() => rest, {
      get items() {
        return $$props.items;
      },
      get label() {
        return label();
      },
      "data-activity-feed": true,
      get class() {
        return $.get($0);
      }
    }));
  }
  $.pop();
}
export {
  ActivityFeed as default
};
