import * as $ from "svelte/internal/server";
import Eyebrow from "./Eyebrow.svelte-component.js";
import Heading from "./Heading.svelte-component.js";
import SlideFrame from "./SlideFrame.svelte-component.js";
import { slideLayout } from "./slide-layout.variants.js";
function BulletsSlide($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
        children: ($$renderer3) => {
          $$renderer3.push(`<div${$.attr_class($.clsx(slots.body()))}><div${$.attr_class($.clsx(slots.header()))}>`);
          if (eyebrow) {
            $$renderer3.push("<!--[0-->");
            Eyebrow($$renderer3, {
              children: ($$renderer4) => {
                $$renderer4.push(`<!---->${$.escape(eyebrow)}`);
              },
              $$slots: { default: true }
            });
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--> `);
          Heading($$renderer3, {
            level,
            role: "title",
            children: ($$renderer4) => {
              $$renderer4.push(`<!---->${$.escape(title)}`);
            },
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----></div> <ul data-slide-points=""${$.attr_class($.clsx(slots.list()))}><!--[-->`);
          const each_array = $.ensure_array_like(items);
          for (let index = 0, $$length = each_array.length; index < $$length; index++) {
            let item = each_array[index];
            $$renderer3.push(`<li${$.attr_class($.clsx(slots.item()))}>${$.escape(item)}</li>`);
          }
          $$renderer3.push(`<!--]--></ul></div>`);
        },
        $$slots: { default: true }
      }
    ]));
  });
}
export {
  BulletsSlide as default
};
