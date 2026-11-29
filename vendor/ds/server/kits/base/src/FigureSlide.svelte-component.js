import * as $ from "svelte/internal/server";
import Eyebrow from "./Eyebrow.svelte-component.js";
import Heading from "./Heading.svelte-component.js";
import SlideFrame from "./SlideFrame.svelte-component.js";
import Text from "./Text.svelte-component.js";
import { slideLayout } from "./slide-layout.variants.js";
function FigureSlide($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      title,
      eyebrow,
      figure,
      caption,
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
        "data-figure-slide": true,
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
          $$renderer3.push(`<!----></div> <figure data-slide-figure=""${$.attr_class($.clsx(slots.figure()))}><div data-slide-figure-body=""${$.attr_class($.clsx(slots.figureBody()))}>`);
          figure($$renderer3);
          $$renderer3.push(`<!----></div> `);
          if (caption) {
            $$renderer3.push(`<!--[0--><figcaption>`);
            Text($$renderer3, {
              role: "caption",
              children: ($$renderer4) => {
                $$renderer4.push(`<!---->${$.escape(caption)}`);
              },
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----></figcaption>`);
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></figure></div>`);
        },
        $$slots: { default: true }
      }
    ]));
  });
}
export {
  FigureSlide as default
};
