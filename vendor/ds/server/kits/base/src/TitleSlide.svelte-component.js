import * as $ from "svelte/internal/server";
import Eyebrow from "./Eyebrow.svelte-component.js";
import Heading from "./Heading.svelte-component.js";
import SlideFrame from "./SlideFrame.svelte-component.js";
import Text from "./Text.svelte-component.js";
import { slideLayout } from "./slide-layout.variants.js";
function TitleSlide($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      title,
      eyebrow,
      subtitle,
      presenter,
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
        "data-title-slide": true,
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
          if (subtitle) {
            $$renderer3.push(`<!--[0--><p data-slide-subtitle=""${$.attr_class($.clsx(slots.lede()))}>${$.escape(subtitle)}</p>`);
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></div> `);
          if (presenter) {
            $$renderer3.push("<!--[0-->");
            Text($$renderer3, {
              "data-slide-presenter": true,
              ink: "muted",
              class: slots.foot(),
              children: ($$renderer4) => {
                $$renderer4.push(`<!---->${$.escape(presenter)}`);
              },
              $$slots: { default: true }
            });
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></div>`);
        },
        $$slots: { default: true }
      }
    ]));
  });
}
export {
  TitleSlide as default
};
