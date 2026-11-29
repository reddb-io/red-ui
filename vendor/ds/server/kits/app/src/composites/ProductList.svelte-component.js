import * as $ from "svelte/internal/server";
import { Card, GridList, Heading, Link } from "@reddb-io/design-system/base";
import { productList } from "./product-list.variants.js";
function ProductList($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const instanceId = $.props_id($$renderer2);
    const {
      label,
      items,
      columns = 2,
      empty,
      headingLevel = 3,
      class: className,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    const slots = $.derived(() => productList({ columns }));
    GridList($$renderer2, $.spread_props([
      rest,
      {
        "data-product-list": true,
        "aria-label": label,
        columns,
        gap: "md",
        class: slots().root({ class: className }),
        children: ($$renderer3) => {
          const each_array = $.ensure_array_like(items);
          if (each_array.length !== 0) {
            $$renderer3.push("<!--[-->");
            for (let index = 0, $$length = each_array.length; index < $$length; index++) {
              let item = each_array[index];
              const titleId = `${instanceId}-product-${index}-name`;
              $$renderer3.push(`<li${$.attr_class($.clsx(slots().item()))}>`);
              {
                let header = function($$renderer4) {
                  $$renderer4.push(`<div${$.attr_class($.clsx(slots().identity()))}>`);
                  Heading($$renderer4, {
                    level: headingLevel,
                    role: "heading",
                    id: titleId,
                    "data-product-list-name": true,
                    class: slots().name(),
                    children: ($$renderer5) => {
                      if (item.href) {
                        $$renderer5.push("<!--[0-->");
                        Link($$renderer5, {
                          href: item.href,
                          children: ($$renderer6) => {
                            $$renderer6.push(`<!---->${$.escape(item.name)}`);
                          },
                          $$slots: { default: true }
                        });
                      } else {
                        $$renderer5.push(`<!--[-1-->${$.escape(item.name)}`);
                      }
                      $$renderer5.push(`<!--]-->`);
                    },
                    $$slots: { default: true }
                  });
                  $$renderer4.push(`<!----> `);
                  if (item.price) {
                    $$renderer4.push(`<!--[0--><p data-product-list-price=""${$.attr_class($.clsx(slots().price()))}>${$.escape(item.price)}</p>`);
                  } else {
                    $$renderer4.push("<!--[-1-->");
                  }
                  $$renderer4.push(`<!--]--></div>`);
                };
                Card($$renderer3, {
                  "data-product-list-item": true,
                  role: "article",
                  "aria-labelledby": titleId,
                  padding: "sm",
                  footer: item.actions,
                  class: slots().card(),
                  header,
                  children: ($$renderer4) => {
                    if (item.media) {
                      $$renderer4.push(`<!--[0--><div data-product-list-media=""${$.attr_class($.clsx(slots().media()))}>`);
                      item.media($$renderer4);
                      $$renderer4.push(`<!----></div>`);
                    } else {
                      $$renderer4.push("<!--[-1-->");
                    }
                    $$renderer4.push(`<!--]--> `);
                    if (item.description) {
                      $$renderer4.push(`<!--[0--><p data-product-list-description=""${$.attr_class($.clsx(slots().description()))}>${$.escape(item.description)}</p>`);
                    } else {
                      $$renderer4.push("<!--[-1-->");
                    }
                    $$renderer4.push(`<!--]-->`);
                  },
                  $$slots: { header: true, default: true }
                });
              }
              $$renderer3.push(`<!----></li>`);
            }
          } else {
            $$renderer3.push(`<!--[!--><li data-product-list-empty=""${$.attr_class($.clsx(slots().empty()))}>`);
            if (empty) {
              $$renderer3.push("<!--[0-->");
              empty($$renderer3);
              $$renderer3.push(`<!---->`);
            } else {
              $$renderer3.push(`<!--[-1-->No products available.`);
            }
            $$renderer3.push(`<!--]--></li>`);
          }
          $$renderer3.push(`<!--]-->`);
        },
        $$slots: { default: true }
      }
    ]));
  });
}
export {
  ProductList as default
};
