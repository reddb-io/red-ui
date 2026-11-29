import * as $ from "svelte/internal/server";
import { aspectRatio, DEFAULT_ASPECT_RATIO } from "./aspect-ratio.variants.js";
function AspectRatio($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      ratio = DEFAULT_ASPECT_RATIO,
      class: className,
      style,
      children,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    $$renderer2.push(`<div${$.attributes({
      ...rest,
      "data-aspect-ratio": true,
      style: `${style ?? ""}; aspect-ratio: ${ratio}`,
      class: $.clsx(aspectRatio({ class: className }))
    })}>`);
    children?.($$renderer2);
    $$renderer2.push(`<!----></div>`);
  });
}
export {
  AspectRatio as default
};
