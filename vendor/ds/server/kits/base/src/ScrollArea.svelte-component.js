import * as $ from "svelte/internal/server";
import { scrollArea } from "./scroll-area.variants.js";
function ScrollArea($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    children?.($$renderer2);
    $$renderer2.push(`<!----></div>`);
  });
}
export {
  ScrollArea as default
};
