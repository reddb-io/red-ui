Divider[$.FILENAME] = "kits/base/src/Divider.svelte";
import * as $ from "svelte/internal/server";
import { divider } from "./divider.variants.js";
function Divider($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        orientation = "horizontal",
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      $$renderer2.push(`<div${$.attributes({
        ...rest,
        "data-divider": true,
        role: "separator",
        "aria-orientation": orientation,
        class: $.clsx(divider({ orientation, class: className }))
      })}>`);
      $.push_element($$renderer2, "div", 16, 0);
      $$renderer2.push(`</div>`);
      $.pop_element();
    },
    Divider
  );
}
Divider.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Divider_default = Divider;
export {
  Divider_default as default
};
