DescriptionList[$.FILENAME] = "kits/base/src/DescriptionList.svelte";
import * as $ from "svelte/internal/server";
import { descriptionList } from "./description-list.variants.js";
function DescriptionList($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        items = [],
        gap = "md",
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const slots = $.derived(() => descriptionList({ gap }));
      $$renderer2.push(`<dl${$.attributes({
        ...rest,
        "data-description-list": true,
        class: $.clsx(slots().root({ class: className }))
      })}>`);
      $.push_element($$renderer2, "dl", 25, 0);
      $$renderer2.push(`<!--[-->`);
      const each_array = $.ensure_array_like(items);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let item = each_array[$$index];
        $$renderer2.push(`<div data-description-item=""${$.attr_class($.clsx(slots().item()))}>`);
        $.push_element($$renderer2, "div", 31, 4);
        $$renderer2.push(`<dt${$.attr_class($.clsx(slots().term()))}>`);
        $.push_element($$renderer2, "dt", 32, 6);
        if (typeof item.term === "string") {
          $$renderer2.push(`<!--[0-->${$.escape(item.term)}`);
        } else {
          $$renderer2.push("<!--[-1-->");
          item.term($$renderer2);
          $$renderer2.push(`<!---->`);
        }
        $$renderer2.push(`<!--]--></dt>`);
        $.pop_element();
        $$renderer2.push(` <dd${$.attr_class($.clsx(slots().detail()))}>`);
        $.push_element($$renderer2, "dd", 35, 6);
        if (typeof item.detail === "string") {
          $$renderer2.push(`<!--[0-->${$.escape(item.detail)}`);
        } else {
          $$renderer2.push("<!--[-1-->");
          item.detail($$renderer2);
          $$renderer2.push(`<!---->`);
        }
        $$renderer2.push(`<!--]--></dd>`);
        $.pop_element();
        $$renderer2.push(`</div>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></dl>`);
      $.pop_element();
    },
    DescriptionList
  );
}
DescriptionList.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var DescriptionList_default = DescriptionList;
export {
  DescriptionList_default as default
};
