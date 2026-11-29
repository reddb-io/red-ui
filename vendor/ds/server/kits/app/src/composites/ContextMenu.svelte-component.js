import * as $ from "svelte/internal/server";
import { ContextMenu as Bits } from "bits-ui";
import {
  portalAppearance,
  Button,
  Icon,
  dropdownMenuGroups,
  dropdownMenuItems
} from "@reddb-io/design-system/base";
import { contextMenu } from "./context-menu.variants.js";
function ContextMenu($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const uid = $.props_id($$renderer2);
    let {
      triggerLabel,
      contentLabel,
      items = [],
      open = false,
      onopenchange,
      disabled = false,
      size = "md",
      collisionPadding = 8,
      children,
      class: className,
      targetClass
    } = $$props;
    const contentId = `${uid}-context-menu`;
    const groups = $.derived(() => dropdownMenuGroups(items));
    const hasIcons = $.derived(() => dropdownMenuItems(items).some((item) => item.icon !== void 0));
    const slots = $.derived(() => contextMenu({ size }));
    function choose(item) {
      item.onselect?.();
    }
    function openFromKeyboard(event) {
      if (disabled || !(event.key === "ContextMenu" || event.key === "F10" && event.shiftKey)) return;
      event.preventDefault();
      const target = event.currentTarget;
      const rect = target.getBoundingClientRect();
      target.dispatchEvent(new MouseEvent("contextmenu", {
        bubbles: true,
        cancelable: true,
        clientX: rect.left,
        clientY: rect.bottom
      }));
    }
    const portal = portalAppearance(() => open);
    function row($$renderer3, item) {
      if (hasIcons()) {
        $$renderer3.push(`<!--[0--><span data-menu-item-icon="" aria-hidden="true"${$.attr_class($.clsx(slots().icon()))}>`);
        if (item.icon !== void 0) {
          $$renderer3.push("<!--[0-->");
          Icon($$renderer3, { icon: item.icon, size, "aria-hidden": "true" });
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></span>`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--> ${$.escape(item.label)}`);
    }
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
                    "data-context-menu-trigger": true,
                    tabindex: disabled ? -1 : 0,
                    "aria-label": triggerLabel,
                    "aria-haspopup": "menu",
                    "aria-expanded": open,
                    "aria-controls": contentId,
                    "aria-disabled": disabled ? "true" : void 0,
                    variant: "secondary",
                    size,
                    class: targetClass,
                    onkeydown: openFromKeyboard,
                    children: ($$renderer6) => {
                      if (children) {
                        $$renderer6.push("<!--[0-->");
                        children($$renderer6);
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
                Bits.Trigger($$renderer4, { disabled, child, $$slots: { child: true } });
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
                        "data-context-menu-surface": true,
                        "aria-label": contentLabel,
                        class: $.clsx(slots().content({ class: className }))
                      })}><!--[-->`);
                      const each_array = $.ensure_array_like(groups());
                      for (let index = 0, $$length = each_array.length; index < $$length; index++) {
                        let group = each_array[index];
                        const headingId = `${contentId}-group-${index}`;
                        if (index > 0) {
                          $$renderer6.push("<!--[0-->");
                          if (Bits.Separator) {
                            $$renderer6.push("<!--[-->");
                            Bits.Separator($$renderer6, { class: slots().separator() });
                            $$renderer6.push("<!--]-->");
                          } else {
                            $$renderer6.push("<!--[!-->");
                            $$renderer6.push("<!--]-->");
                          }
                        } else {
                          $$renderer6.push("<!--[-1-->");
                        }
                        $$renderer6.push(`<!--]--> `);
                        if (Bits.Group) {
                          $$renderer6.push("<!--[-->");
                          Bits.Group($$renderer6, {
                            class: slots().group(),
                            "aria-labelledby": group.heading === void 0 ? void 0 : headingId,
                            children: ($$renderer7) => {
                              if (group.heading !== void 0) {
                                $$renderer7.push("<!--[0-->");
                                if (Bits.GroupHeading) {
                                  $$renderer7.push("<!--[-->");
                                  Bits.GroupHeading($$renderer7, {
                                    id: headingId,
                                    class: slots().heading(),
                                    children: ($$renderer8) => {
                                      $$renderer8.push(`<!---->${$.escape(group.heading)}`);
                                    },
                                    $$slots: { default: true }
                                  });
                                  $$renderer7.push("<!--]-->");
                                } else {
                                  $$renderer7.push("<!--[!-->");
                                  $$renderer7.push("<!--]-->");
                                }
                              } else {
                                $$renderer7.push("<!--[-1-->");
                              }
                              $$renderer7.push(`<!--]--> <!--[-->`);
                              const each_array_1 = $.ensure_array_like(group.items);
                              for (let $$index = 0, $$length2 = each_array_1.length; $$index < $$length2; $$index++) {
                                let item = each_array_1[$$index];
                                {
                                  let child2 = function($$renderer8, { props: itemProps }) {
                                    if (item.href !== void 0) {
                                      $$renderer8.push(`<!--[0--><a${$.attributes({ ...itemProps, href: item.href, class: $.clsx(slots().item()) })}>`);
                                      row($$renderer8, item);
                                      $$renderer8.push(`<!----></a>`);
                                    } else {
                                      $$renderer8.push(`<!--[-1--><div${$.attributes({ ...itemProps, class: $.clsx(slots().item()) })}>`);
                                      row($$renderer8, item);
                                      $$renderer8.push(`<!----></div>`);
                                    }
                                    $$renderer8.push(`<!--]-->`);
                                  };
                                  if (Bits.Item) {
                                    $$renderer7.push("<!--[-->");
                                    Bits.Item($$renderer7, {
                                      disabled: item.disabled,
                                      onSelect: () => choose(item),
                                      child: child2,
                                      $$slots: { child: true }
                                    });
                                    $$renderer7.push("<!--]-->");
                                  } else {
                                    $$renderer7.push("<!--[!-->");
                                    $$renderer7.push("<!--]-->");
                                  }
                                }
                              }
                              $$renderer7.push(`<!--]-->`);
                            },
                            $$slots: { default: true }
                          });
                          $$renderer6.push("<!--]-->");
                        } else {
                          $$renderer6.push("<!--[!-->");
                          $$renderer6.push("<!--]-->");
                        }
                      }
                      $$renderer6.push(`<!--]--></div></div>`);
                    };
                    if (Bits.Content) {
                      $$renderer5.push("<!--[-->");
                      Bits.Content($$renderer5, {
                        id: contentId,
                        avoidCollisions: true,
                        collisionPadding,
                        loop: true,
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
  ContextMenu as default
};
