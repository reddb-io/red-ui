TitleSlide[$.FILENAME] = "kits/base/src/TitleSlide.svelte";
import * as $ from "svelte/internal/server";
import Eyebrow from "./Eyebrow.svelte-component.js";
import Heading from "./Heading.svelte-component.js";
import SlideFrame from "./SlideFrame.svelte-component.js";
import Text from "./Text.svelte-component.js";
import { slideLayout } from "./slide-layout.variants.js";
function TitleSlide($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
          children: $.prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<div${$.attr_class($.clsx(slots.body()))}>`);
            $.push_element($$renderer3, "div", 53, 2);
            $$renderer3.push(`<div${$.attr_class($.clsx(slots.header({ class: slots.centred() })))}>`);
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
              role: "display",
              children: $.prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->${$.escape(title)}`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> `);
            if (subtitle) {
              $$renderer3.push(`<!--[0--><p data-slide-subtitle=""${$.attr_class($.clsx(slots.lede()))}>`);
              $.push_element($$renderer3, "p", 57, 20);
              $$renderer3.push(`${$.escape(subtitle)}</p>`);
              $.pop_element();
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]--></div>`);
            $.pop_element();
            $$renderer3.push(` `);
            if (presenter) {
              $$renderer3.push("<!--[0-->");
              Text($$renderer3, {
                "data-slide-presenter": true,
                ink: "muted",
                class: slots.foot(),
                children: $.prevent_snippet_stringification(($$renderer4) => {
                  $$renderer4.push(`<!---->${$.escape(presenter)}`);
                }),
                $$slots: { default: true }
              });
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]--></div>`);
            $.pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    TitleSlide
  );
}
TitleSlide.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var TitleSlide_default = TitleSlide;
export {
  TitleSlide_default as default
};
