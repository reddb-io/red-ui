Tooltip[$.FILENAME] = "kits/base/src/Tooltip.svelte";
import * as $ from "svelte/internal/server";
import { portalAppearance } from "./portal-appearance.runes.js";
import { Tooltip as Bits } from "bits-ui";
import { button } from "./button.variants.js";
import { tooltip as tooltipAppearance } from "./tooltip.variants.js";
function Tooltip($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const uid = $.props_id($$renderer2);
      let {
        label,
        content,
        children,
        child: childTrigger,
        class: className,
        onmouseenter,
        onmouseleave,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const tooltipId = `${uid}-content`;
      let open = false;
      function handleMouseenter(event) {
        onmouseenter?.(event);
        open = true;
      }
      function handleMouseleave(event) {
        onmouseleave?.(event);
        open = false;
      }
      const portal = portalAppearance(() => open);
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        $$renderer3.push(`<span${$.attributes({
          ...portal.anchor,
          "data-tooltip-root": true,
          class: "relative inline-flex"
        })}>`);
        $.push_element($$renderer3, "span", 57, 0);
        if (Bits.Provider) {
          $$renderer3.push("<!--[-->");
          Bits.Provider($$renderer3, {
            delayDuration: 0,
            children: $.prevent_snippet_stringification(($$renderer4) => {
              if (Bits.Root) {
                $$renderer4.push("<!--[-->");
                Bits.Root($$renderer4, {
                  delayDuration: 0,
                  disabled: Boolean(rest.disabled),
                  get open() {
                    return open;
                  },
                  set open($$value) {
                    open = $$value;
                    $$settled = false;
                  },
                  children: $.prevent_snippet_stringification(($$renderer5) => {
                    {
                      let child = function($$renderer6, { props }) {
                        $.validate_snippet_args($$renderer6);
                        if (childTrigger) {
                          $$renderer6.push("<!--[0-->");
                          childTrigger($$renderer6, { props: { ...props, "data-tooltip-trigger": "" } });
                          $$renderer6.push(`<!---->`);
                        } else {
                          $$renderer6.push(`<!--[-1--><button${$.attributes({
                            ...props,
                            type: "button",
                            "data-tooltip-trigger": true,
                            "aria-label": label,
                            class: $.clsx(button({ variant: "ghost", size: "sm", class: className }))
                          })}>`);
                          $.push_element($$renderer6, "button", 70, 12);
                          if (children) {
                            $$renderer6.push("<!--[0-->");
                            children($$renderer6);
                            $$renderer6.push(`<!---->`);
                          } else {
                            $$renderer6.push(`<!--[-1-->${$.escape(label)}`);
                          }
                          $$renderer6.push(`<!--]--></button>`);
                          $.pop_element();
                        }
                        $$renderer6.push(`<!--]-->`);
                      };
                      $.prevent_snippet_stringification(child);
                      if (Bits.Trigger) {
                        $$renderer5.push("<!--[-->");
                        Bits.Trigger($$renderer5, $.spread_props([
                          rest,
                          {
                            disabled: Boolean(rest.disabled),
                            onmouseenter: handleMouseenter,
                            onmouseleave: handleMouseleave,
                            child,
                            $$slots: { child: true }
                          }
                        ]));
                        $$renderer5.push("<!--]-->");
                      } else {
                        $$renderer5.push("<!--[!-->");
                        $$renderer5.push("<!--]-->");
                      }
                    }
                    $$renderer5.push(` `);
                    if (open) {
                      $$renderer5.push("<!--[0-->");
                      if (Bits.Portal) {
                        $$renderer5.push("<!--[-->");
                        Bits.Portal($$renderer5, {
                          to: portal.container,
                          children: $.prevent_snippet_stringification(($$renderer6) => {
                            {
                              let child = function($$renderer7, { props, wrapperProps }) {
                                $.validate_snippet_args($$renderer7);
                                $$renderer7.push(`<div${$.attributes({ ...wrapperProps, ...portal.attributes })}>`);
                                $.push_element($$renderer7, "div", 94, 14);
                                $$renderer7.push(`<span${$.attributes({
                                  ...props,
                                  id: tooltipId,
                                  "data-tooltip-surface": true,
                                  role: "tooltip",
                                  class: $.clsx(tooltipAppearance())
                                })}>`);
                                $.push_element($$renderer7, "span", 95, 16);
                                $$renderer7.push(`${$.escape(content)}</span>`);
                                $.pop_element();
                                $$renderer7.push(`</div>`);
                                $.pop_element();
                              };
                              $.prevent_snippet_stringification(child);
                              if (Bits.Content) {
                                $$renderer6.push("<!--[-->");
                                Bits.Content($$renderer6, {
                                  id: tooltipId,
                                  side: "top",
                                  align: "center",
                                  sideOffset: 8,
                                  avoidCollisions: true,
                                  collisionPadding: 8,
                                  child,
                                  $$slots: { child: true }
                                });
                                $$renderer6.push("<!--]-->");
                              } else {
                                $$renderer6.push("<!--[!-->");
                                $$renderer6.push("<!--]-->");
                              }
                            }
                          }),
                          $$slots: { default: true }
                        });
                        $$renderer5.push("<!--]-->");
                      } else {
                        $$renderer5.push("<!--[!-->");
                        $$renderer5.push("<!--]-->");
                      }
                    } else {
                      $$renderer5.push("<!--[-1-->");
                    }
                    $$renderer5.push(`<!--]-->`);
                  }),
                  $$slots: { default: true }
                });
                $$renderer4.push("<!--]-->");
              } else {
                $$renderer4.push("<!--[!-->");
                $$renderer4.push("<!--]-->");
              }
            }),
            $$slots: { default: true }
          });
          $$renderer3.push("<!--]-->");
        } else {
          $$renderer3.push("<!--[!-->");
          $$renderer3.push("<!--]-->");
        }
        $$renderer3.push(`</span>`);
        $.pop_element();
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
    },
    Tooltip
  );
}
Tooltip.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Tooltip_default = Tooltip;
export {
  Tooltip_default as default
};
