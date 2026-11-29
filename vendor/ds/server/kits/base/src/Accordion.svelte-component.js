import * as $ from "svelte/internal/server";
import { untrack } from "svelte";
import { Accordion as Bits } from "bits-ui";
import Button from "./Button.svelte-component.js";
import { sanitizeCollapsibleStyle } from "./collapsible.style.js";
import { accordion } from "./accordion.variants.js";
function Accordion($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const uid = $.props_id($$renderer2);
    let {
      label,
      items,
      value = void 0,
      expanded = void 0,
      multiple = false,
      disabled = false,
      onvaluechange,
      onchange,
      children,
      class: className,
      triggerClass,
      contentClass
    } = $$props;
    const styles = accordion();
    const aliased = untrack(() => value === void 0 && expanded !== void 0);
    const current = $.derived(() => (aliased ? expanded : value) ?? []);
    function update(next) {
      const normalized = multiple ? next : next.slice(-1);
      if (aliased) expanded = normalized;
      else value = normalized;
      onvaluechange?.(normalized);
      onchange?.(normalized);
    }
    if (Bits.Root) {
      $$renderer2.push("<!--[-->");
      Bits.Root($$renderer2, {
        type: "multiple",
        value: current(),
        onValueChange: update,
        disabled,
        loop: true,
        "data-accordion": true,
        "aria-label": label,
        class: styles.root({ class: className }),
        children: ($$renderer3) => {
          $$renderer3.push(`<!--[-->`);
          const each_array = $.ensure_array_like(items);
          for (let index = 0, $$length = each_array.length; index < $$length; index++) {
            let item = each_array[index];
            const triggerId = `${uid}-${index}-trigger`;
            const contentId = `${uid}-${index}-content`;
            if (Bits.Item) {
              $$renderer3.push("<!--[-->");
              Bits.Item($$renderer3, {
                value: item.value,
                disabled: item.disabled,
                class: styles.item(),
                children: ($$renderer4) => {
                  if (Bits.Header) {
                    $$renderer4.push("<!--[-->");
                    Bits.Header($$renderer4, {
                      class: styles.header(),
                      children: ($$renderer5) => {
                        {
                          let child = function($$renderer6, { props }) {
                            Button($$renderer6, $.spread_props([
                              props,
                              {
                                id: triggerId,
                                "aria-controls": contentId,
                                variant: "ghost",
                                size: "sm",
                                class: styles.trigger({ class: triggerClass }),
                                children: ($$renderer7) => {
                                  $$renderer7.push(`<span${$.attr_class($.clsx(styles.label()))} data-accordion-label="">${$.escape(item.label)}</span> <span aria-hidden="true"${$.attr_class($.clsx(styles.indicator()))}>\u2304</span>`);
                                },
                                $$slots: { default: true }
                              }
                            ]));
                          };
                          if (Bits.Trigger) {
                            $$renderer5.push("<!--[-->");
                            Bits.Trigger($$renderer5, { child, $$slots: { child: true } });
                            $$renderer5.push("<!--]-->");
                          } else {
                            $$renderer5.push("<!--[!-->");
                            $$renderer5.push("<!--]-->");
                          }
                        }
                      },
                      $$slots: { default: true }
                    });
                    $$renderer4.push("<!--]-->");
                  } else {
                    $$renderer4.push("<!--[!-->");
                    $$renderer4.push("<!--]-->");
                  }
                  $$renderer4.push(` `);
                  {
                    let child = function($$renderer5, { props }) {
                      $$renderer5.push(`<div${$.attributes({
                        ...props,
                        style: sanitizeCollapsibleStyle(props.style),
                        id: contentId,
                        role: "region",
                        "aria-labelledby": triggerId,
                        class: $.clsx(styles.content({ class: contentClass }))
                      })}>`);
                      children?.($$renderer5, { value: item.value });
                      $$renderer5.push(`<!----></div>`);
                    };
                    if (Bits.Content) {
                      $$renderer4.push("<!--[-->");
                      Bits.Content($$renderer4, { child, $$slots: { child: true } });
                      $$renderer4.push("<!--]-->");
                    } else {
                      $$renderer4.push("<!--[!-->");
                      $$renderer4.push("<!--]-->");
                    }
                  }
                },
                $$slots: { default: true }
              });
              $$renderer3.push("<!--]-->");
            } else {
              $$renderer3.push("<!--[!-->");
              $$renderer3.push("<!--]-->");
            }
          }
          $$renderer3.push(`<!--]-->`);
        },
        $$slots: { default: true }
      });
      $$renderer2.push("<!--]-->");
    } else {
      $$renderer2.push("<!--[!-->");
      $$renderer2.push("<!--]-->");
    }
    $.bind_props($$props, { value, expanded });
  });
}
export {
  Accordion as default
};
