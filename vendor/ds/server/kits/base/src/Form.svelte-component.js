import * as $ from "svelte/internal/server";
import { form } from "./form.variants.js";
function Form($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      ref = void 0,
      class: className,
      children,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    $$renderer2.push(`<form${$.attributes({ ...rest, class: $.clsx(form({ class: className })) })}>`);
    children?.($$renderer2);
    $$renderer2.push(`<!----></form>`);
    $.bind_props($$props, { ref });
  });
}
export {
  Form as default
};
