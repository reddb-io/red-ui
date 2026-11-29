import * as $ from "svelte/internal/server";
import List from "./List.svelte-component.js";
import { gridList } from "./grid-list.variants.js";
import { list as listAppearance } from "./list.variants.js";
function GridList($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      columns = 1,
      gap = "md",
      list = true,
      class: className,
      children,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    if (list) {
      $$renderer2.push("<!--[0-->");
      List($$renderer2, $.spread_props([
        rest,
        {
          "data-grid-list": true,
          gap,
          class: gridList({ columns, class: className }),
          children: ($$renderer3) => {
            children?.($$renderer3);
            $$renderer3.push(`<!---->`);
          },
          $$slots: { default: true }
        }
      ]));
    } else {
      $$renderer2.push(`<!--[-1--><div${$.attributes({
        ...rest,
        "data-grid-list": true,
        class: $.clsx(listAppearance({ gap, class: gridList({ columns, class: className }) }))
      })}>`);
      children?.($$renderer2);
      $$renderer2.push(`<!----></div>`);
    }
    $$renderer2.push(`<!--]-->`);
  });
}
export {
  GridList as default
};
