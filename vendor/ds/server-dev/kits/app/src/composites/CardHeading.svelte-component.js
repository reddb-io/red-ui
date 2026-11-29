CardHeading[$.FILENAME] = "kits/app/src/composites/CardHeading.svelte";
import * as $ from "svelte/internal/server";
import { SectionHeading } from "@reddb-io/design-system/base";
import { cardHeading } from "./card-heading.variants.js";
function CardHeading($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
    },
    CardHeading
  );
}
CardHeading.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var CardHeading_default = CardHeading;
export {
  CardHeading_default as default
};
