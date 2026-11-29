ScrollArea[$.FILENAME] = "kits/base/src/ScrollArea.svelte";
import * as $ from "svelte/internal/server";
import { scrollArea } from "./scroll-area.variants.js";
function ScrollArea($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        label,
        orientation = "vertical",
        variant = "outline",
        class: className,
        children,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      $$renderer2.push(`<div${$.attributes({
        ...rest,
        "data-scroll-area": true,
        role: "region",
        "aria-label": label,
        tabindex: "0",
        class: $.clsx(scrollArea({ orientation, variant, class: className }))
      })}>`);
      $.push_element($$renderer2, "div", 31, 0);
      children?.($$renderer2);
      $$renderer2.push(`<!----></div>`);
      $.pop_element();
    },
    ScrollArea
  );
}
ScrollArea.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var ScrollArea_default = ScrollArea;
export {
  ScrollArea_default as default
};
