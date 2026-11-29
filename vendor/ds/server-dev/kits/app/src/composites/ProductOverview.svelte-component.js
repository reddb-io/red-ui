ProductOverview[$.FILENAME] = "kits/app/src/composites/ProductOverview.svelte";
import * as $ from "svelte/internal/server";
import { Image, SectionHeading, Stack } from "@reddb-io/design-system/base";
import { productOverview } from "./product-overview.variants.js";
function ProductOverview($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const instanceId = $.props_id($$renderer2);
      const headingId = `${instanceId}-title`;
      const {
        title,
        description,
        price,
        level = 2,
        media,
        image,
        priority = false,
        children,
        actions,
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const slots = $.derived(productOverview);
      $$renderer2.push(`<section${$.attributes({
        ...rest,
        "data-product-overview": true,
        "aria-labelledby": headingId,
        class: $.clsx(slots().root({ class: className }))
      })}>`);
      $.push_element($$renderer2, "section", 47, 0);
      $$renderer2.push(`<div data-product-overview-media=""${$.attr_class($.clsx(slots().media()))}>`);
      $.push_element($$renderer2, "div", 53, 2);
      if (media) {
        $$renderer2.push("<!--[0-->");
        media($$renderer2);
        $$renderer2.push(`<!---->`);
      } else if (image) {
        $$renderer2.push("<!--[1-->");
        Image($$renderer2, $.spread_props([image, { priority, class: "w-full" }]));
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $$renderer2.push(` `);
      Stack($$renderer2, {
        gap: "layout-sm",
        class: slots().content(),
        children: $.prevent_snippet_stringification(($$renderer3) => {
          SectionHeading($$renderer3, {
            title,
            description,
            level,
            titleId: headingId,
            rule: false,
            class: slots().heading()
          });
          $$renderer3.push(`<!----> `);
          if (price) {
            $$renderer3.push(`<!--[0--><p data-product-overview-price=""${$.attr_class($.clsx(slots().price()))}>`);
            $.push_element($$renderer3, "p", 69, 15);
            $$renderer3.push(`${$.escape(price)}</p>`);
            $.pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--> `);
          if (children) {
            $$renderer3.push(`<!--[0--><div data-product-overview-body=""${$.attr_class($.clsx(slots().body()))}>`);
            $.push_element($$renderer3, "div", 71, 6);
            children($$renderer3);
            $$renderer3.push(`<!----></div>`);
            $.pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--> `);
          if (actions) {
            $$renderer3.push(`<!--[0--><div data-product-overview-actions=""${$.attr_class($.clsx(slots().actions()))}>`);
            $.push_element($$renderer3, "div", 74, 6);
            actions($$renderer3);
            $$renderer3.push(`<!----></div>`);
            $.pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]-->`);
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----></section>`);
      $.pop_element();
    },
    ProductOverview
  );
}
ProductOverview.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var ProductOverview_default = ProductOverview;
export {
  ProductOverview_default as default
};
