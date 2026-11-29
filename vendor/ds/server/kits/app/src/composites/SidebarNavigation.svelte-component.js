import * as $ from "svelte/internal/server";
import { Badge, Icon, Indicator, StatusIndicator } from "@reddb-io/design-system/base";
import NavItem from "../primitives/NavItem.svelte-component.js";
import { navigationBadge, navigationItems, navigationMarkerLabel } from "./navigation.behavior.js";
import { sidebarNavigation } from "./sidebar-navigation.variants.js";
function SidebarNavigation($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      label,
      items,
      currentId,
      toolbar,
      toolbarLabel = "Sidebar actions",
      class: className,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    const resolvedItems = $.derived(() => navigationItems(items, currentId));
    const styles = $.derived(sidebarNavigation);
    $$renderer2.push(`<nav${$.attributes({
      ...rest,
      "aria-label": label,
      "data-sidebar-navigation": true,
      class: $.clsx(styles().root({ class: className }))
    })}>`);
    if (toolbar) {
      $$renderer2.push(`<!--[0--><div role="group"${$.attr("aria-label", toolbarLabel)} data-sidebar-toolbar=""${$.attr_class($.clsx(styles().toolbar()))}>`);
      toolbar($$renderer2);
      $$renderer2.push(`<!----></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <ul${$.attr_class($.clsx(styles().list()))}><!--[-->`);
    const each_array = $.ensure_array_like(resolvedItems());
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let glyph = function($$renderer3) {
        if (item.icon) {
          let destinationIcon = function($$renderer4) {
            Icon($$renderer4, {
              icon: destinationGlyph,
              size: "sm",
              color: item.current ? "foreground" : "ink-muted",
              "aria-hidden": "true"
            });
          };
          $$renderer3.push("<!--[0-->");
          const destinationGlyph = item.icon;
          if (item.status) {
            $$renderer3.push("<!--[0-->");
            {
              let marker = function($$renderer4) {
                if (item.status) {
                  $$renderer4.push("<!--[0-->");
                  StatusIndicator($$renderer4, {
                    label: item.status.label,
                    tone: item.status.tone,
                    showLabel: false
                  });
                } else {
                  $$renderer4.push("<!--[-1-->");
                }
                $$renderer4.push(`<!--]-->`);
              };
              Indicator($$renderer3, {
                position: "bottom-end",
                marker,
                children: ($$renderer4) => {
                  destinationIcon($$renderer4);
                },
                $$slots: { marker: true, default: true }
              });
            }
          } else {
            $$renderer3.push("<!--[-1-->");
            destinationIcon($$renderer3);
          }
          $$renderer3.push(`<!--]-->`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]-->`);
      }, markers = function($$renderer3) {
        if (item.status && !item.icon) {
          $$renderer3.push("<!--[0-->");
          StatusIndicator($$renderer3, {
            label: item.status.label,
            tone: item.status.tone,
            showLabel: false,
            "aria-hidden": "true"
          });
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> `);
        if (item.badge !== void 0) {
          $$renderer3.push("<!--[0-->");
          Badge($$renderer3, {
            tone: item.badgeTone ?? "neutral",
            variant: "filled",
            "aria-hidden": "true",
            children: ($$renderer4) => {
              $$renderer4.push(`<!---->${$.escape(navigationBadge(item.badge))}`);
            },
            $$slots: { default: true }
          });
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]-->`);
      };
      let item = each_array[$$index];
      $$renderer2.push(`<li>`);
      NavItem($$renderer2, {
        label: item.label,
        "aria-label": navigationMarkerLabel(item, item.label),
        href: item.href,
        current: item.current,
        disabled: item.disabled,
        "data-navigation-item": item.id,
        class: styles().item(),
        onclick: item.onselect,
        icon: item.icon ? glyph : void 0,
        trailing: item.badge !== void 0 || item.status && !item.icon ? markers : void 0
      });
      $$renderer2.push(`<!----></li>`);
    }
    $$renderer2.push(`<!--]--></ul></nav>`);
  });
}
export {
  SidebarNavigation as default
};
