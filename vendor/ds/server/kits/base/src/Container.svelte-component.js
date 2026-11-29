import * as $ from "svelte/internal/server";
import { container } from "./container.variants.js";
function Container($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      size = "wide",
      class: className,
      children,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    $$renderer2.push(`<div${$.attributes({
      ...rest,
      "data-container": true,
      "data-container-size": size,
      class: $.clsx(container({ size, class: className }))
    })}>`);
    children?.($$renderer2);
    $$renderer2.push(`<!----></div>`);
  });
}
export {
  Container as default
};
