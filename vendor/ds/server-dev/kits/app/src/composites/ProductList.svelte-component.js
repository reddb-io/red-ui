ProductList[$.FILENAME] = "kits/app/src/composites/ProductList.svelte";
import * as $ from "svelte/internal/server";
import { Card, GridList, Heading, Link } from "@reddb-io/design-system/base";
import { productList } from "./product-list.variants.js";
function ProductList($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
          children: $.prevent_snippet_stringification(($$renderer3) => {
            const each_array = $.ensure_array_like(items);
            if (each_array.length !== 0) {
              $$renderer3.push("<!--[-->");
              for (let index = 0, $$length = each_array.length; index < $$length; index++) {
                let item = each_array[index];
                const titleId = `${instanceId}-product-${index}-name`;
                $$renderer3.push(`<li${$.attr_class($.clsx(slots().item()))}>`);
                $.push_element($$renderer3, "li", 42, 4);
                {
                  let header = function($$renderer4) {
                    $.validate_snippet_args($$renderer4);
                    $$renderer4.push(`<div${$.attr_class($.clsx(slots().identity()))}>`);
                    $.push_element($$renderer4, "div", 52, 10);
                    Heading($$renderer4, {
                      level: headingLevel,
                      role: "heading",
                      id: titleId,
                      "data-product-list-name": true,
                      class: slots().name(),
                      children: $.prevent_snippet_stringification(($$renderer5) => {
                        if (item.href) {
                          $$renderer5.push("<!--[0-->");
                          Link($$renderer5, {
                            href: item.href,
                            children: $.prevent_snippet_stringification(($$renderer6) => {
                              $$renderer6.push(`<!---->${$.escape(item.name)}`);
                            }),
                            $$slots: { default: true }
                          });
                        } else {
                          $$renderer5.push(`<!--[-1-->${$.escape(item.name)}`);
                        }
                        $$renderer5.push(`<!--]-->`);
                      }),
                      $$slots: { default: true }
                    });
                    $$renderer4.push(`<!----> `);
                    if (item.price) {
                      $$renderer4.push(`<!--[0--><p data-product-list-price=""${$.attr_class($.clsx(slots().price()))}>`);
                      $.push_element($$renderer4, "p", 56, 28);
                      $$renderer4.push(`${$.escape(item.price)}</p>`);
                      $.pop_element();
                    } else {
                      $$renderer4.push("<!--[-1-->");
                    }
                    $$renderer4.push(`<!--]--></div>`);
                    $.pop_element();
                  };
                  $.prevent_snippet_stringification(header);
                  Card($$renderer3, {
                    "data-product-list-item": true,
                    role: "article",
                    "aria-labelledby": titleId,
                    padding: "sm",
                    footer: item.actions,
                    class: slots().card(),
                    header,
                    children: $.prevent_snippet_stringification(($$renderer4) => {
                      if (item.media) {
                        $$renderer4.push(`<!--[0--><div data-product-list-media=""${$.attr_class($.clsx(slots().media()))}>`);
                        $.push_element($$renderer4, "div", 61, 10);
                        item.media($$renderer4);
                        $$renderer4.push(`<!----></div>`);
                        $.pop_element();
                      } else {
                        $$renderer4.push("<!--[-1-->");
                      }
                      $$renderer4.push(`<!--]--> `);
                      if (item.description) {
                        $$renderer4.push(`<!--[0--><p data-product-list-description=""${$.attr_class($.clsx(slots().description()))}>`);
                        $.push_element($$renderer4, "p", 64, 10);
                        $$renderer4.push(`${$.escape(item.description)}</p>`);
                        $.pop_element();
                      } else {
                        $$renderer4.push("<!--[-1-->");
                      }
                      $$renderer4.push(`<!--]-->`);
                    }),
                    $$slots: { header: true, default: true }
                  });
                }
                $$renderer3.push(`<!----></li>`);
                $.pop_element();
              }
            } else {
              $$renderer3.push(`<!--[!--><li data-product-list-empty=""${$.attr_class($.clsx(slots().empty()))}>`);
              $.push_element($$renderer3, "li", 70, 4);
              if (empty) {
                $$renderer3.push("<!--[0-->");
                empty($$renderer3);
                $$renderer3.push(`<!---->`);
              } else {
                $$renderer3.push(`<!--[-1-->No products available.`);
              }
              $$renderer3.push(`<!--]--></li>`);
              $.pop_element();
            }
            $$renderer3.push(`<!--]-->`);
          }),
          $$slots: { default: true }
        }
      ]));
    },
    ProductList
  );
}
ProductList.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var ProductList_default = ProductList;
export {
  ProductList_default as default
};
