PropertyPanel[$.FILENAME] = "kits/app/src/composites/PropertyPanel.svelte";
import * as $ from "svelte/internal/server";
import { DescriptionList } from "@reddb-io/design-system/base";
import { operational } from "../operational.variants.js";
function PropertyPanel($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let { title, items, description, actions, class: className } = $$props;
      const s = operational();
      $$renderer2.push(`<section data-property-panel=""${$.attr("aria-label", title)}${$.attr_class($.clsx([s.root({ class: className }), s.body()].join(" ")))}>`);
      $.push_element($$renderer2, "section", 23, 0);
      $$renderer2.push(`<div${$.attr_class($.clsx(s.header()))}>`);
      $.push_element($$renderer2, "div", 28, 2);
      $$renderer2.push(`<p${$.attr_class($.clsx(s.title()))}>`);
      $.push_element($$renderer2, "p", 29, 4);
      $$renderer2.push(`${$.escape(title)}</p>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (actions) {
        $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(s.actions()))}>`);
        $.push_element($$renderer2, "div", 30, 17);
        actions($$renderer2);
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (description) {
        $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(s.description()))}>`);
        $.push_element($$renderer2, "p", 32, 19);
        $$renderer2.push(`${$.escape(description)}</p>`);
        $.pop_element();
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
      $.pop_element();
    },
    PropertyPanel
  );
}
PropertyPanel.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var PropertyPanel_default = PropertyPanel;
export {
  PropertyPanel_default as default
};
