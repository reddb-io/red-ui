Stack[$.FILENAME] = "kits/base/src/Stack.svelte";
import * as $ from "svelte/internal/server";
import { stack } from "./stack.variants.js";
function Stack($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        gap = "layout-md",
        direction = "column",
        align = "stretch",
        justify = "start",
        wrap = false,
        class: className,
        children,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      $$renderer2.push(`<div${$.attributes({
        ...rest,
        "data-stack": true,
        "data-stack-direction": direction,
        class: $.clsx(stack({ gap, direction, align, justify, wrap, class: className }))
      })}>`);
      $.push_element($$renderer2, "div", 50, 0);
      children?.($$renderer2);
      $$renderer2.push(`<!----></div>`);
      $.pop_element();
    },
    Stack
  );
}
Stack.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Stack_default = Stack;
export {
  Stack_default as default
};
