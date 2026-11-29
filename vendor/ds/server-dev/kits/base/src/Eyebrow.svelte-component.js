Eyebrow[$.FILENAME] = "kits/base/src/Eyebrow.svelte";
import * as $ from "svelte/internal/server";
import { eyebrow } from "./eyebrow.variants.js";
function Eyebrow($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        as = "p",
        class: className,
        children,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      $.validate_dynamic_element_tag(() => as);
      $.validate_void_dynamic_element(() => as);
      $.push_element($$renderer2, as, 19, 0);
      $.element(
        $$renderer2,
        as,
        () => {
          $$renderer2.push(`${$.attributes({
            ...rest,
            "data-eyebrow": true,
            "data-type-role": "eyebrow",
            class: $.clsx(eyebrow({ class: className }))
          })}`);
        },
        () => {
          children($$renderer2);
          $$renderer2.push(`<!---->`);
        }
      );
      $.pop_element();
    },
    Eyebrow
  );
}
Eyebrow.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Eyebrow_default = Eyebrow;
export {
  Eyebrow_default as default
};
