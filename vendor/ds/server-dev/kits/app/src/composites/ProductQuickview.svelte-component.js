ProductQuickview[$.FILENAME] = "kits/app/src/composites/ProductQuickview.svelte";
import * as $ from "svelte/internal/server";
import { Dialog } from "@reddb-io/design-system/base";
import { productQuickview } from "./product-quickview.variants.js";
function ProductQuickview($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        triggerLabel,
        title,
        description,
        trigger,
        media,
        children,
        actions,
        class: className,
        dialogClass,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const slots = $.derived(productQuickview);
      $$renderer2.push(`<div${$.attributes({
        ...rest,
        "data-product-quickview": true,
        class: $.clsx(slots().root({ class: className }))
      })}>`);
      $.push_element($$renderer2, "div", 41, 0);
      Dialog($$renderer2, {
        triggerLabel,
        title,
        description,
        trigger,
        actions,
        initialFocus: "body",
        class: slots().dialog({ class: dialogClass }),
        children: $.prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<div data-product-quickview-content=""${$.attr_class($.clsx(slots().content()))}>`);
          $.push_element($$renderer3, "div", 55, 4);
          if (media) {
            $$renderer3.push(`<!--[0--><div data-product-quickview-media=""${$.attr_class($.clsx(slots().media()))}>`);
            $.push_element($$renderer3, "div", 57, 8);
            media($$renderer3);
            $$renderer3.push(`<!----></div>`);
            $.pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--> <div data-product-quickview-body=""${$.attr_class($.clsx(slots().body()))}>`);
          $.push_element($$renderer3, "div", 59, 6);
          children?.($$renderer3);
          $$renderer3.push(`<!----></div>`);
          $.pop_element();
          $$renderer3.push(`</div>`);
          $.pop_element();
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----></div>`);
      $.pop_element();
    },
    ProductQuickview
  );
}
ProductQuickview.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var ProductQuickview_default = ProductQuickview;
export {
  ProductQuickview_default as default
};
