import * as $ from "svelte/internal/server";
import { stack } from "./stack.variants.js";
function Stack($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      gap = "layout-md",
      direction = "column",
      align = "stretch",
      justify = "start",
      wrap = false,
      class: className,
      children,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    $$renderer2.push(`<div${$.attributes({
      ...rest,
      "data-stack": true,
      "data-stack-direction": direction,
      class: $.clsx(stack({ gap, direction, align, justify, wrap, class: className }))
    })}>`);
    children?.($$renderer2);
    $$renderer2.push(`<!----></div>`);
  });
}
export {
  Stack as default
};
