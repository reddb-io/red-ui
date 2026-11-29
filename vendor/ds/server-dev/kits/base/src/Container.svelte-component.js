Container[$.FILENAME] = "kits/base/src/Container.svelte";
import * as $ from "svelte/internal/server";
import { container } from "./container.variants.js";
function Container($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        size = "wide",
        class: className,
        children,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      $$renderer2.push(`<div${$.attributes({
        ...rest,
        "data-container": true,
        "data-container-size": size,
        class: $.clsx(container({ size, class: className }))
      })}>`);
      $.push_element($$renderer2, "div", 22, 0);
      children?.($$renderer2);
      $$renderer2.push(`<!----></div>`);
      $.pop_element();
    },
    Container
  );
}
Container.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Container_default = Container;
export {
  Container_default as default
};
