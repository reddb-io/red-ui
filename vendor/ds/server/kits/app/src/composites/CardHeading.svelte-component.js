import * as $ from "svelte/internal/server";
import { SectionHeading } from "@reddb-io/design-system/base";
import { cardHeading } from "./card-heading.variants.js";
function CardHeading($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      title,
      description,
      level = 2,
      size = "sm",
      actions,
      class: className,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    SectionHeading($$renderer2, $.spread_props([
      rest,
      {
        "data-card-heading": true,
        title,
        description,
        level,
        size,
        rule: false,
        actions,
        class: cardHeading({ class: className })
      }
    ]));
  });
}
export {
  CardHeading as default
};
