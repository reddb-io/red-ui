import * as $ from "svelte/internal/server";
import { indicator } from "./indicator.variants.js";
function Indicator($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      marker,
      children,
      position = "top-end",
      class: className,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    const slots = $.derived(() => indicator({ position }));
    $$renderer2.push(`<span${$.attributes({
      ...rest,
      class: $.clsx(slots().root({ class: className })),
      "data-indicator": true
    })}><span${$.attr_class($.clsx(slots().marker()))} data-indicator-marker="">`);
    marker($$renderer2);
    $$renderer2.push(`<!----></span> `);
    children($$renderer2);
    $$renderer2.push(`<!----></span>`);
  });
}
export {
  Indicator as default
};
