Badge[$.FILENAME] = "kits/base/src/Badge.svelte";
import * as $ from "svelte/internal/server";
import { badge } from "./badge.variants.js";
function Badge($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        tone = "neutral",
        variant = "tinted",
        class: className,
        children,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      $$renderer2.push(`<span${$.attributes({
        ...rest,
        class: $.clsx(badge({ tone, variant, class: className })),
        "data-badge": true,
        "data-tone": tone,
        "data-variant": variant
      })}>`);
      $.push_element($$renderer2, "span", 55, 0);
      children($$renderer2);
      $$renderer2.push(`<!----></span>`);
      $.pop_element();
    },
    Badge
  );
}
Badge.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Badge_default = Badge;
export {
  Badge_default as default
};
