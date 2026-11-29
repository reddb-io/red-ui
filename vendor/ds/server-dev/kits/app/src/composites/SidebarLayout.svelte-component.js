SidebarLayout[$.FILENAME] = "kits/app/src/composites/SidebarLayout.svelte";
import * as $ from "svelte/internal/server";
import { onDestroy, tick, untrack } from "svelte";
import {
  Badge,
  Button,
  Drawer,
  Icon,
  Stack,
  StatusIndicator,
  navigationDisclosure,
  provideNavigationDisclosures
} from "@reddb-io/design-system/base";
import { claimMainLandmark, mainLandmarkOwned } from "./main-landmark.js";
import { responsiveNavigationLayout, sidebarLayout } from "./sidebar-layout.variants.js";
import SidebarRail from "./SidebarRail.svelte-component.js";
import BottomNavigation from "./BottomNavigation.svelte-component.js";
import NavItem from "../primitives/NavItem.svelte-component.js";
import { navigationBadge, navigationItems, navigationMarkerLabel } from "./navigation.behavior.js";
function SidebarLayout($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const uid = $.props_id($$renderer2);
      let {
        side = "start",
        sidebarLabel = "Sidebar",
        mainId,
        main,
        sidebar,
        navigation,
        header,
        dockable = true,
        currentId,
        navigationLabel = "Main navigation",
        showRailLabels = false,
        railSizing,
        moreLabel = "More",
        rail,
        railOpen = true,
        panelOpen = false,
        onpanelopenchange,
        children,
        gap = "layout-md",
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const ownedAbove = mainLandmarkOwned();
      const rendersMain = $.derived(() => main ?? !ownedAbove);
      const regionId = $.derived(() => rendersMain() ? mainId ?? "main-content" : mainId);
      if (untrack(() => main) ?? !ownedAbove) claimMainLandmark();
      let railElement = void 0;
      let railWidth = 0;
      const hasRail = $.derived(() => rail !== void 0);
      const slots = $.derived(() => sidebarLayout({ side, rail: hasRail(), railOpen, panelOpen }));
      provideNavigationDisclosures();
      const disclosure = navigationDisclosure(() => {
        if (navigation && compact) setPanelOpen(false);
      });
      onDestroy(() => disclosure?.destroy());
      const menuId = `${uid}-navigation-menu`;
      const moreId = `${uid}-more`;
      const primaryItems = $.derived(() => {
        if (!navigation) return [];
        if (rail) throw new Error("SidebarLayout: choose navigation items or a rail snippet, not both");
        if (new Set(navigation.map((item) => item.id)).size !== navigation.length) throw new Error("SidebarLayout navigation ids must be unique");
        if (!currentId) throw new Error("SidebarLayout navigation requires currentId");
        return navigationItems(navigation, currentId);
      });
      let openSectionId = untrack(() => navigation?.find((item) => item.id === currentId && !item.href)?.id);
      let moreOpen = false;
      let compact = false;
      let navigationElement = void 0;
      let headerElement = void 0;
      let headerHeight = 0;
      let bottomElement = void 0;
      let bottomHeight = 0;
      const section = $.derived(() => primaryItems().find((item) => item.id === openSectionId && !item.href));
      const overflowItems = $.derived(() => primaryItems().length > 5 ? primaryItems().slice(4) : []);
      const mainItems = $.derived(() => overflowItems().length ? primaryItems().slice(0, 4) : primaryItems());
      const frame = $.derived(() => responsiveNavigationLayout({
        side,
        dockable,
        header: header !== void 0,
        panel: section() !== void 0
      }));
      const bottomItems = $.derived(() => {
        const entries = mainItems().map((item) => ({
          ...item,
          expanded: item.href ? void 0 : panelOpen && !moreOpen && section()?.id === item.id,
          controls: item.href ? void 0 : menuId,
          onselect: () => activate(item)
        }));
        if (!overflowItems().length) return entries;
        const badge = overflowItems().reduce((total, item) => total + (typeof item.badge === "number" ? item.badge : 0), 0);
        return [
          ...entries,
          {
            id: moreId,
            label: moreLabel,
            fallback: "\xB7\xB7\xB7",
            expanded: panelOpen && moreOpen,
            controls: menuId,
            badge: badge || void 0,
            onselect: () => {
              moreOpen = true;
              setPanelOpen(true);
            }
          }
        ];
      });
      const bottomCurrent = $.derived(() => mainItems().some((item) => item.id === currentId) ? currentId : moreId);
      const menuTitle = $.derived(() => moreOpen ? moreLabel : section()?.label ?? sidebarLabel);
      function setPanelOpen(next) {
        if (panelOpen === next) return;
        panelOpen = next;
        onpanelopenchange?.(next);
      }
      function activate(item) {
        if (item.disabled) return;
        item.onselect?.();
        moreOpen = false;
        if (item.href) {
          openSectionId = void 0;
          setPanelOpen(false);
        } else {
          openSectionId = item.id;
          setPanelOpen(true);
          if (compact) void tick().then(() => panelOpen && document.getElementById(menuId)?.querySelector("[data-dialog-body] input:not(:disabled), [data-dialog-body] a[href], [data-dialog-body] button:not(:disabled)")?.focus());
        }
      }
      function closeNavigation() {
        setPanelOpen(false);
        moreOpen = false;
        if (!compact) openSectionId = void 0;
      }
      function closeAfterDestination(event) {
        if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
        if (anchor && anchor.getAttribute("target") !== "_blank" && !anchor.hasAttribute("download")) setPanelOpen(false);
      }
      let previousCurrentId = untrack(() => currentId);
      function closePanel() {
        if (!panelOpen) return;
        panelOpen = false;
        onpanelopenchange?.(false);
      }
      function handleWindowKeydown(event) {
        if (hasRail() && event.key === "Escape") closePanel();
      }
      function sidebarRegion($$renderer3) {
        $.validate_snippet_args($$renderer3);
        $$renderer3.push(`<aside${$.attr("aria-label", sidebarLabel)}${$.attr_class($.clsx(hasRail() ? slots().panel() : slots().region({ class: slots().sidebar() })))} data-sidebar-layout-region="sidebar"${$.attr("inert", hasRail() && !panelOpen, true)}${$.attr("data-mobile-presentation", hasRail() ? "drawer" : void 0)}${$.attr("data-state", hasRail() ? panelOpen ? "open" : "closed" : void 0)}>`);
        $.push_element($$renderer3, "aside", 209, 2);
        Stack($$renderer3, {
          gap,
          children: $.prevent_snippet_stringification(($$renderer4) => {
            sidebar?.($$renderer4, { item: void 0, close: closePanel });
            $$renderer4.push(`<!---->`);
          }),
          $$slots: { default: true }
        });
        $$renderer3.push(`<!----></aside>`);
        $.pop_element();
      }
      function railRegion($$renderer3) {
        $.validate_snippet_args($$renderer3);
        $$renderer3.push(`<div${$.attr_class($.clsx(slots().railRegion()))} data-sidebar-layout-region="rail"${$.attr("hidden", !railOpen)}>`);
        $.push_element($$renderer3, "div", 222, 2);
        rail?.($$renderer3);
        $$renderer3.push(`<!----></div>`);
        $.pop_element();
      }
      function drawerBackdrop($$renderer3) {
        $.validate_snippet_args($$renderer3);
        if (hasRail() && panelOpen) {
          $$renderer3.push(`<!--[0--><button type="button" aria-label="Close sidebar panel" data-sidebar-drawer-backdrop="" class="fixed inset-0 z-30 bg-foreground/20 md:hidden">`);
          $.push_element($$renderer3, "button", 231, 4);
          $$renderer3.push(`</button>`);
          $.pop_element();
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]-->`);
      }
      function mainRegion($$renderer3) {
        $.validate_snippet_args($$renderer3);
        const $$tag = rendersMain() ? "main" : "div";
        $.validate_dynamic_element_tag(() => $$tag);
        $.validate_void_dynamic_element(() => $$tag);
        $.push_element($$renderer3, $$tag, 242, 2);
        $.element(
          $$renderer3,
          $$tag,
          () => {
            $$renderer3.push(`${$.attr("id", regionId())}${$.attr("tabindex", regionId() ? -1 : void 0)}${$.attr_class($.clsx(hasRail() ? slots().main() : slots().region({ class: slots().content() })))} data-sidebar-layout-region="main"`);
          },
          () => {
            Stack($$renderer3, {
              gap,
              children: $.prevent_snippet_stringification(($$renderer4) => {
                children?.($$renderer4);
                $$renderer4.push(`<!---->`);
              }),
              $$slots: { default: true }
            });
          }
        );
        $.pop_element();
      }
      function contextualMenu($$renderer3) {
        $.validate_snippet_args($$renderer3);
        $$renderer3.push(`<div${$.attr_class($.clsx(frame().menu()))} data-primary-contextual-menu="">`);
        $.push_element($$renderer3, "div", 256, 2);
        sidebar?.($$renderer3, { item: section(), close: closeNavigation });
        $$renderer3.push(`<!----></div>`);
        $.pop_element();
      }
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        $.prevent_snippet_stringification(sidebarRegion);
        $.prevent_snippet_stringification(railRegion);
        $.prevent_snippet_stringification(drawerBackdrop);
        $.prevent_snippet_stringification(mainRegion);
        $.prevent_snippet_stringification(contextualMenu);
        if (navigation) {
          $$renderer3.push("<!--[0-->");
          const $$tag_1 = rendersMain() ? "main" : "div";
          $.validate_dynamic_element_tag(() => $$tag_1);
          $.validate_void_dynamic_element(() => $$tag_1);
          $$renderer3.push(`<div${$.attributes(
            {
              ...rest,
              "data-sidebar-layout": true,
              "data-sidebar-layout-mode": "navigation",
              "data-side": side,
              class: $.clsx(frame().root({ class: className }))
            },
            void 0,
            void 0,
            {
              "--_reddb-navigation-bottom-height": dockable && compact && bottomHeight ? `${bottomHeight}px` : "0px",
              "--_reddb-navigation-header-height": `${headerHeight}px`,
              "padding-bottom": dockable && compact && bottomHeight ? `${bottomHeight}px` : void 0
            }
          )}>`);
          $.push_element($$renderer3, "div", 262, 2);
          if (header) {
            $$renderer3.push(`<!--[0--><div${$.attr_class($.clsx(frame().header()))} data-primary-navigation-header="">`);
            $.push_element($$renderer3, "div", 273, 16);
            header($$renderer3);
            $$renderer3.push(`<!----></div>`);
            $.pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--> <div${$.attr_class($.clsx(frame().rail()))} data-primary-navigation-rail=""${$.attr_style("", {
            height: headerHeight ? `calc(100dvh - ${headerHeight}px)` : void 0
          })}>`);
          $.push_element($$renderer3, "div", 274, 4);
          SidebarRail($$renderer3, $.spread_props([
            railSizing,
            {
              label: navigationLabel,
              showLabels: showRailLabels,
              items: primaryItems().map((item) => ({
                ...item,
                expanded: item.href ? void 0 : section()?.id === item.id,
                controls: item.href ? void 0 : menuId
              })),
              currentId,
              onselect: (id) => {
                const item = primaryItems().find((item2) => item2.id === id);
                if (item) activate(item);
              }
            }
          ]));
          $$renderer3.push(`<!----></div>`);
          $.pop_element();
          $$renderer3.push(` `);
          if (!compact && section()) {
            $$renderer3.push(`<!--[0--><aside${$.attr("id", menuId)}${$.attr("aria-label", section().label)}${$.attr_class($.clsx(frame().panel()))} data-primary-navigation-panel=""${$.attr_style("", {
              height: headerHeight ? `calc(100dvh - ${headerHeight}px)` : void 0
            })}>`);
            $.push_element($$renderer3, "aside", 285, 6);
            $$renderer3.push(`<div class="flex items-center justify-between gap-[var(--reddb-spatial-gap-md)] border-b border-muted p-[var(--reddb-spatial-inset-md)]">`);
            $.push_element($$renderer3, "div", 286, 8);
            $$renderer3.push(`<h2 class="m-0 text-heading">`);
            $.push_element($$renderer3, "h2", 287, 10);
            $$renderer3.push(`${$.escape(section().label)}</h2>`);
            $.pop_element();
            $$renderer3.push(` `);
            Button($$renderer3, {
              variant: "ghost",
              size: "sm",
              "aria-label": `Close ${section().label}`,
              onclick: closeNavigation,
              children: $.prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->Close`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----></div>`);
            $.pop_element();
            $$renderer3.push(` `);
            contextualMenu($$renderer3);
            $$renderer3.push(`<!----></aside>`);
            $.pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--> `);
          $.push_element($$renderer3, $$tag_1, 293, 4);
          $.element(
            $$renderer3,
            $$tag_1,
            () => {
              $$renderer3.push(`${$.attr("id", regionId())}${$.attr("tabindex", regionId() ? -1 : void 0)}${$.attr_class($.clsx(frame().main()))} data-sidebar-layout-region="main"`);
            },
            () => {
              Stack($$renderer3, {
                gap,
                children: $.prevent_snippet_stringification(($$renderer4) => {
                  children?.($$renderer4);
                  $$renderer4.push(`<!---->`);
                }),
                $$slots: { default: true }
              });
            }
          );
          $.pop_element();
          $$renderer3.push(` `);
          if (dockable) {
            $$renderer3.push(`<!--[0--><div${$.attr_class($.clsx(frame().bottom()))} data-primary-navigation-bottom="">`);
            $.push_element($$renderer3, "div", 297, 6);
            BottomNavigation($$renderer3, {
              label: navigationLabel,
              items: bottomItems(),
              currentId: bottomCurrent()
            });
            $$renderer3.push(`<!----></div>`);
            $.pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--> `);
          if (compact) {
            $$renderer3.push("<!--[0-->");
            Drawer($$renderer3, {
              id: menuId,
              side: side === "start" ? "left" : "right",
              title: menuTitle(),
              onopenchange: onpanelopenchange,
              class: frame().drawer(),
              "data-primary-navigation-drawer": true,
              get open() {
                return panelOpen;
              },
              set open($$value) {
                panelOpen = $$value;
                $$settled = false;
              },
              children: $.prevent_snippet_stringification(($$renderer4) => {
                if (moreOpen) {
                  $$renderer4.push(`<!--[0--><nav${$.attr("aria-label", moreLabel)}${$.attr_class($.clsx(frame().more()))}>`);
                  $.push_element($$renderer4, "nav", 312, 10);
                  $$renderer4.push(`<!--[-->`);
                  const each_array = $.ensure_array_like(overflowItems());
                  for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
                    let glyph = function($$renderer5) {
                      $.validate_snippet_args($$renderer5);
                      if (item.icon) {
                        $$renderer5.push("<!--[0-->");
                        Icon($$renderer5, {
                          icon: item.icon,
                          size: "md",
                          color: "current",
                          "aria-hidden": "true"
                        });
                      } else {
                        $$renderer5.push("<!--[-1-->");
                      }
                      $$renderer5.push(`<!--]-->`);
                    }, markers = function($$renderer5) {
                      $.validate_snippet_args($$renderer5);
                      if (item.badge !== void 0) {
                        $$renderer5.push("<!--[0-->");
                        Badge($$renderer5, {
                          tone: item.badgeTone ?? "neutral",
                          "aria-hidden": "true",
                          children: $.prevent_snippet_stringification(($$renderer6) => {
                            $$renderer6.push(`<!---->${$.escape(navigationBadge(item.badge))}`);
                          }),
                          $$slots: { default: true }
                        });
                      } else {
                        $$renderer5.push("<!--[-1-->");
                      }
                      $$renderer5.push(`<!--]--> `);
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
                    let item = each_array[$$index];
                    $.prevent_snippet_stringification(glyph);
                    $.prevent_snippet_stringification(markers);
                    NavItem($$renderer4, {
                      label: item.label,
                      "aria-label": navigationMarkerLabel(item, item.label),
                      href: item.href,
                      current: item.id === currentId,
                      disabled: item.disabled,
                      icon: item.icon ? glyph : void 0,
                      trailing: markers,
                      "data-primary-overflow-item": item.id,
                      onclick: () => activate(item)
                    });
                  }
                  $$renderer4.push(`<!--]--></nav>`);
                  $.pop_element();
                } else {
                  $$renderer4.push("<!--[-1-->");
                  contextualMenu($$renderer4);
                }
                $$renderer4.push(`<!--]-->`);
              }),
              $$slots: { default: true }
            });
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></div>`);
          $.pop_element();
        } else {
          $$renderer3.push(`<!--[-1--><div${$.attributes(
            {
              ...rest,
              "data-sidebar-layout": true,
              "data-side": side,
              "data-sidebar-layout-mode": hasRail() ? "rail-panel" : "panel",
              "data-rail-open": hasRail() ? railOpen : void 0,
              "data-panel-open": hasRail() ? panelOpen : void 0,
              class: $.clsx(slots().root({ class: className }))
            },
            void 0,
            void 0,
            {
              "--_reddb-sidebar-rail-width": hasRail() && railWidth ? `${railWidth}px` : void 0
            }
          )}>`);
          $.push_element($$renderer3, "div", 328, 0);
          if (side === "start") {
            $$renderer3.push("<!--[0-->");
            if (hasRail()) {
              $$renderer3.push("<!--[0-->");
              railRegion($$renderer3);
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]--> `);
            drawerBackdrop($$renderer3);
            $$renderer3.push(`<!----> `);
            sidebarRegion($$renderer3);
            $$renderer3.push(`<!----> `);
            mainRegion($$renderer3);
            $$renderer3.push(`<!---->`);
          } else {
            $$renderer3.push("<!--[-1-->");
            mainRegion($$renderer3);
            $$renderer3.push(`<!----> `);
            sidebarRegion($$renderer3);
            $$renderer3.push(`<!----> `);
            drawerBackdrop($$renderer3);
            $$renderer3.push(`<!----> `);
            if (hasRail()) {
              $$renderer3.push("<!--[0-->");
              railRegion($$renderer3);
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]-->`);
          }
          $$renderer3.push(`<!--]--></div>`);
          $.pop_element();
        }
        $$renderer3.push(`<!--]-->`);
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      $.bind_props($$props, { railOpen, panelOpen });
    },
    SidebarLayout
  );
}
SidebarLayout.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var SidebarLayout_default = SidebarLayout;
export {
  SidebarLayout_default as default
};
