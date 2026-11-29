QuoteSlide[$.FILENAME] = "kits/base/src/QuoteSlide.svelte";
import * as $ from "svelte/internal/server";
import SlideFrame from "./SlideFrame.svelte-component.js";
import Text from "./Text.svelte-component.js";
import { slideLayout } from "./slide-layout.variants.js";
function QuoteSlide($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
          children: $.prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<div${$.attr_class($.clsx(slots.body()))}>`);
            $.push_element($$renderer3, "div", 52, 2);
            $$renderer3.push(`<figure data-slide-quote=""${$.attr_class($.clsx(slots.quote()))}>`);
            $.push_element($$renderer3, "figure", 53, 4);
            $$renderer3.push(`<blockquote>`);
            $.push_element($$renderer3, "blockquote", 54, 6);
            $$renderer3.push(`<p${$.attr_class($.clsx(slots.quoteText()))}>`);
            $.push_element($$renderer3, "p", 54, 18);
            $$renderer3.push(`\u201C${$.escape(quote)}\u201D</p>`);
            $.pop_element();
            $$renderer3.push(`</blockquote>`);
            $.pop_element();
            $$renderer3.push(` <figcaption>`);
            $.push_element($$renderer3, "figcaption", 55, 6);
            Text($$renderer3, {
              as: "span",
              children: $.prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->${$.escape(attribution)}`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->`);
            if (source) {
              $$renderer3.push("<!--[0-->");
              Text($$renderer3, {
                as: "span",
                ink: "muted",
                children: $.prevent_snippet_stringification(($$renderer4) => {
                  $$renderer4.push(`<!---->, ${$.escape(source)}`);
                }),
                $$slots: { default: true }
              });
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]--></figcaption>`);
            $.pop_element();
            $$renderer3.push(`</figure>`);
            $.pop_element();
            $$renderer3.push(`</div>`);
            $.pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    QuoteSlide
  );
}
QuoteSlide.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var QuoteSlide_default = QuoteSlide;
export {
  QuoteSlide_default as default
};
