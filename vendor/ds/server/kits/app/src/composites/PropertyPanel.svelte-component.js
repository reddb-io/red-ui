import * as $ from "svelte/internal/server";
import { DescriptionList } from "@reddb-io/design-system/base";
import { operational } from "../operational.variants.js";
function PropertyPanel($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { title, items, description, actions, class: className } = $$props;
    const s = operational();
    $$renderer2.push(`<section data-property-panel=""${$.attr("aria-label", title)}${$.attr_class($.clsx([s.root({ class: className }), s.body()].join(" ")))}><div${$.attr_class($.clsx(s.header()))}><p${$.attr_class($.clsx(s.title()))}>${$.escape(title)}</p> `);
    if (actions) {
      $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(s.actions()))}>`);
      actions($$renderer2);
      $$renderer2.push(`<!----></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> `);
    if (description) {
      $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(s.description()))}>${$.escape(description)}</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]-->`);
    DescriptionList($$renderer2, {
      gap: "sm",
      class: s.properties(),
      items: items.map((item) => ({ term: item.label, detail: String(item.value) }))
    });
    $$renderer2.push(`<!----></section>`);
  });
}
export {
  PropertyPanel as default
};
