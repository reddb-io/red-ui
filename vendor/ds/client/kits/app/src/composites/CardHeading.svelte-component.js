import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { SectionHeading } from "@reddb-io/design-system/base";
import { cardHeading } from "./card-heading.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "title",
  "description",
  "level",
  "size",
  "actions",
  "class"
]);
function CardHeading($$anchor, $$props) {
  $.push($$props, true);
  const level = $.prop($$props, "level", 3, 2), size = $.prop($$props, "size", 3, "sm"), rest = $.rest_props($$props, rest_excludes);
  {
    let $0 = $.derived(() => cardHeading({ class: $$props.class }));
    SectionHeading($$anchor, $.spread_props(() => rest, {
      "data-card-heading": true,
      get title() {
        return $$props.title;
      },
      get description() {
        return $$props.description;
      },
      get level() {
        return level();
      },
      get size() {
        return size();
      },
      rule: false,
      get actions() {
        return $$props.actions;
      },
      get class() {
        return $.get($0);
      }
    }));
  }
  $.pop();
}
export {
  CardHeading as default
};
