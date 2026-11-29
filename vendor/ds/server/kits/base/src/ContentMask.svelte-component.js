import * as $ from "svelte/internal/server";
import { CONTENT_MASK_CLIP_PATHS, contentMask } from "./content-mask.variants.js";
function ContentMask($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      shape,
      children,
      class: className,
      style,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    $$renderer2.push(`<div${$.attributes({
      ...rest,
      "data-content-mask": true,
      "data-shape": shape,
      style: `${style ?? ""}; clip-path: ${CONTENT_MASK_CLIP_PATHS[shape]}`,
      class: $.clsx(contentMask({ class: className }))
    })}>`);
    children($$renderer2);
    $$renderer2.push(`<!----></div>`);
  });
}
export {
  ContentMask as default
};
