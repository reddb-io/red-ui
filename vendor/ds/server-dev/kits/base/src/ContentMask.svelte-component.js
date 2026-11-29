ContentMask[$.FILENAME] = "kits/base/src/ContentMask.svelte";
import * as $ from "svelte/internal/server";
import { CONTENT_MASK_CLIP_PATHS, contentMask } from "./content-mask.variants.js";
function ContentMask($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      $.push_element($$renderer2, "div", 24, 0);
      children($$renderer2);
      $$renderer2.push(`<!----></div>`);
      $.pop_element();
    },
    ContentMask
  );
}
ContentMask.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var ContentMask_default = ContentMask;
export {
  ContentMask_default as default
};
