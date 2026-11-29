import * as $ from "svelte/internal/server";
import { Toolbar as Bits } from "bits-ui";
import { Button, Link, quietControl } from "@reddb-io/design-system/base";
import { toolbar } from "./toolbar.variants.js";
function Toolbar($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      label,
      items = [],
      orientation = "horizontal",
      size = "md",
      loop = true,
      class: className
    } = $$props;
    const slots = $.derived(() => toolbar({ orientation, size }));
    {
      let child = function($$renderer3, { props }) {
        $$renderer3.push(`<div${$.attributes({
          ...props,
          "data-command-toolbar": true,
          "aria-label": label,
          "aria-orientation": orientation,
          class: $.clsx(slots().root({ class: className }))
        })}><!--[-->`);
        const each_array = $.ensure_array_like(items);
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let item = each_array[$$index];
          const href = item.href;
          if (href !== void 0 && !item.disabled) {
            $$renderer3.push("<!--[0-->");
            {
              let child2 = function($$renderer4, { props: linkProps }) {
                Link($$renderer4, $.spread_props([
                  linkProps,
                  {
                    "data-toolbar-item": true,
                    href,
                    class: quietControl({ class: slots().item({ class: "rounded-md no-underline" }) }),
                    children: ($$renderer5) => {
                      $$renderer5.push(`<!---->${$.escape(item.label)}`);
                    },
                    $$slots: { default: true }
                  }
                ]));
              };
              if (Bits.Link) {
                $$renderer3.push("<!--[-->");
                Bits.Link($$renderer3, { child: child2, $$slots: { child: true } });
                $$renderer3.push("<!--]-->");
              } else {
                $$renderer3.push("<!--[!-->");
                $$renderer3.push("<!--]-->");
              }
            }
          } else {
            $$renderer3.push("<!--[-1-->");
            {
              let child2 = function($$renderer4, { props: buttonProps }) {
                Button($$renderer4, $.spread_props([
                  buttonProps,
                  {
                    "data-toolbar-item": true,
                    disabled: item.disabled,
                    variant: "ghost",
                    size,
                    class: slots().item(),
                    onclick: () => item.onselect?.(),
                    children: ($$renderer5) => {
                      $$renderer5.push(`<!---->${$.escape(item.label)}`);
                    },
                    $$slots: { default: true }
                  }
                ]));
              };
              if (Bits.Button) {
                $$renderer3.push("<!--[-->");
                Bits.Button($$renderer3, { disabled: item.disabled, child: child2, $$slots: { child: true } });
                $$renderer3.push("<!--]-->");
              } else {
                $$renderer3.push("<!--[!-->");
                $$renderer3.push("<!--]-->");
              }
            }
          }
          $$renderer3.push(`<!--]-->`);
        }
        $$renderer3.push(`<!--]--></div>`);
      };
      if (Bits.Root) {
        $$renderer2.push("<!--[-->");
        Bits.Root($$renderer2, { orientation, loop, child, $$slots: { child: true } });
        $$renderer2.push("<!--]-->");
      } else {
        $$renderer2.push("<!--[!-->");
        $$renderer2.push("<!--]-->");
      }
    }
  });
}
export {
  Toolbar as default
};
