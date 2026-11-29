BottomNavigation[$.FILENAME] = "kits/app/src/composites/BottomNavigation.svelte";
import * as $ from "svelte/internal/server";
import { Badge, Icon, Indicator, StatusIndicator } from "@reddb-io/design-system/base";
import NavItem from "../primitives/NavItem.svelte-component.js";
import { bottomNavigation } from "./bottom-navigation.variants.js";
import { navigationBadge, navigationItems, navigationMarkerLabel } from "./navigation.behavior.js";
function BottomNavigation($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      })}>`);
      $.push_element($$renderer2, "nav", 28, 0);
      $$renderer2.push(`<ul${$.attr_class($.clsx(styles().list()))}>`);
      $.push_element($$renderer2, "ul", 34, 2);
      $$renderer2.push(`<!--[-->`);
      const each_array = $.ensure_array_like(resolvedItems());
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let face = function($$renderer3) {
          $.validate_snippet_args($$renderer3);
          if (item.icon) {
            $$renderer3.push("<!--[0-->");
            Icon($$renderer3, {
              icon: item.icon,
              size: "md",
              color: item.current ? "foreground" : "ink-muted",
              "aria-hidden": "true"
            });
          } else if (item.fallback) {
            $$renderer3.push(`<!--[1--><span aria-hidden="true">`);
            $.push_element($$renderer3, "span", 39, 34);
            $$renderer3.push(`${$.escape(item.fallback)}</span>`);
            $.pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]-->`);
        }, glyph = function($$renderer3) {
          $.validate_snippet_args($$renderer3);
          $$renderer3.push(`<span${$.attr_class($.clsx(styles().face()))}>`);
          $.push_element($$renderer3, "span", 42, 10);
          {
            let marker = function($$renderer4) {
              $.validate_snippet_args($$renderer4);
              if (item.badge !== void 0) {
                $$renderer4.push("<!--[0-->");
                Badge($$renderer4, {
                  tone: item.badgeTone ?? "neutral",
                  variant: "filled",
                  class: styles().badge(),
                  "aria-hidden": "true",
                  children: $.prevent_snippet_stringification(($$renderer5) => {
                    $$renderer5.push(`<!---->${$.escape(navigationBadge(item.badge))}`);
                  }),
                  $$slots: { default: true }
                });
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]-->`);
            };
            $.prevent_snippet_stringification(marker);
            Indicator($$renderer3, {
              class: "size-full items-center justify-center",
              marker,
              children: $.prevent_snippet_stringification(($$renderer4) => {
                {
                  let marker2 = function($$renderer5) {
                    $.validate_snippet_args($$renderer5);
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
                  $.prevent_snippet_stringification(marker2);
                  Indicator($$renderer4, {
                    position: "bottom-end",
                    class: "size-full items-center justify-center",
                    marker: marker2,
                    children: $.prevent_snippet_stringification(($$renderer5) => {
                      face($$renderer5);
                    }),
                    $$slots: { marker: true, default: true }
                  });
                }
              }),
              $$slots: { marker: true, default: true }
            });
          }
          $$renderer3.push(`<!----></span>`);
          $.pop_element();
        };
        let item = each_array[$$index];
        $.prevent_snippet_stringification(face);
        $.prevent_snippet_stringification(glyph);
        $$renderer2.push(`<li${$.attr_class($.clsx(styles().entry()))}>`);
        $.push_element($$renderer2, "li", 36, 6);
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
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></ul>`);
      $.pop_element();
      $$renderer2.push(`</nav>`);
      $.pop_element();
    },
    BottomNavigation
  );
}
BottomNavigation.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var BottomNavigation_default = BottomNavigation;
export {
  BottomNavigation_default as default
};
