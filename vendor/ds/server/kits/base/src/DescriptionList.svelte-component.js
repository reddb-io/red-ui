import * as $ from "svelte/internal/server";
import { descriptionList } from "./description-list.variants.js";
function DescriptionList($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    })}><!--[-->`);
    const each_array = $.ensure_array_like(items);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let item = each_array[$$index];
      $$renderer2.push(`<div data-description-item=""${$.attr_class($.clsx(slots().item()))}><dt${$.attr_class($.clsx(slots().term()))}>`);
      if (typeof item.term === "string") {
        $$renderer2.push(`<!--[0-->${$.escape(item.term)}`);
      } else {
        $$renderer2.push("<!--[-1-->");
        item.term($$renderer2);
        $$renderer2.push(`<!---->`);
      }
      $$renderer2.push(`<!--]--></dt> <dd${$.attr_class($.clsx(slots().detail()))}>`);
      if (typeof item.detail === "string") {
        $$renderer2.push(`<!--[0-->${$.escape(item.detail)}`);
      } else {
        $$renderer2.push("<!--[-1-->");
        item.detail($$renderer2);
        $$renderer2.push(`<!---->`);
      }
      $$renderer2.push(`<!--]--></dd></div>`);
    }
    $$renderer2.push(`<!--]--></dl>`);
  });
}
export {
  DescriptionList as default
};
