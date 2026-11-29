List[$.FILENAME] = "kits/base/src/List.svelte";
import * as $ from "svelte/internal/server";
import { list } from "./list.variants.js";
function List($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
        $.push_element($$renderer2, "ol", 21, 2);
        children?.($$renderer2);
        $$renderer2.push(`<!----></ol>`);
        $.pop_element();
      } else {
        $$renderer2.push(`<!--[-1--><ul${$.attributes({
          ...rest,
          "data-list": true,
          class: $.clsx(list({ gap, class: className }))
        })}>`);
        $.push_element($$renderer2, "ul", 25, 2);
        children?.($$renderer2);
        $$renderer2.push(`<!----></ul>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]-->`);
    },
    List
  );
}
List.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var List_default = List;
export {
  List_default as default
};
