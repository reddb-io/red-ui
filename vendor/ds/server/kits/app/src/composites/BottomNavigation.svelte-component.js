import * as $ from "svelte/internal/server";
import { Badge, Icon, Indicator, StatusIndicator } from "@reddb-io/design-system/base";
import NavItem from "../primitives/NavItem.svelte-component.js";
import { bottomNavigation } from "./bottom-navigation.variants.js";
import { navigationBadge, navigationItems, navigationMarkerLabel } from "./navigation.behavior.js";
function BottomNavigation($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      label,
      items,
      currentId,
      class: className,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    const resolvedItems = $.derived(() => navigationItems(items, currentId));
    const styles = $.derived(bottomNavigation);
    $$renderer2.push(`<nav${$.attributes({
      ...rest,
      "aria-label": label,
      "data-bottom-navigation": true,
      class: $.clsx(styles().root({ class: className }))
    })}><ul${$.attr_class($.clsx(styles().list()))}><!--[-->`);
    const each_array = $.ensure_array_like(resolvedItems());
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let face = function($$renderer3) {
        if (item.icon) {
          $$renderer3.push("<!--[0-->");
          Icon($$renderer3, {
            icon: item.icon,
            size: "md",
            color: item.current ? "foreground" : "ink-muted",
            "aria-hidden": "true"
          });
        } else if (item.fallback) {
          $$renderer3.push(`<!--[1--><span aria-hidden="true">${$.escape(item.fallback)}</span>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]-->`);
      }, glyph = function($$renderer3) {
        $$renderer3.push(`<span${$.attr_class($.clsx(styles().face()))}>`);
        {
          let marker = function($$renderer4) {
            if (item.badge !== void 0) {
              $$renderer4.push("<!--[0-->");
              Badge($$renderer4, {
                tone: item.badgeTone ?? "neutral",
                variant: "filled",
                class: styles().badge(),
                "aria-hidden": "true",
                children: ($$renderer5) => {
                  $$renderer5.push(`<!---->${$.escape(navigationBadge(item.badge))}`);
                },
                $$slots: { default: true }
              });
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]-->`);
          };
          Indicator($$renderer3, {
            class: "size-full items-center justify-center",
            marker,
            children: ($$renderer4) => {
              {
                let marker2 = function($$renderer5) {
                  if (item.status) {
                    $$renderer5.push("<!--[0-->");
                    StatusIndicator($$renderer5, {
                      label: item.status.label,
                      tone: item.status.tone,
                      showLabel: false,
                      "aria-hidden": "true"
                    });
                  } else {
                    $$renderer5.push("<!--[-1-->");
                  }
                  $$renderer5.push(`<!--]-->`);
                };
                Indicator($$renderer4, {
                  position: "bottom-end",
                  class: "size-full items-center justify-center",
                  marker: marker2,
                  children: ($$renderer5) => {
                    face($$renderer5);
                  },
                  $$slots: { marker: true, default: true }
                });
              }
            },
            $$slots: { marker: true, default: true }
          });
        }
        $$renderer3.push(`<!----></span>`);
      };
      let item = each_array[$$index];
      $$renderer2.push(`<li${$.attr_class($.clsx(styles().entry()))}>`);
      NavItem($$renderer2, {
        label: item.label,
        "aria-label": navigationMarkerLabel(item, item.label),
        "aria-expanded": item.expanded,
        "aria-controls": item.controls,
        href: item.href,
        current: item.current,
        disabled: item.disabled,
        "data-navigation-item": item.id,
        class: styles().item(),
        onclick: item.onselect,
        icon: item.icon || item.fallback || item.badge !== void 0 || item.status ? glyph : void 0
      });
      $$renderer2.push(`<!----></li>`);
    }
    $$renderer2.push(`<!--]--></ul></nav>`);
  });
}
export {
  BottomNavigation as default
};
