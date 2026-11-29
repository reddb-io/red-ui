import * as $ from "svelte/internal/server";
import { badge } from "./badge.variants.js";
function Badge($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    children($$renderer2);
    $$renderer2.push(`<!----></span>`);
  });
}
export {
  Badge as default
};
