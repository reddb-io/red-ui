import * as $ from "svelte/internal/server";
import { MediaObject, SectionHeading, Stack } from "@reddb-io/design-system/base";
import { productFeature } from "./product-feature.variants.js";
function ProductFeature($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const instanceId = $.props_id($$renderer2);
    const headingId = `${instanceId}-title`;
    const {
      title,
      description,
      level = 2,
      mediaSide = "start",
      media,
      children,
      actions,
      class: className,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    const slots = $.derived(() => productFeature({ mediaSide }));
    MediaObject($$renderer2, $.spread_props([
      rest,
      {
        "data-product-feature": true,
        role: "region",
        "aria-labelledby": headingId,
        media,
        gap: "lg",
        mediaClass: slots().media(),
        contentClass: slots().content(),
        class: slots().root({ class: className }),
        children: ($$renderer3) => {
          Stack($$renderer3, {
            gap: "layout-sm",
            children: ($$renderer4) => {
              SectionHeading($$renderer4, {
                title,
                description,
                level,
                titleId: headingId,
                rule: false,
                class: slots().heading()
              });
              $$renderer4.push(`<!----> `);
              if (children) {
                $$renderer4.push(`<!--[0--><div data-product-feature-body=""${$.attr_class($.clsx(slots().body()))}>`);
                children($$renderer4);
                $$renderer4.push(`<!----></div>`);
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]--> `);
              if (actions) {
                $$renderer4.push(`<!--[0--><div data-product-feature-actions=""${$.attr_class($.clsx(slots().actions()))}>`);
                actions($$renderer4);
                $$renderer4.push(`<!----></div>`);
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]-->`);
            },
            $$slots: { default: true }
          });
        },
        $$slots: { default: true }
      }
    ]));
  });
}
export {
  ProductFeature as default
};
