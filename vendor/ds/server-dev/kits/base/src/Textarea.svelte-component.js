Textarea[$.FILENAME] = "kits/base/src/Textarea.svelte";
import * as $ from "svelte/internal/server";
import { getFieldContext } from "./a11y.js";
import { untrack } from "svelte";
import { textarea } from "./textarea.variants.js";
function Textarea($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        ref = void 0,
        value = void 0,
        class: className,
        oninput,
        onvaluechange,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const initial = untrack(() => value);
      function handleInput(event) {
        value = event.currentTarget.value;
        oninput?.(event);
        onvaluechange?.(event.currentTarget.value);
      }
      const insideField = getFieldContext() !== void 0;
      $$renderer2.push(`<textarea${$.attributes({ ...rest, class: $.clsx(textarea({ class: className })) })}>`);
      $.push_element($$renderer2, "textarea", 57, 0);
      const $$body = $.escape(initial);
      if ($$body) {
        $$renderer2.push(`${$$body}`);
      } else {
      }
      $$renderer2.push(`</textarea>`);
      $.pop_element();
      $.bind_props($$props, { ref, value });
    },
    Textarea
  );
}
Textarea.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Textarea_default = Textarea;
export {
  Textarea_default as default
};
