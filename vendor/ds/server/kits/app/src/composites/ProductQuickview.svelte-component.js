import * as $ from "svelte/internal/server";
import { Dialog } from "@reddb-io/design-system/base";
import { productQuickview } from "./product-quickview.variants.js";
function ProductQuickview($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    Dialog($$renderer2, {
      triggerLabel,
      title,
      description,
      trigger,
      actions,
      initialFocus: "body",
      class: slots().dialog({ class: dialogClass }),
      children: ($$renderer3) => {
        $$renderer3.push(`<div data-product-quickview-content=""${$.attr_class($.clsx(slots().content()))}>`);
        if (media) {
          $$renderer3.push(`<!--[0--><div data-product-quickview-media=""${$.attr_class($.clsx(slots().media()))}>`);
          media($$renderer3);
          $$renderer3.push(`<!----></div>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> <div data-product-quickview-body=""${$.attr_class($.clsx(slots().body()))}>`);
        children?.($$renderer3);
        $$renderer3.push(`<!----></div></div>`);
      },
      $$slots: { default: true }
    });
    $$renderer2.push(`<!----></div>`);
  });
}
export {
  ProductQuickview as default
};
