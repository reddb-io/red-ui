import * as $ from "svelte/internal/server";
import { AspectRatio, Card, Heading, Link } from "@reddb-io/design-system/base";
import { categoryPreview } from "./category-preview.variants.js";
function CategoryPreview($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const instanceId = $.props_id($$renderer2);
    const linkId = `${instanceId}-link`;
    const {
      name,
      href,
      description,
      media,
      ratio = 4 / 3,
      headingLevel = 3,
      class: className,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    const slots = categoryPreview();
    Card($$renderer2, $.spread_props([
      rest,
      {
        "data-category-preview": true,
        role: "article",
        "aria-labelledby": linkId,
        variant: "plain",
        padding: "none",
        class: slots.root({ class: className }),
        children: ($$renderer3) => {
          AspectRatio($$renderer3, {
            ratio,
            class: slots.media(),
            children: ($$renderer4) => {
              media($$renderer4);
              $$renderer4.push(`<!---->`);
            },
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----> <div data-category-preview-content=""${$.attr_class($.clsx(slots.content()))}>`);
          Heading($$renderer3, {
            level: headingLevel,
            role: "heading",
            class: slots.name(),
            children: ($$renderer4) => {
              Link($$renderer4, {
                id: linkId,
                href,
                children: ($$renderer5) => {
                  $$renderer5.push(`<!---->${$.escape(name)}`);
                },
                $$slots: { default: true }
              });
            },
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----> `);
          if (description) {
            $$renderer3.push(`<!--[0--><p${$.attr_class($.clsx(slots.description()))}>${$.escape(description)}</p>`);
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
  CategoryPreview as default
};
