FigureSlide[$.FILENAME] = "kits/base/src/FigureSlide.svelte";
import * as $ from "svelte/internal/server";
import Eyebrow from "./Eyebrow.svelte-component.js";
import Heading from "./Heading.svelte-component.js";
import SlideFrame from "./SlideFrame.svelte-component.js";
import Text from "./Text.svelte-component.js";
import { slideLayout } from "./slide-layout.variants.js";
function FigureSlide($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
          children: $.prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<div${$.attr_class($.clsx(slots.body()))}>`);
            $.push_element($$renderer3, "div", 58, 2);
            $$renderer3.push(`<div${$.attr_class($.clsx(slots.header()))}>`);
            $.push_element($$renderer3, "div", 59, 4);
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
            $$renderer3.push(` <figure data-slide-figure=""${$.attr_class($.clsx(slots.figure()))}>`);
            $.push_element($$renderer3, "figure", 63, 4);
            $$renderer3.push(`<div data-slide-figure-body=""${$.attr_class($.clsx(slots.figureBody()))}>`);
            $.push_element($$renderer3, "div", 64, 6);
            figure($$renderer3);
            $$renderer3.push(`<!----></div>`);
            $.pop_element();
            $$renderer3.push(` `);
            if (caption) {
              $$renderer3.push(`<!--[0--><figcaption>`);
              $.push_element($$renderer3, "figcaption", 66, 8);
              Text($$renderer3, {
                role: "caption",
                children: $.prevent_snippet_stringification(($$renderer4) => {
                  $$renderer4.push(`<!---->${$.escape(caption)}`);
                }),
                $$slots: { default: true }
              });
              $$renderer3.push(`<!----></figcaption>`);
              $.pop_element();
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]--></figure>`);
            $.pop_element();
            $$renderer3.push(`</div>`);
            $.pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    FigureSlide
  );
}
FigureSlide.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var FigureSlide_default = FigureSlide;
export {
  FigureSlide_default as default
};
