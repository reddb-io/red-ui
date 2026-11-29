Input[$.FILENAME] = "kits/base/src/Input.svelte";
import * as $ from "svelte/internal/server";
import { getFieldContext } from "./a11y.js";
import { untrack } from "svelte";
import { input } from "./input.variants.js";
import { inputValue } from "./core/input.js";
function Input($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        ref = void 0,
        value = void 0,
        controlSize = "md",
        class: className,
        oninput,
        onvaluechange,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const initial = untrack(() => value);
      let element = void 0;
      function handleInput(event) {
        const element2 = event.currentTarget;
        value = inputValue(element2);
        oninput?.(event);
        onvaluechange?.(value);
      }
      const insideField = getFieldContext() !== void 0;
      $$renderer2.push(`<input${$.attributes(
        {
          ...rest,
          value: initial,
          class: $.clsx(input({ size: controlSize, class: className }))
        },
        void 0,
        void 0,
        void 0,
        4
      )}/>`);
      $.push_element($$renderer2, "input", 78, 0);
      $.pop_element();
      $.bind_props($$props, { ref, value });
    },
    Input
  );
}
Input.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Input_default = Input;
export {
  Input_default as default
};
