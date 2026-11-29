import * as $ from "svelte/internal/server";
import { MediaObject, SectionHeading } from "@reddb-io/design-system/base";
import { incentive } from "./incentive.variants.js";
function Incentive($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    function incentiveIcon($$renderer3) {
      $$renderer3.push(`<div data-incentive-icon="" aria-hidden="true"${$.attr_class($.clsx(slots.icon()))}>`);
      icon($$renderer3);
      $$renderer3.push(`<!----></div>`);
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
        children: ($$renderer3) => {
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
        },
        $$slots: { default: true }
      }
    ]));
  });
}
export {
  Incentive as default
};
