TwoColumnSlide[$.FILENAME] = "kits/base/src/TwoColumnSlide.svelte";
import * as $ from "svelte/internal/server";
import Eyebrow from "./Eyebrow.svelte-component.js";
import Heading from "./Heading.svelte-component.js";
import SlideFrame from "./SlideFrame.svelte-component.js";
import { slideLayout } from "./slide-layout.variants.js";
function TwoColumnSlide($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
          children: $.prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<div${$.attr_class($.clsx(slots.body()))}>`);
            $.push_element($$renderer3, "div", 53, 2);
            $$renderer3.push(`<div${$.attr_class($.clsx(slots.header()))}>`);
            $.push_element($$renderer3, "div", 54, 4);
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
            $$renderer3.push(` <div data-slide-columns=""${$.attr_class($.clsx(slots.columns()))}>`);
            $.push_element($$renderer3, "div", 58, 4);
            $$renderer3.push(`<div data-slide-column="start"${$.attr_class($.clsx(slots.column()))}>`);
            $.push_element($$renderer3, "div", 59, 6);
            start($$renderer3);
            $$renderer3.push(`<!----></div>`);
            $.pop_element();
            $$renderer3.push(` <div data-slide-column="end"${$.attr_class($.clsx(slots.column()))}>`);
            $.push_element($$renderer3, "div", 60, 6);
            end($$renderer3);
            $$renderer3.push(`<!----></div>`);
            $.pop_element();
            $$renderer3.push(`</div>`);
            $.pop_element();
            $$renderer3.push(`</div>`);
            $.pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    TwoColumnSlide
  );
}
TwoColumnSlide.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var TwoColumnSlide_default = TwoColumnSlide;
export {
  TwoColumnSlide_default as default
};
