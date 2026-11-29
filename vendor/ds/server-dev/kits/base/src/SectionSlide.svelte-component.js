SectionSlide[$.FILENAME] = "kits/base/src/SectionSlide.svelte";
import * as $ from "svelte/internal/server";
import Eyebrow from "./Eyebrow.svelte-component.js";
import Heading from "./Heading.svelte-component.js";
import SlideFrame from "./SlideFrame.svelte-component.js";
import { slideLayout } from "./slide-layout.variants.js";
function SectionSlide($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
          children: $.prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<div${$.attr_class($.clsx(slots.body()))}>`);
            $.push_element($$renderer3, "div", 49, 2);
            $$renderer3.push(`<div${$.attr_class($.clsx(slots.header({ class: slots.centred() })))}>`);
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
              role: "display",
              children: $.prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->${$.escape(title)}`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> `);
            if (summary) {
              $$renderer3.push(`<!--[0--><p data-slide-summary=""${$.attr_class($.clsx(slots.lede()))}>`);
              $.push_element($$renderer3, "p", 53, 19);
              $$renderer3.push(`${$.escape(summary)}</p>`);
              $.pop_element();
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]--></div>`);
            $.pop_element();
            $$renderer3.push(`</div>`);
            $.pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    SectionSlide
  );
}
SectionSlide.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var SectionSlide_default = SectionSlide;
export {
  SectionSlide_default as default
};
