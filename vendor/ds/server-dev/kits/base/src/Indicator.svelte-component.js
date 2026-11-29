Indicator[$.FILENAME] = "kits/base/src/Indicator.svelte";
import * as $ from "svelte/internal/server";
import { indicator } from "./indicator.variants.js";
function Indicator($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      })}>`);
      $.push_element($$renderer2, "span", 32, 0);
      $$renderer2.push(`<span${$.attr_class($.clsx(slots().marker()))} data-indicator-marker="">`);
      $.push_element($$renderer2, "span", 33, 2);
      marker($$renderer2);
      $$renderer2.push(`<!----></span>`);
      $.pop_element();
      $$renderer2.push(` `);
      children($$renderer2);
      $$renderer2.push(`<!----></span>`);
      $.pop_element();
    },
    Indicator
  );
}
Indicator.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Indicator_default = Indicator;
export {
  Indicator_default as default
};
