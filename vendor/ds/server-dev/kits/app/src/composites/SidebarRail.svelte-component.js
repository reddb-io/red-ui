SidebarRail[$.FILENAME] = "kits/app/src/composites/SidebarRail.svelte";
import * as $ from "svelte/internal/server";
import { sidebarRailSizing, sidebarRailStyle } from "../core/sidebar-rail-sizing.js";
import {
  Badge,
  Button,
  Divider,
  Icon,
  Indicator,
  StatusIndicator,
  Tooltip
} from "@reddb-io/design-system/base";
import { navigationBadge, navigationMarkerLabel } from "./navigation.behavior.js";
import { sidebarRail } from "./sidebar-rail.variants.js";
import { face, nameOf } from "../core/sidebar-rail.js";
function SidebarRail($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        label,
        items,
        currentId: currentIdProp,
        selectedId,
        onselect,
        top,
        bottom,
        showLabels = false,
        itemSize,
        iconSize,
        itemGap,
        labelGap,
        railWidth,
        railPadding,
        labelSize,
        style,
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const currentId = $.derived(() => currentIdProp ?? selectedId);
      function initialFocusIndex() {
        const selected = items.findIndex((item) => item.id === currentId() && !item.disabled);
        if (selected >= 0) return selected;
        const first = items.findIndex((item) => !item.disabled);
        return Math.max(first, 0);
      }
      let focusIndex = initialFocusIndex();
      const sizing = $.derived(() => sidebarRailSizing(
        {
          itemSize,
          iconSize,
          itemGap,
          labelGap,
          railWidth,
          railPadding,
          labelSize
        },
        showLabels
      ));
      const styles = $.derived(() => sidebarRail({ labelled: showLabels }));
      function controls(rail) {
        return [
          ...rail.querySelectorAll('[data-sidebar-rail-item]:not(:disabled):not([aria-disabled="true"])')
        ];
      }
      function focusControl(event) {
        if (!(event.target instanceof HTMLElement) || !event.target.dataset.sidebarRailItem) {
          return;
        }
        const available = controls(event.currentTarget);
        const current = available.indexOf(event.target);
        if (current < 0) return;
        let next;
        if (event.key === "ArrowDown") next = (current + 1) % available.length;
        if (event.key === "ArrowUp") next = (current - 1 + available.length) % available.length;
        if (event.key === "Home") next = 0;
        if (event.key === "End") next = available.length - 1;
        if (next === void 0) return;
        event.preventDefault();
        const control = available[next];
        focusIndex = Number(control.dataset.sidebarRailIndex);
        control.focus();
      }
      function rememberFocusedControl(event) {
        if (!(event.target instanceof HTMLElement) || !event.target.dataset.sidebarRailItem) {
          return;
        }
        focusIndex = Number(event.target.dataset.sidebarRailIndex);
      }
      $$renderer2.push(`<nav${$.attributes({
        ...rest,
        "aria-label": label,
        "data-sidebar-rail": true,
        style: [style, sidebarRailStyle(sizing().root)].filter(Boolean).join(";") || void 0,
        "data-sidebar-rail-labels": showLabels ? "" : void 0,
        class: $.clsx(styles().root({ class: className }))
      })}>`);
      $.push_element($$renderer2, "nav", 101, 0);
      $$renderer2.push(`<div data-sidebar-rail-region="top"${$.attr_class($.clsx(styles().region()))}${$.attr_style(sidebarRailStyle(sizing().list))}>`);
      $.push_element($$renderer2, "div", 111, 2);
      top?.($$renderer2);
      $$renderer2.push(`<!----></div>`);
      $.pop_element();
      $$renderer2.push(` <div data-sidebar-rail-region="middle"${$.attr_class($.clsx(styles().region({ class: styles().middle() })))}>`);
      $.push_element($$renderer2, "div", 115, 2);
      $$renderer2.push(`<ul data-sidebar-rail-items=""${$.attr_class($.clsx(styles().list()))}${$.attr_style(sidebarRailStyle(sizing().list))}>`);
      $.push_element($$renderer2, "ul", 116, 4);
      $$renderer2.push(`<!--[-->`);
      const each_array = $.ensure_array_like(items);
      for (let index = 0, $$length = each_array.length; index < $$length; index++) {
        let itemFace = function($$renderer3) {
          $.validate_snippet_args($$renderer3);
          if (item.icon) {
            $$renderer3.push("<!--[0-->");
            Icon($$renderer3, {
              icon: item.icon,
              size: "md",
              "aria-hidden": "true",
              "data-sidebar-rail-glyph": true,
              style: sidebarRailStyle(sizing().glyph)
            });
          } else {
            $$renderer3.push(`<!--[-1--><span aria-hidden="true" data-sidebar-rail-glyph=""${$.attr_class($.clsx(styles().fallback()))}${$.attr_style(sidebarRailStyle(sizing().label))}>`);
            $.push_element($$renderer3, "span", 122, 19);
            $$renderer3.push(`${$.escape(face(item))}</span>`);
            $.pop_element();
          }
          $$renderer3.push(`<!--]-->`);
        };
        let item = each_array[index];
        $.prevent_snippet_stringification(itemFace);
        $$renderer2.push(`<li class="w-full">`);
        $.push_element($$renderer2, "li", 118, 8);
        if (item.separatorBefore && index > 0) {
          $$renderer2.push("<!--[0-->");
          Divider($$renderer2, { "data-sidebar-rail-divider": true, class: styles().divider() });
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> `);
        {
          let child = function($$renderer3, { props }) {
            $.validate_snippet_args($$renderer3);
            Button($$renderer3, $.spread_props([
              props,
              {
                variant: "ghost",
                href: item.href,
                "aria-label": navigationMarkerLabel(item, nameOf(item, showLabels)),
                disabled: item.disabled,
                tabindex: !item.disabled && index === focusIndex ? 0 : -1,
                "aria-pressed": item.href ? void 0 : item.id === currentId(),
                "aria-current": item.href && item.id === currentId() ? "page" : void 0,
                "aria-expanded": item.expanded,
                "aria-controls": item.controls,
                "data-sidebar-rail-item": item.id,
                "data-sidebar-rail-index": index,
                class: styles().item(),
                style: [props.style, sidebarRailStyle(sizing().item)].filter(Boolean).join(";") || void 0,
                onclick: () => onselect?.(item.id),
                children: $.prevent_snippet_stringification(($$renderer4) => {
                  if (showLabels) {
                    $$renderer4.push(`<!--[0--><span data-sidebar-rail-label=""${$.attr_class($.clsx(styles().label()))}${$.attr_style(sidebarRailStyle(sizing().label))}>`);
                    $.push_element($$renderer4, "span", 144, 28);
                    $$renderer4.push(`${$.escape(item.label)}</span>`);
                    $.pop_element();
                  } else {
                    $$renderer4.push("<!--[-1-->");
                  }
                  $$renderer4.push(`<!--]--> <span data-sidebar-rail-face=""${$.attr_class($.clsx(styles().face()))}${$.attr_style(sidebarRailStyle(sizing().face))}>`);
                  $.push_element($$renderer4, "span", 145, 12);
                  if (item.badge !== void 0 || item.status) {
                    $$renderer4.push("<!--[0-->");
                    {
                      let marker = function($$renderer5) {
                        $.validate_snippet_args($$renderer5);
                        if (item.badge !== void 0) {
                          $$renderer5.push("<!--[0-->");
                          Badge($$renderer5, {
                            tone: item.badgeTone ?? "neutral",
                            variant: "filled",
                            class: styles().badge(),
                            "aria-hidden": "true",
                            children: $.prevent_snippet_stringification(($$renderer6) => {
                              $$renderer6.push(`<!---->${$.escape(navigationBadge(item.badge))}`);
                            }),
                            $$slots: { default: true }
                          });
                        } else {
                          $$renderer5.push("<!--[-1-->");
                        }
                        $$renderer5.push(`<!--]-->`);
                      };
                      $.prevent_snippet_stringification(marker);
                      Indicator($$renderer4, {
                        class: styles().badgeAnchor(),
                        marker,
                        children: $.prevent_snippet_stringification(($$renderer5) => {
                          {
                            let marker2 = function($$renderer6) {
                              $.validate_snippet_args($$renderer6);
                              if (item.status) {
                                $$renderer6.push("<!--[0-->");
                                StatusIndicator($$renderer6, {
                                  label: item.status.label,
                                  tone: item.status.tone,
                                  showLabel: false,
                                  "aria-hidden": "true"
                                });
                              } else {
                                $$renderer6.push("<!--[-1-->");
                              }
                              $$renderer6.push(`<!--]-->`);
                            };
                            $.prevent_snippet_stringification(marker2);
                            Indicator($$renderer5, {
                              position: "bottom-end",
                              class: styles().statusAnchor(),
                              marker: marker2,
                              children: $.prevent_snippet_stringification(($$renderer6) => {
                                itemFace($$renderer6);
                              }),
                              $$slots: { marker: true, default: true }
                            });
                          }
                        }),
                        $$slots: { marker: true, default: true }
                      });
                    }
                  } else {
                    $$renderer4.push("<!--[-1-->");
                    itemFace($$renderer4);
                  }
                  $$renderer4.push(`<!--]--></span>`);
                  $.pop_element();
                }),
                $$slots: { default: true }
              }
            ]));
          };
          $.prevent_snippet_stringification(child);
          Tooltip($$renderer2, {
            content: navigationMarkerLabel(item, item.label),
            disabled: item.disabled,
            child,
            $$slots: { child: true }
          });
        }
        $$renderer2.push(`<!----></li>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></ul>`);
      $.pop_element();
      $$renderer2.push(`</div>`);
      $.pop_element();
      $$renderer2.push(` <div data-sidebar-rail-region="bottom"${$.attr_class($.clsx(styles().region()))}${$.attr_style(sidebarRailStyle(sizing().list))}>`);
      $.push_element($$renderer2, "div", 164, 2);
      bottom?.($$renderer2);
      $$renderer2.push(`<!----></div>`);
      $.pop_element();
      $$renderer2.push(`</nav>`);
      $.pop_element();
    },
    SidebarRail
  );
}
SidebarRail.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var SidebarRail_default = SidebarRail;
export {
  SidebarRail_default as default
};
