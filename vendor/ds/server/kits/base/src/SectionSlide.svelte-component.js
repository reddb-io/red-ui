import * as $ from "svelte/internal/server";
import Eyebrow from "./Eyebrow.svelte-component.js";
import Heading from "./Heading.svelte-component.js";
import SlideFrame from "./SlideFrame.svelte-component.js";
import { slideLayout } from "./slide-layout.variants.js";
function SectionSlide($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      title,
      eyebrow,
      summary,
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
        "data-section-slide": true,
        children: ($$renderer3) => {
          $$renderer3.push(`<div${$.attr_class($.clsx(slots.body()))}><div${$.attr_class($.clsx(slots.header({ class: slots.centred() })))}>`);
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
            role: "display",
            children: ($$renderer4) => {
              $$renderer4.push(`<!---->${$.escape(title)}`);
            },
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----> `);
          if (summary) {
            $$renderer3.push(`<!--[0--><p data-slide-summary=""${$.attr_class($.clsx(slots.lede()))}>${$.escape(summary)}</p>`);
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></div></div>`);
        },
        $$slots: { default: true }
      }
    ]));
  });
}
export {
  SectionSlide as default
};
