SidebarNavigation[$.FILENAME] = "kits/app/src/composites/SidebarNavigation.svelte";
import * as $ from "svelte/internal/server";
import { Badge, Icon, Indicator, StatusIndicator } from "@reddb-io/design-system/base";
import NavItem from "../primitives/NavItem.svelte-component.js";
import { navigationBadge, navigationItems, navigationMarkerLabel } from "./navigation.behavior.js";
import { sidebarNavigation } from "./sidebar-navigation.variants.js";
function SidebarNavigation($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      $.push_element($$renderer2, "nav", 22, 0);
      if (toolbar) {
        $$renderer2.push(`<!--[0--><div role="group"${$.attr("aria-label", toolbarLabel)} data-sidebar-toolbar=""${$.attr_class($.clsx(styles().toolbar()))}>`);
        $.push_element($$renderer2, "div", 29, 4);
        toolbar($$renderer2);
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> <ul${$.attr_class($.clsx(styles().list()))}>`);
      $.push_element($$renderer2, "ul", 33, 2);
      $$renderer2.push(`<!--[-->`);
      const each_array = $.ensure_array_like(resolvedItems());
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let glyph = function($$renderer3) {
          $.validate_snippet_args($$renderer3);
          if (item.icon) {
            let destinationIcon = function($$renderer4) {
              $.validate_snippet_args($$renderer4);
              Icon($$renderer4, {
                icon: destinationGlyph,
                size: "sm",
                color: item.current ? "foreground" : "ink-muted",
                "aria-hidden": "true"
              });
            };
            $$renderer3.push("<!--[0-->");
            const destinationGlyph = item.icon;
            $.prevent_snippet_stringification(destinationIcon);
            if (item.status) {
              $$renderer3.push("<!--[0-->");
              {
                let marker = function($$renderer4) {
                  $.validate_snippet_args($$renderer4);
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
                $.prevent_snippet_stringification(marker);
                Indicator($$renderer3, {
                  position: "bottom-end",
                  marker,
                  children: $.prevent_snippet_stringification(($$renderer4) => {
                    destinationIcon($$renderer4);
                  }),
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
          $.validate_snippet_args($$renderer3);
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
              children: $.prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->${$.escape(navigationBadge(item.badge))}`);
              }),
              $$slots: { default: true }
            });
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]-->`);
        };
        let item = each_array[$$index];
        $.prevent_snippet_stringification(glyph);
        $.prevent_snippet_stringification(markers);
        $$renderer2.push(`<li>`);
        $.push_element($$renderer2, "li", 35, 6);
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
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></ul>`);
      $.pop_element();
      $$renderer2.push(`</nav>`);
      $.pop_element();
    },
    SidebarNavigation
  );
}
SidebarNavigation.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var SidebarNavigation_default = SidebarNavigation;
export {
  SidebarNavigation_default as default
};
