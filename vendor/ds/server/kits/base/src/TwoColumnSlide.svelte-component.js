import * as $ from "svelte/internal/server";
import Eyebrow from "./Eyebrow.svelte-component.js";
import Heading from "./Heading.svelte-component.js";
import SlideFrame from "./SlideFrame.svelte-component.js";
import { slideLayout } from "./slide-layout.variants.js";
function TwoColumnSlide($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      title,
      eyebrow,
      start,
      end,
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
        "data-two-column-slide": true,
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
          $$renderer3.push(`<!----></div> <div data-slide-columns=""${$.attr_class($.clsx(slots.columns()))}><div data-slide-column="start"${$.attr_class($.clsx(slots.column()))}>`);
          start($$renderer3);
          $$renderer3.push(`<!----></div> <div data-slide-column="end"${$.attr_class($.clsx(slots.column()))}>`);
          end($$renderer3);
          $$renderer3.push(`<!----></div></div></div>`);
        },
        $$slots: { default: true }
      }
    ]));
  });
}
export {
  TwoColumnSlide as default
};
