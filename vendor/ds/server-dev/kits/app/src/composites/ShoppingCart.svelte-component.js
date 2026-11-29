ShoppingCart[$.FILENAME] = "kits/app/src/composites/ShoppingCart.svelte";
import * as $ from "svelte/internal/server";
import { Button, Field, Form, Input, List, SectionHeading } from "@reddb-io/design-system/base";
import { shoppingCart } from "./shopping-cart.variants.js";
function ShoppingCart($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const uid = $.props_id($$renderer2);
      const {
        title,
        level = 2,
        items,
        totalLabel,
        total,
        empty,
        actions,
        class: className,
        itemClass,
        quantityClass,
        onquantitychange,
        onremove,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const titleId = `${uid}-title`;
      const itemLevel = $.derived(() => Math.min(level + 1, 6));
      const styles = shoppingCart();
      Form($$renderer2, $.spread_props([
        rest,
        {
          "data-shopping-cart": true,
          "aria-labelledby": rest["aria-label"] ? void 0 : titleId,
          class: styles.root({ class: className }),
          children: $.prevent_snippet_stringification(($$renderer3) => {
            SectionHeading($$renderer3, {
              id: titleId,
              title,
              level,
              rule: false,
              class: styles.heading()
            });
            $$renderer3.push(`<!----> `);
            List($$renderer3, {
              gap: "lg",
              class: styles.list(),
              children: $.prevent_snippet_stringification(($$renderer4) => {
                const each_array = $.ensure_array_like(items);
                if (each_array.length !== 0) {
                  $$renderer4.push("<!--[-->");
                  for (let index = 0, $$length = each_array.length; index < $$length; index++) {
                    let item = each_array[index];
                    const $$tag = `h${itemLevel()}`;
                    $.validate_dynamic_element_tag(() => $$tag);
                    $.validate_void_dynamic_element(() => $$tag);
                    $$renderer4.push(`<li${$.attr("data-cart-item", item.id)}${$.attr_class($.clsx(styles.item({ class: itemClass })))}>`);
                    $.push_element($$renderer4, "li", 69, 6);
                    $$renderer4.push(`<div${$.attr_class($.clsx(styles.details({
                      class: item.media ? "grid-cols-[calc(var(--reddb-spatial-control-height-md)*2)_minmax(0,1fr)]" : "grid-cols-1"
                    })))}>`);
                    $.push_element($$renderer4, "div", 70, 8);
                    if (item.media) {
                      $$renderer4.push(`<!--[0--><div data-cart-item-media=""${$.attr_class($.clsx(styles.media()))}>`);
                      $.push_element($$renderer4, "div", 78, 12);
                      item.media($$renderer4);
                      $$renderer4.push(`<!----></div>`);
                      $.pop_element();
                    } else {
                      $$renderer4.push("<!--[-1-->");
                    }
                    $$renderer4.push(`<!--]--> <div${$.attr_class($.clsx(styles.identity()))}>`);
                    $.push_element($$renderer4, "div", 80, 10);
                    $.push_element($$renderer4, $$tag, 81, 12);
                    $.element(
                      $$renderer4,
                      $$tag,
                      () => {
                        $$renderer4.push(`${$.attr_class($.clsx(styles.name()))}`);
                      },
                      () => {
                        $$renderer4.push(`${$.escape(item.name)}`);
                      }
                    );
                    $.pop_element();
                    $$renderer4.push(` `);
                    if (item.details) {
                      $$renderer4.push("<!--[0-->");
                      item.details($$renderer4);
                      $$renderer4.push(`<!---->`);
                    } else {
                      $$renderer4.push("<!--[-1-->");
                      if (item.description) {
                        $$renderer4.push(`<!--[0--><p${$.attr_class($.clsx(styles.description()))}>`);
                        $.push_element($$renderer4, "p", 85, 36);
                        $$renderer4.push(`${$.escape(item.description)}</p>`);
                        $.pop_element();
                      } else {
                        $$renderer4.push("<!--[-1-->");
                      }
                      $$renderer4.push(`<!--]--> <p${$.attr_class($.clsx(styles.price()))}>`);
                      $.push_element($$renderer4, "p", 86, 14);
                      $$renderer4.push(`${$.escape(item.price)}</p>`);
                      $.pop_element();
                    }
                    $$renderer4.push(`<!--]--></div>`);
                    $.pop_element();
                    $$renderer4.push(`</div>`);
                    $.pop_element();
                    $$renderer4.push(` <div${$.attr_class($.clsx(styles.controls()))}>`);
                    $.push_element($$renderer4, "div", 90, 8);
                    {
                      let children = function($$renderer5, control) {
                        $.validate_snippet_args($$renderer5);
                        Input($$renderer5, $.spread_props([
                          control,
                          {
                            name: item.quantityName ?? `quantity[${item.id}]`,
                            type: "number",
                            min: "0",
                            inputmode: "numeric",
                            value: item.quantity,
                            disabled: item.disabled,
                            class: styles.quantity({ class: quantityClass }),
                            oninput: (event) => onquantitychange?.(item.id, event.currentTarget.valueAsNumber)
                          }
                        ]));
                      };
                      $.prevent_snippet_stringification(children);
                      Field($$renderer4, {
                        label: `Quantity for ${item.name}`,
                        id: `${uid}-${index}-quantity`,
                        children,
                        $$slots: { default: true }
                      });
                    }
                    $$renderer4.push(`<!----> `);
                    if (onremove) {
                      $$renderer4.push("<!--[0-->");
                      Button($$renderer4, {
                        type: "button",
                        variant: "secondary",
                        disabled: item.disabled,
                        onclick: () => onremove(item.id),
                        children: $.prevent_snippet_stringification(($$renderer5) => {
                          $$renderer5.push(`<!---->Remove ${$.escape(item.name)}`);
                        }),
                        $$slots: { default: true }
                      });
                    } else {
                      $$renderer4.push("<!--[-1-->");
                    }
                    $$renderer4.push(`<!--]--> `);
                    if (item.actions) {
                      $$renderer4.push(`<!--[0--><div data-cart-item-actions=""${$.attr_class($.clsx(styles.itemActions()))}>`);
                      $.push_element($$renderer4, "div", 115, 12);
                      item.actions($$renderer4);
                      $$renderer4.push(`<!----></div>`);
                      $.pop_element();
                    } else {
                      $$renderer4.push("<!--[-1-->");
                    }
                    $$renderer4.push(`<!--]--></div>`);
                    $.pop_element();
                    $$renderer4.push(`</li>`);
                    $.pop_element();
                  }
                } else {
                  $$renderer4.push(`<!--[!--><li data-cart-empty=""${$.attr_class($.clsx(styles.empty()))}>`);
                  $.push_element($$renderer4, "li", 120, 6);
                  if (empty) {
                    $$renderer4.push("<!--[0-->");
                    empty($$renderer4);
                    $$renderer4.push(`<!---->`);
                  } else {
                    $$renderer4.push(`<!--[-1-->Your cart is empty.`);
                  }
                  $$renderer4.push(`<!--]--></li>`);
                  $.pop_element();
                }
                $$renderer4.push(`<!--]-->`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> `);
            if (items.length > 0) {
              $$renderer3.push(`<!--[0--><div data-cart-total=""${$.attr_class($.clsx(styles.total()))}>`);
              $.push_element($$renderer3, "div", 127, 4);
              $$renderer3.push(`<span>`);
              $.push_element($$renderer3, "span", 128, 6);
              $$renderer3.push(`${$.escape(totalLabel)}</span>`);
              $.pop_element();
              $$renderer3.push(` <output aria-live="polite" aria-atomic="true">`);
              $.push_element($$renderer3, "output", 129, 6);
              $$renderer3.push(`${$.escape(total)}</output>`);
              $.pop_element();
              $$renderer3.push(`</div>`);
              $.pop_element();
              $$renderer3.push(` `);
              if (actions) {
                $$renderer3.push(`<!--[0--><div data-cart-actions=""${$.attr_class($.clsx(styles.actions()))}>`);
                $.push_element($$renderer3, "div", 133, 6);
                actions($$renderer3);
                $$renderer3.push(`<!----></div>`);
                $.pop_element();
              } else {
                $$renderer3.push("<!--[-1-->");
              }
              $$renderer3.push(`<!--]-->`);
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]-->`);
          }),
          $$slots: { default: true }
        }
      ]));
    },
    ShoppingCart
  );
}
ShoppingCart.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var ShoppingCart_default = ShoppingCart;
export {
  ShoppingCart_default as default
};
