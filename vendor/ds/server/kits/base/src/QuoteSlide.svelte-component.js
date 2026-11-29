import * as $ from "svelte/internal/server";
import SlideFrame from "./SlideFrame.svelte-component.js";
import Text from "./Text.svelte-component.js";
import { slideLayout } from "./slide-layout.variants.js";
function QuoteSlide($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      quote,
      attribution,
      source,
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
        label: label ?? `Quote from ${attribution}`,
        number,
        total,
        surface,
        class: className,
        "data-quote-slide": true,
        children: ($$renderer3) => {
          $$renderer3.push(`<div${$.attr_class($.clsx(slots.body()))}><figure data-slide-quote=""${$.attr_class($.clsx(slots.quote()))}><blockquote><p${$.attr_class($.clsx(slots.quoteText()))}>\u201C${$.escape(quote)}\u201D</p></blockquote> <figcaption>`);
          Text($$renderer3, {
            as: "span",
            children: ($$renderer4) => {
              $$renderer4.push(`<!---->${$.escape(attribution)}`);
            },
            $$slots: { default: true }
          });
          $$renderer3.push(`<!---->`);
          if (source) {
            $$renderer3.push("<!--[0-->");
            Text($$renderer3, {
              as: "span",
              ink: "muted",
              children: ($$renderer4) => {
                $$renderer4.push(`<!---->, ${$.escape(source)}`);
              },
              $$slots: { default: true }
            });
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></figcaption></figure></div>`);
        },
        $$slots: { default: true }
      }
    ]));
  });
}
export {
  QuoteSlide as default
};
