BulletsSlide[$.FILENAME] = "kits/base/src/BulletsSlide.svelte";
import * as $ from "svelte/internal/server";
import Eyebrow from "./Eyebrow.svelte-component.js";
import Heading from "./Heading.svelte-component.js";
import SlideFrame from "./SlideFrame.svelte-component.js";
import { slideLayout } from "./slide-layout.variants.js";
function BulletsSlide($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        title,
        items,
        eyebrow,
        level = 2,
        label,
        number,
        total,
        surface = "background",
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const slots = slideLayout();
      SlideFrame($$renderer2, $.spread_props([
        rest,
        {
          label: label ?? title,
          number,
          total,
          surface,
          class: className,
          "data-bullets-slide": true,
          children: $.prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<div${$.attr_class($.clsx(slots.body()))}>`);
            $.push_element($$renderer3, "div", 49, 2);
            $$renderer3.push(`<div${$.attr_class($.clsx(slots.header()))}>`);
            $.push_element($$renderer3, "div", 50, 4);
            if (eyebrow) {
              $$renderer3.push("<!--[0-->");
              Eyebrow($$renderer3, {
                children: $.prevent_snippet_stringification(($$renderer4) => {
                  $$renderer4.push(`<!---->${$.escape(eyebrow)}`);
                }),
                $$slots: { default: true }
              });
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]--> `);
            Heading($$renderer3, {
              level,
              role: "title",
              children: $.prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->${$.escape(title)}`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----></div>`);
            $.pop_element();
            $$renderer3.push(` <ul data-slide-points=""${$.attr_class($.clsx(slots.list()))}>`);
            $.push_element($$renderer3, "ul", 54, 4);
            $$renderer3.push(`<!--[-->`);
            const each_array = $.ensure_array_like(items);
            for (let index = 0, $$length = each_array.length; index < $$length; index++) {
              let item = each_array[index];
              $$renderer3.push(`<li${$.attr_class($.clsx(slots.item()))}>`);
              $.push_element($$renderer3, "li", 56, 8);
              $$renderer3.push(`${$.escape(item)}</li>`);
              $.pop_element();
            }
            $$renderer3.push(`<!--]--></ul>`);
            $.pop_element();
            $$renderer3.push(`</div>`);
            $.pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    BulletsSlide
  );
}
BulletsSlide.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var BulletsSlide_default = BulletsSlide;
export {
  BulletsSlide_default as default
};
