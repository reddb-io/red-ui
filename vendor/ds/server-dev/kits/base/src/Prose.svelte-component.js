Prose[$.FILENAME] = "kits/base/src/Prose.svelte";
import * as $ from "svelte/internal/server";
import { prose } from "./prose.variants.js";
function Prose($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        measure = "prose",
        striped = false,
        as = "div",
        class: className,
        children,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      $.validate_dynamic_element_tag(() => as);
      $.validate_void_dynamic_element(() => as);
      $.push_element($$renderer2, as, 34, 0);
      $.element(
        $$renderer2,
        as,
        () => {
          $$renderer2.push(`${$.attributes({
            ...rest,
            "data-prose": true,
            "data-prose-measure": measure,
            class: $.clsx(prose({ measure, striped, class: className }))
          })}`);
        },
        () => {
          children?.($$renderer2);
          $$renderer2.push(`<!---->`);
        }
      );
      $.pop_element();
    },
    Prose
  );
}
Prose.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Prose_default = Prose;
export {
  Prose_default as default
};
