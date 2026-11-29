import * as $ from "svelte/internal/server";
import { getFieldContext } from "./a11y.js";
import { untrack } from "svelte";
import { textarea } from "./textarea.variants.js";
function Textarea($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    const $$body = $.escape(initial);
    if ($$body) {
      $$renderer2.push(`${$$body}`);
    } else {
    }
    $$renderer2.push(`</textarea>`);
    $.bind_props($$props, { ref, value });
  });
}
export {
  Textarea as default
};
