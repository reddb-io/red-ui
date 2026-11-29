AspectRatio[$.FILENAME] = "kits/base/src/AspectRatio.svelte";
import * as $ from "svelte/internal/server";
import { aspectRatio, DEFAULT_ASPECT_RATIO } from "./aspect-ratio.variants.js";
function AspectRatio($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      $.push_element($$renderer2, "div", 25, 0);
      children?.($$renderer2);
      $$renderer2.push(`<!----></div>`);
      $.pop_element();
    },
    AspectRatio
  );
}
AspectRatio.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var AspectRatio_default = AspectRatio;
export {
  AspectRatio_default as default
};
