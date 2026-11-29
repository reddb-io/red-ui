import * as $ from "svelte/internal/server";
import { portalAppearance } from "./portal-appearance.runes.js";
import { Popover as Bits } from "bits-ui";
import Button from "./Button.svelte-component.js";
import { popover as popoverAppearance } from "./popover.variants.js";
function Popover($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const uid = $.props_id($$renderer2);
    let {
      triggerLabel,
      contentLabel,
      open = false,
      disabled = false,
      variant = "secondary",
      size = "md",
      side = "bottom",
      align = "start",
      sideOffset = 8,
      collisionPadding = 8,
      trigger,
      children,
      class: className,
      triggerClass,
      onopenchange
    } = $$props;
    const contentId = `${uid}-content`;
    let surface;
    const focusableSelector = [
      "button:not([disabled])",
      "a[href]",
      "input:not([disabled])",
      "select:not([disabled])",
      "textarea:not([disabled])",
      '[tabindex]:not([tabindex="-1"])'
    ].join(",");
    function handleOpenAutoFocus(event) {
      event.preventDefault();
      (surface.querySelector(focusableSelector) ?? surface).focus();
    }
    const portal = portalAppearance(() => open);
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      if (Bits.Root) {
        $$renderer3.push("<!--[-->");
        Bits.Root($$renderer3, {
          onOpenChange: onopenchange,
          get open() {
            return open;
          },
          set open($$value) {
            open = $$value;
            $$settled = false;
          },
          children: ($$renderer4) => {
            {
              let child = function($$renderer5, { props }) {
                Button($$renderer5, $.spread_props([
                  props,
                  portal.anchor,
                  {
                    "data-popover-trigger": true,
                    "aria-label": triggerLabel,
                    disabled,
                    variant,
                    size,
                    class: triggerClass,
                    children: ($$renderer6) => {
                      if (trigger) {
                        $$renderer6.push("<!--[0-->");
                        trigger($$renderer6);
                        $$renderer6.push(`<!---->`);
                      } else {
                        $$renderer6.push(`<!--[-1-->${$.escape(triggerLabel)}`);
                      }
                      $$renderer6.push(`<!--]-->`);
                    },
                    $$slots: { default: true }
                  }
                ]));
              };
              if (Bits.Trigger) {
                $$renderer4.push("<!--[-->");
                Bits.Trigger($$renderer4, { child, $$slots: { child: true } });
                $$renderer4.push("<!--]-->");
              } else {
                $$renderer4.push("<!--[!-->");
                $$renderer4.push("<!--]-->");
              }
            }
            $$renderer4.push(` `);
            if (Bits.Portal) {
              $$renderer4.push("<!--[-->");
              Bits.Portal($$renderer4, {
                to: portal.container,
                children: ($$renderer5) => {
                  {
                    let child = function($$renderer6, { props, wrapperProps }) {
                      $$renderer6.push(`<div${$.attributes({ ...wrapperProps, ...portal.attributes })}><div${$.attributes({
                        ...props,
                        id: contentId,
                        "data-popover-surface": true,
                        "data-ds-focus-scope": true,
                        "data-avoid-collisions": "true",
                        "data-collision-padding": collisionPadding,
                        role: "dialog",
                        "aria-label": contentLabel,
                        class: $.clsx(popoverAppearance({ class: className }))
                      })}>`);
                      children?.($$renderer6);
                      $$renderer6.push(`<!----></div></div>`);
                    };
                    if (Bits.Content) {
                      $$renderer5.push("<!--[-->");
                      Bits.Content($$renderer5, {
                        id: contentId,
                        side,
                        align,
                        sideOffset,
                        avoidCollisions: true,
                        collisionPadding,
                        trapFocus: true,
                        onOpenAutoFocus: handleOpenAutoFocus,
                        child,
                        $$slots: { child: true }
                      });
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
          },
          $$slots: { default: true }
        });
        $$renderer3.push("<!--]-->");
      } else {
        $$renderer3.push("<!--[!-->");
        $$renderer3.push("<!--]-->");
      }
    }
    do {
      $$settled = true;
      $$inner_renderer = $$renderer2.copy();
      $$render_inner($$inner_renderer);
    } while (!$$settled);
    $$renderer2.subsume($$inner_renderer);
    $.bind_props($$props, { open });
  });
}
export {
  Popover as default
};
