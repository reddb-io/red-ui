import * as $ from "svelte/internal/server";
import { Collapsible as Bits } from "bits-ui";
import Button from "./Button.svelte-component.js";
import { sanitizeCollapsibleStyle } from "./collapsible.style.js";
import { disclosure } from "./disclosure.variants.js";
function Disclosure($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const uid = $.props_id($$renderer2);
    let {
      label,
      open = false,
      disabled = false,
      onopenchange,
      onchange,
      children,
      class: className,
      triggerClass,
      contentClass
    } = $$props;
    const triggerId = `${uid}-trigger`;
    const styles = disclosure();
    function update(next) {
      open = next;
      onopenchange?.(next);
      onchange?.(next);
    }
    if (Bits.Root) {
      $$renderer2.push("<!--[-->");
      Bits.Root($$renderer2, {
        open,
        onOpenChange: update,
        disabled,
        "data-disclosure": true,
        class: styles.root({ class: className }),
        children: ($$renderer3) => {
          {
            let child = function($$renderer4, { props }) {
              Button($$renderer4, $.spread_props([
                props,
                {
                  id: triggerId,
                  variant: "secondary",
                  size: "sm",
                  class: styles.trigger({ class: triggerClass }),
                  children: ($$renderer5) => {
                    $$renderer5.push(`<!---->${$.escape(label)} <span aria-hidden="true"${$.attr_class($.clsx(styles.indicator()))}>\u2304</span>`);
                  },
                  $$slots: { default: true }
                }
              ]));
            };
            if (Bits.Trigger) {
              $$renderer3.push("<!--[-->");
              Bits.Trigger($$renderer3, { child, $$slots: { child: true } });
              $$renderer3.push("<!--]-->");
            } else {
              $$renderer3.push("<!--[!-->");
              $$renderer3.push("<!--]-->");
            }
          }
          $$renderer3.push(` `);
          {
            let child = function($$renderer4, { props, open: contentOpen }) {
              if (contentOpen) {
                $$renderer4.push(`<!--[0--><div${$.attributes({
                  ...props,
                  style: sanitizeCollapsibleStyle(props.style),
                  role: "region",
                  "aria-labelledby": triggerId,
                  class: $.clsx(styles.content({ class: contentClass }))
                })}>`);
                children?.($$renderer4);
                $$renderer4.push(`<!----></div>`);
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]-->`);
            };
            if (Bits.Content) {
              $$renderer3.push("<!--[-->");
              Bits.Content($$renderer3, { forceMount: true, child, $$slots: { child: true } });
              $$renderer3.push("<!--]-->");
            } else {
              $$renderer3.push("<!--[!-->");
              $$renderer3.push("<!--]-->");
            }
          }
        },
        $$slots: { default: true }
      });
      $$renderer2.push("<!--]-->");
    } else {
      $$renderer2.push("<!--[!-->");
      $$renderer2.push("<!--]-->");
    }
    $.bind_props($$props, { open });
  });
}
export {
  Disclosure as default
};
