import * as $ from "svelte/internal/server";
import { label } from "./label.variants.js";
function Label($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      ref = void 0,
      class: className,
      children,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    $$renderer2.push(`<label${$.attributes({ ...rest, class: $.clsx(label({ class: className })) })}>`);
    children?.($$renderer2);
    $$renderer2.push(`<!----></label>`);
    $.bind_props($$props, { ref });
  });
}
export {
  Label as default
};
