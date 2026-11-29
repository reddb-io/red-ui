import * as $ from "svelte/internal/server";
import { list } from "./list.variants.js";
function List($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      ordered = false,
      gap = "md",
      class: className,
      children,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    if (ordered) {
      $$renderer2.push(`<!--[0--><ol${$.attributes({
        ...rest,
        "data-list": true,
        class: $.clsx(list({ gap, class: className }))
      })}>`);
      children?.($$renderer2);
      $$renderer2.push(`<!----></ol>`);
    } else {
      $$renderer2.push(`<!--[-1--><ul${$.attributes({
        ...rest,
        "data-list": true,
        class: $.clsx(list({ gap, class: className }))
      })}>`);
      children?.($$renderer2);
      $$renderer2.push(`<!----></ul>`);
    }
    $$renderer2.push(`<!--]-->`);
  });
}
export {
  List as default
};
