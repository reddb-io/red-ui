Incentive[$.FILENAME] = "kits/app/src/composites/Incentive.svelte";
import * as $ from "svelte/internal/server";
import { MediaObject, SectionHeading } from "@reddb-io/design-system/base";
import { incentive } from "./incentive.variants.js";
function Incentive($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const instanceId = $.props_id($$renderer2);
      const headingId = `${instanceId}-title`;
      const {
        title,
        description,
        level = 2,
        icon,
        actions,
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const slots = incentive();
      $.prevent_snippet_stringification(incentiveIcon);
      function incentiveIcon($$renderer3) {
        $.validate_snippet_args($$renderer3);
        $$renderer3.push(`<div data-incentive-icon="" aria-hidden="true"${$.attr_class($.clsx(slots.icon()))}>`);
        $.push_element($$renderer3, "div", 37, 2);
        icon($$renderer3);
        $$renderer3.push(`<!----></div>`);
        $.pop_element();
      }
      MediaObject($$renderer2, $.spread_props([
        rest,
        {
          "data-incentive": true,
          role: "region",
          "aria-labelledby": headingId,
          media: incentiveIcon,
          align: "start",
          gap: "md",
          contentClass: slots.content(),
          class: slots.root({ class: className }),
          children: $.prevent_snippet_stringification(($$renderer3) => {
            SectionHeading($$renderer3, {
              title,
              description,
              level,
              actions,
              titleId: headingId,
              size: "sm",
              rule: false,
              class: slots.heading()
            });
          }),
          $$slots: { default: true }
        }
      ]));
    },
    Incentive
  );
}
Incentive.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Incentive_default = Incentive;
export {
  Incentive_default as default
};
