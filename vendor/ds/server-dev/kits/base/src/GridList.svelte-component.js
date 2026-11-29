GridList[$.FILENAME] = "kits/base/src/GridList.svelte";
import * as $ from "svelte/internal/server";
import List from "./List.svelte-component.js";
import { gridList } from "./grid-list.variants.js";
import { list as listAppearance } from "./list.variants.js";
function GridList($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
            children: $.prevent_snippet_stringification(($$renderer3) => {
              children?.($$renderer3);
              $$renderer3.push(`<!---->`);
            }),
            $$slots: { default: true }
          }
        ]));
      } else {
        $$renderer2.push(`<!--[-1--><div${$.attributes({
          ...rest,
          "data-grid-list": true,
          class: $.clsx(listAppearance({ gap, class: gridList({ columns, class: className }) }))
        })}>`);
        $.push_element($$renderer2, "div", 44, 2);
        children?.($$renderer2);
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]-->`);
    },
    GridList
  );
}
GridList.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var GridList_default = GridList;
export {
  GridList_default as default
};
