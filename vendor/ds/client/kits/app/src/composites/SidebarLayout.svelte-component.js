import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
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
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "side",
  "sidebarLabel",
  "mainId",
  "main",
  "sidebar",
  "navigation",
  "header",
  "dockable",
  "currentId",
  "navigationLabel",
  "showRailLabels",
  "railSizing",
  "moreLabel",
  "rail",
  "railOpen",
  "panelOpen",
  "onpanelopenchange",
  "children",
  "gap",
  "class"
]);
var root = $.from_html(`<aside data-sidebar-layout-region="sidebar"><!></aside>`);
var root_1 = $.from_html(`<div data-sidebar-layout-region="rail"><!></div>`);
var root_2 = $.from_html(`<button type="button" aria-label="Close sidebar panel" data-sidebar-drawer-backdrop="" class="fixed inset-0 z-30 bg-foreground/20 md:hidden"></button>`);
var root_3 = $.from_html(`<div data-primary-contextual-menu=""><!></div>`);
var root_4 = $.from_html(`<div data-primary-navigation-header=""><!></div>`);
var root_5 = $.from_html(`<aside data-primary-navigation-panel=""><div class="flex items-center justify-between gap-[var(--reddb-spatial-gap-md)] border-b border-muted p-[var(--reddb-spatial-inset-md)]"><h2 class="m-0 text-heading"> </h2> <!></div> <!></aside>`);
var root_6 = $.from_html(`<div data-primary-navigation-bottom=""><!></div>`);
var root_7 = $.from_html(`<!> <!>`, 1);
var root_8 = $.from_html(`<nav></nav>`);
var root_9 = $.from_html(`<div><!> <div data-primary-navigation-rail=""><!></div> <!> <!> <!> <!></div>`);
var root_10 = $.from_html(`<!> <!> <!> <!>`, 1);
var root_11 = $.from_html(`<div><!></div>`);
function SidebarLayout($$anchor, $$props) {
  const uid = $.props_id();
  $.push($$props, true);
  const sidebarRegion = ($$anchor2) => {
    var aside = root();
    var node = $.child(aside);
    Stack(node, {
      get gap() {
        return gap();
      },
      children: ($$anchor3, $$slotProps) => {
        var fragment = $.comment();
        var node_1 = $.first_child(fragment);
        $.snippet(node_1, () => $$props.sidebar ?? $.noop, () => ({ item: void 0, close: closePanel }));
        $.append($$anchor3, fragment);
      },
      $$slots: { default: true }
    });
    $.reset(aside);
    $.template_effect(
      ($0) => {
        $.set_attribute(aside, "aria-label", sidebarLabel());
        $.set_class(aside, 1, $0);
        aside.inert = $.get(hasRail) && !panelOpen();
        $.set_attribute(aside, "data-mobile-presentation", $.get(hasRail) ? "drawer" : void 0);
        $.set_attribute(aside, "data-state", $.get(hasRail) ? panelOpen() ? "open" : "closed" : void 0);
      },
      [
        () => $.clsx($.get(hasRail) ? $.get(slots).panel() : $.get(slots).region({ class: $.get(slots).sidebar() }))
      ]
    );
    $.append($$anchor2, aside);
  };
  const railRegion = ($$anchor2) => {
    var div = root_1();
    var node_2 = $.child(div);
    $.snippet(node_2, () => $$props.rail ?? $.noop);
    $.reset(div);
    $.bind_this(div, ($$value) => $.set(railElement, $$value), () => $.get(railElement));
    $.template_effect(
      ($0) => {
        $.set_class(div, 1, $0);
        $.set_attribute(div, "hidden", !railOpen());
      },
      [() => $.clsx($.get(slots).railRegion())]
    );
    $.append($$anchor2, div);
  };
  const drawerBackdrop = ($$anchor2) => {
    var fragment_1 = $.comment();
    var node_3 = $.first_child(fragment_1);
    {
      var consequent = ($$anchor3) => {
        var button = root_2();
        $.delegated("click", button, closePanel);
        $.append($$anchor3, button);
      };
      $.if(node_3, ($$render) => {
        if ($.get(hasRail) && panelOpen()) $$render(consequent);
      });
    }
    $.append($$anchor2, fragment_1);
  };
  const mainRegion = ($$anchor2) => {
    var fragment_2 = $.comment();
    var node_4 = $.first_child(fragment_2);
    $.element(node_4, () => $.get(rendersMain) ? "main" : "div", false, ($$element, $$anchor3) => {
      $.attribute_effect(
        $$element,
        ($0) => ({
          id: $.get(regionId),
          tabindex: $.get(regionId) ? -1 : void 0,
          class: $0,
          "data-sidebar-layout-region": "main"
        }),
        [
          () => $.get(hasRail) ? $.get(slots).main() : $.get(slots).region({ class: $.get(slots).content() })
        ]
      );
      Stack($$anchor3, {
        get gap() {
          return gap();
        },
        children: ($$anchor4, $$slotProps) => {
          var fragment_4 = $.comment();
          var node_5 = $.first_child(fragment_4);
          $.snippet(node_5, () => $$props.children ?? $.noop);
          $.append($$anchor4, fragment_4);
        },
        $$slots: { default: true }
      });
    });
    $.append($$anchor2, fragment_2);
  };
  const contextualMenu = ($$anchor2) => {
    var div_1 = root_3();
    var node_6 = $.child(div_1);
    $.snippet(node_6, () => $$props.sidebar ?? $.noop, () => ({ item: $.get(section), close: closeNavigation }));
    $.reset(div_1);
    $.template_effect(($0) => $.set_class(div_1, 1, $0), [() => $.clsx($.get(frame).menu())]);
    $.delegated("click", div_1, closeAfterDestination);
    $.append($$anchor2, div_1);
  };
  let side = $.prop($$props, "side", 3, "start"), sidebarLabel = $.prop($$props, "sidebarLabel", 3, "Sidebar"), dockable = $.prop($$props, "dockable", 3, true), navigationLabel = $.prop($$props, "navigationLabel", 3, "Main navigation"), showRailLabels = $.prop($$props, "showRailLabels", 3, false), moreLabel = $.prop($$props, "moreLabel", 3, "More"), railOpen = $.prop($$props, "railOpen", 11, true), panelOpen = $.prop($$props, "panelOpen", 15, false), gap = $.prop($$props, "gap", 3, "layout-md"), rest = $.rest_props($$props, rest_excludes);
  const ownedAbove = mainLandmarkOwned();
  const rendersMain = $.derived(() => $$props.main ?? !ownedAbove);
  const regionId = $.derived(() => $.get(rendersMain) ? $$props.mainId ?? "main-content" : $$props.mainId);
  if (untrack(() => $$props.main) ?? !ownedAbove) claimMainLandmark();
  let railElement = $.state(void 0);
  let railWidth = $.state(0);
  $.user_effect(() => {
    if (!$.get(railElement) || !$$props.rail) return;
    const element = $.get(railElement);
    const update = () => $.set(railWidth, element.getBoundingClientRect().width, true);
    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  });
  const hasRail = $.derived(() => $$props.rail !== void 0);
  const slots = $.derived(() => sidebarLayout({
    side: side(),
    rail: $.get(hasRail),
    railOpen: railOpen(),
    panelOpen: panelOpen()
  }));
  provideNavigationDisclosures();
  const disclosure = navigationDisclosure(() => {
    if ($$props.navigation && $.get(compact)) setPanelOpen(false);
  });
  onDestroy(() => disclosure?.destroy());
  $.user_effect(() => {
    if ($$props.navigation && $.get(compact) && panelOpen()) untrack(() => disclosure?.open());
  });
  const menuId = `${uid}-navigation-menu`;
  const moreId = `${uid}-more`;
  const primaryItems = $.derived(() => {
    if (!$$props.navigation) return [];
    if ($$props.rail) throw new Error("SidebarLayout: choose navigation items or a rail snippet, not both");
    if (new Set($$props.navigation.map((item) => item.id)).size !== $$props.navigation.length) throw new Error("SidebarLayout navigation ids must be unique");
    if (!$$props.currentId) throw new Error("SidebarLayout navigation requires currentId");
    return navigationItems($$props.navigation, $$props.currentId);
  });
  let openSectionId = $.state($.proxy(untrack(() => $$props.navigation?.find((item) => item.id === $$props.currentId && !item.href)?.id)));
  let moreOpen = $.state(false);
  let compact = $.state(false);
  let navigationElement = $.state(void 0);
  let headerElement = $.state(void 0);
  let headerHeight = $.state(0);
  let bottomElement = $.state(void 0);
  let bottomHeight = $.state(0);
  const section = $.derived(() => $.get(primaryItems).find((item) => item.id === $.get(openSectionId) && !item.href));
  const overflowItems = $.derived(() => $.get(primaryItems).length > 5 ? $.get(primaryItems).slice(4) : []);
  const mainItems = $.derived(() => $.get(overflowItems).length ? $.get(primaryItems).slice(0, 4) : $.get(primaryItems));
  const frame = $.derived(() => responsiveNavigationLayout({
    side: side(),
    dockable: dockable(),
    header: $$props.header !== void 0,
    panel: $.get(section) !== void 0
  }));
  const bottomItems = $.derived(() => {
    const entries = $.get(mainItems).map((item) => ({
      ...item,
      expanded: item.href ? void 0 : panelOpen() && !$.get(moreOpen) && $.get(section)?.id === item.id,
      controls: item.href ? void 0 : menuId,
      onselect: () => activate(item)
    }));
    if (!$.get(overflowItems).length) return entries;
    const badge = $.get(overflowItems).reduce((total, item) => total + (typeof item.badge === "number" ? item.badge : 0), 0);
    return [
      ...entries,
      {
        id: moreId,
        label: moreLabel(),
        fallback: "\xB7\xB7\xB7",
        expanded: panelOpen() && $.get(moreOpen),
        controls: menuId,
        badge: badge || void 0,
        onselect: () => {
          $.set(moreOpen, true);
          setPanelOpen(true);
        }
      }
    ];
  });
  const bottomCurrent = $.derived(() => $.get(mainItems).some((item) => item.id === $$props.currentId) ? $$props.currentId : moreId);
  const menuTitle = $.derived(() => $.get(moreOpen) ? moreLabel() : $.get(section)?.label ?? sidebarLabel());
  function setPanelOpen(next) {
    if (panelOpen() === next) return;
    panelOpen(next);
    $$props.onpanelopenchange?.(next);
  }
  function activate(item) {
    if (item.disabled) return;
    item.onselect?.();
    $.set(moreOpen, false);
    if (item.href) {
      $.set(openSectionId, void 0);
      setPanelOpen(false);
    } else {
      $.set(openSectionId, item.id, true);
      setPanelOpen(true);
      if ($.get(compact)) void tick().then(() => panelOpen() && document.getElementById(menuId)?.querySelector("[data-dialog-body] input:not(:disabled), [data-dialog-body] a[href], [data-dialog-body] button:not(:disabled)")?.focus());
    }
  }
  function closeNavigation() {
    setPanelOpen(false);
    $.set(moreOpen, false);
    if (!$.get(compact)) $.set(openSectionId, void 0);
  }
  function closeAfterDestination(event) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (anchor && anchor.getAttribute("target") !== "_blank" && !anchor.hasAttribute("download")) setPanelOpen(false);
  }
  let previousCurrentId = $.state($.proxy(untrack(() => $$props.currentId)));
  $.user_effect(() => {
    if (!$$props.navigation || $$props.currentId === $.get(previousCurrentId)) return;
    $.set(previousCurrentId, $$props.currentId, true);
    $.set(openSectionId, $$props.navigation.find((item) => item.id === $$props.currentId && !item.href)?.id, true);
    $.set(moreOpen, false);
    setPanelOpen(false);
  });
  $.user_effect(() => {
    if (!$.get(headerElement)) return;
    const element = $.get(headerElement);
    const measure = () => {
      $.set(headerHeight, element.getBoundingClientRect().height, true);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  });
  $.user_effect(() => {
    if (!$.get(bottomElement) || !$$props.navigation) return;
    const element = $.get(bottomElement);
    const measure = () => {
      const height = element.getBoundingClientRect().height;
      if (height) $.set(bottomHeight, height, true);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  });
  $.user_effect(() => {
    if (!$$props.navigation || typeof matchMedia !== "function") return;
    const step = getComputedStyle(document.documentElement).getPropertyValue("--reddb-breakpoint-md").trim();
    const query = matchMedia(`(max-width: calc(${step} - 0.02px))`);
    $.set(compact, query.matches, true);
    const resize = () => {
      const wasOpen = panelOpen();
      $.set(compact, query.matches, true);
      setPanelOpen(false);
      $.set(moreOpen, false);
      if (wasOpen && !$.get(compact)) void tick().then(() => [
        ...$.get(navigationElement)?.querySelectorAll("[data-primary-navigation-rail] [data-sidebar-rail-item]") ?? []
      ].find((element) => element.dataset.sidebarRailItem === ($.get(openSectionId) ?? $$props.currentId))?.focus());
    };
    const back = () => {
      setPanelOpen(false);
      $.set(moreOpen, false);
    };
    query.addEventListener("change", resize);
    window.addEventListener("popstate", back);
    return () => {
      query.removeEventListener("change", resize);
      window.removeEventListener("popstate", back);
    };
  });
  function closePanel() {
    if (!panelOpen()) return;
    panelOpen(false);
    $$props.onpanelopenchange?.(false);
  }
  function handleWindowKeydown(event) {
    if ($.get(hasRail) && event.key === "Escape") closePanel();
  }
  var fragment_5 = $.comment();
  $.event("keydown", $.window, handleWindowKeydown);
  var node_7 = $.first_child(fragment_5);
  {
    var consequent_9 = ($$anchor2) => {
      var div_2 = root_9();
      $.attribute_effect(
        div_2,
        ($0) => ({
          ...rest,
          "data-sidebar-layout": true,
          "data-sidebar-layout-mode": "navigation",
          "data-side": side(),
          class: $0,
          [$.STYLE]: {
            "--_reddb-navigation-bottom-height": dockable() && $.get(compact) && $.get(bottomHeight) ? `${$.get(bottomHeight)}px` : "0px",
            "--_reddb-navigation-header-height": `${$.get(headerHeight)}px`,
            "padding-bottom": dockable() && $.get(compact) && $.get(bottomHeight) ? `${$.get(bottomHeight)}px` : void 0
          }
        }),
        [() => $.get(frame).root({ class: $$props.class })]
      );
      var node_8 = $.child(div_2);
      {
        var consequent_1 = ($$anchor3) => {
          var div_3 = root_4();
          var node_9 = $.child(div_3);
          $.snippet(node_9, () => $$props.header);
          $.reset(div_3);
          $.bind_this(div_3, ($$value) => $.set(headerElement, $$value), () => $.get(headerElement));
          $.template_effect(($0) => $.set_class(div_3, 1, $0), [() => $.clsx($.get(frame).header())]);
          $.append($$anchor3, div_3);
        };
        $.if(node_8, ($$render) => {
          if ($$props.header) $$render(consequent_1);
        });
      }
      var div_4 = $.sibling(node_8, 2);
      let styles;
      var node_10 = $.child(div_4);
      {
        let $0 = $.derived(() => $.get(primaryItems).map((item) => ({
          ...item,
          expanded: item.href ? void 0 : $.get(section)?.id === item.id,
          controls: item.href ? void 0 : menuId
        })));
        SidebarRail(node_10, $.spread_props(() => $$props.railSizing, {
          get label() {
            return navigationLabel();
          },
          get showLabels() {
            return showRailLabels();
          },
          get items() {
            return $.get($0);
          },
          get currentId() {
            return $$props.currentId;
          },
          onselect: (id) => {
            const item = $.get(primaryItems).find((item2) => item2.id === id);
            if (item) activate(item);
          }
        }));
      }
      $.reset(div_4);
      var node_11 = $.sibling(div_4, 2);
      {
        var consequent_2 = ($$anchor3) => {
          var aside_1 = root_5();
          let styles_1;
          var div_5 = $.child(aside_1);
          var h2 = $.child(div_5);
          var text = $.only_child(h2, true);
          var node_12 = $.sibling(h2, 2);
          {
            let $0 = $.derived(() => `Close ${$.get(section).label}`);
            Button(node_12, {
              variant: "ghost",
              size: "sm",
              get "aria-label"() {
                return $.get($0);
              },
              onclick: closeNavigation,
              children: ($$anchor4, $$slotProps) => {
                $.next();
                var text_1 = $.text("Close");
                $.append($$anchor4, text_1);
              },
              $$slots: { default: true }
            });
          }
          $.reset(div_5);
          var node_13 = $.sibling(div_5, 2);
          contextualMenu(node_13);
          $.reset(aside_1);
          $.template_effect(
            ($0) => {
              $.set_attribute(aside_1, "id", menuId);
              $.set_attribute(aside_1, "aria-label", $.get(section).label);
              $.set_class(aside_1, 1, $0);
              styles_1 = $.set_style(aside_1, "", styles_1, {
                height: $.get(headerHeight) ? `calc(100dvh - ${$.get(headerHeight)}px)` : void 0
              });
              $.set_text(text, $.get(section).label);
            },
            [() => $.clsx($.get(frame).panel())]
          );
          $.append($$anchor3, aside_1);
        };
        $.if(node_11, ($$render) => {
          if (!$.get(compact) && $.get(section)) $$render(consequent_2);
        });
      }
      var node_14 = $.sibling(node_11, 2);
      $.element(node_14, () => $.get(rendersMain) ? "main" : "div", false, ($$element_1, $$anchor3) => {
        $.attribute_effect(
          $$element_1,
          ($0) => ({
            id: $.get(regionId),
            tabindex: $.get(regionId) ? -1 : void 0,
            class: $0,
            "data-sidebar-layout-region": "main"
          }),
          [() => $.get(frame).main()]
        );
        Stack($$anchor3, {
          get gap() {
            return gap();
          },
          children: ($$anchor4, $$slotProps) => {
            var fragment_7 = $.comment();
            var node_15 = $.first_child(fragment_7);
            $.snippet(node_15, () => $$props.children ?? $.noop);
            $.append($$anchor4, fragment_7);
          },
          $$slots: { default: true }
        });
      });
      var node_16 = $.sibling(node_14, 2);
      {
        var consequent_3 = ($$anchor3) => {
          var div_6 = root_6();
          var node_17 = $.child(div_6);
          BottomNavigation(node_17, {
            get label() {
              return navigationLabel();
            },
            get items() {
              return $.get(bottomItems);
            },
            get currentId() {
              return $.get(bottomCurrent);
            }
          });
          $.reset(div_6);
          $.bind_this(div_6, ($$value) => $.set(bottomElement, $$value), () => $.get(bottomElement));
          $.template_effect(($0) => $.set_class(div_6, 1, $0), [() => $.clsx($.get(frame).bottom())]);
          $.append($$anchor3, div_6);
        };
        $.if(node_16, ($$render) => {
          if (dockable()) $$render(consequent_3);
        });
      }
      var node_18 = $.sibling(node_16, 2);
      {
        var consequent_8 = ($$anchor3) => {
          {
            let $0 = $.derived(() => side() === "start" ? "left" : "right");
            let $1 = $.derived(() => $.get(frame).drawer());
            Drawer($$anchor3, {
              get id() {
                return menuId;
              },
              get side() {
                return $.get($0);
              },
              get title() {
                return $.get(menuTitle);
              },
              get onopenchange() {
                return $$props.onpanelopenchange;
              },
              get class() {
                return $.get($1);
              },
              "data-primary-navigation-drawer": true,
              get open() {
                return panelOpen();
              },
              set open($$value) {
                panelOpen($$value);
              },
              children: ($$anchor4, $$slotProps) => {
                var fragment_9 = $.comment();
                var node_19 = $.first_child(fragment_9);
                {
                  var consequent_7 = ($$anchor5) => {
                    var nav = root_8();
                    $.each(nav, 21, () => $.get(overflowItems), (item) => item.id, ($$anchor6, item) => {
                      const glyph = ($$anchor7) => {
                        var fragment_10 = $.comment();
                        var node_20 = $.first_child(fragment_10);
                        {
                          var consequent_4 = ($$anchor8) => {
                            Icon($$anchor8, {
                              get icon() {
                                return $.get(item).icon;
                              },
                              size: "md",
                              color: "current",
                              "aria-hidden": "true"
                            });
                          };
                          $.if(node_20, ($$render) => {
                            if ($.get(item).icon) $$render(consequent_4);
                          });
                        }
                        $.append($$anchor7, fragment_10);
                      };
                      const markers = ($$anchor7) => {
                        var fragment_12 = root_7();
                        var node_21 = $.first_child(fragment_12);
                        {
                          var consequent_5 = ($$anchor8) => {
                            {
                              let $02 = $.derived(() => $.get(item).badgeTone ?? "neutral");
                              Badge($$anchor8, {
                                get tone() {
                                  return $.get($02);
                                },
                                "aria-hidden": "true",
                                children: ($$anchor9, $$slotProps2) => {
                                  $.next();
                                  var text_2 = $.text();
                                  $.template_effect(($03) => $.set_text(text_2, $03), [() => navigationBadge($.get(item).badge)]);
                                  $.append($$anchor9, text_2);
                                },
                                $$slots: { default: true }
                              });
                            }
                          };
                          $.if(node_21, ($$render) => {
                            if ($.get(item).badge !== void 0) $$render(consequent_5);
                          });
                        }
                        var node_22 = $.sibling(node_21, 2);
                        {
                          var consequent_6 = ($$anchor8) => {
                            StatusIndicator($$anchor8, {
                              get label() {
                                return $.get(item).status.label;
                              },
                              get tone() {
                                return $.get(item).status.tone;
                              },
                              showLabel: false,
                              "aria-hidden": "true"
                            });
                          };
                          $.if(node_22, ($$render) => {
                            if ($.get(item).status) $$render(consequent_6);
                          });
                        }
                        $.append($$anchor7, fragment_12);
                      };
                      {
                        let $02 = $.derived(() => navigationMarkerLabel($.get(item), $.get(item).label));
                        let $12 = $.derived(() => $.get(item).id === $$props.currentId);
                        let $2 = $.derived(() => $.get(item).icon ? glyph : void 0);
                        NavItem($$anchor6, {
                          get label() {
                            return $.get(item).label;
                          },
                          get "aria-label"() {
                            return $.get($02);
                          },
                          get href() {
                            return $.get(item).href;
                          },
                          get current() {
                            return $.get($12);
                          },
                          get disabled() {
                            return $.get(item).disabled;
                          },
                          get icon() {
                            return $.get($2);
                          },
                          get trailing() {
                            return markers;
                          },
                          get "data-primary-overflow-item"() {
                            return $.get(item).id;
                          },
                          onclick: () => activate($.get(item))
                        });
                      }
                    });
                    $.reset(nav);
                    $.template_effect(
                      ($02) => {
                        $.set_attribute(nav, "aria-label", moreLabel());
                        $.set_class(nav, 1, $02);
                      },
                      [() => $.clsx($.get(frame).more())]
                    );
                    $.append($$anchor5, nav);
                  };
                  var alternate = ($$anchor5) => {
                    contextualMenu($$anchor5);
                  };
                  $.if(node_19, ($$render) => {
                    if ($.get(moreOpen)) $$render(consequent_7);
                    else $$render(alternate, -1);
                  });
                }
                $.append($$anchor4, fragment_9);
              },
              $$slots: { default: true }
            });
          }
        };
        $.if(node_18, ($$render) => {
          if ($.get(compact)) $$render(consequent_8);
        });
      }
      $.reset(div_2);
      $.bind_this(div_2, ($$value) => $.set(navigationElement, $$value), () => $.get(navigationElement));
      $.template_effect(
        ($0) => {
          $.set_class(div_4, 1, $0);
          styles = $.set_style(div_4, "", styles, {
            height: $.get(headerHeight) ? `calc(100dvh - ${$.get(headerHeight)}px)` : void 0
          });
        },
        [() => $.clsx($.get(frame).rail())]
      );
      $.append($$anchor2, div_2);
    };
    var alternate_2 = ($$anchor2) => {
      var div_7 = root_11();
      $.attribute_effect(
        div_7,
        ($0) => ({
          ...rest,
          "data-sidebar-layout": true,
          "data-side": side(),
          "data-sidebar-layout-mode": $.get(hasRail) ? "rail-panel" : "panel",
          "data-rail-open": $.get(hasRail) ? railOpen() : void 0,
          "data-panel-open": $.get(hasRail) ? panelOpen() : void 0,
          class: $0,
          [$.STYLE]: {
            "--_reddb-sidebar-rail-width": $.get(hasRail) && $.get(railWidth) ? `${$.get(railWidth)}px` : void 0
          }
        }),
        [() => $.get(slots).root({ class: $$props.class })]
      );
      var node_23 = $.child(div_7);
      {
        var consequent_11 = ($$anchor3) => {
          var fragment_18 = root_10();
          var node_24 = $.first_child(fragment_18);
          {
            var consequent_10 = ($$anchor4) => {
              railRegion($$anchor4);
            };
            $.if(node_24, ($$render) => {
              if ($.get(hasRail)) $$render(consequent_10);
            });
          }
          var node_25 = $.sibling(node_24, 2);
          drawerBackdrop(node_25);
          var node_26 = $.sibling(node_25, 2);
          sidebarRegion(node_26);
          var node_27 = $.sibling(node_26, 2);
          mainRegion(node_27);
          $.append($$anchor3, fragment_18);
        };
        var alternate_1 = ($$anchor3) => {
          var fragment_20 = root_10();
          var node_28 = $.first_child(fragment_20);
          mainRegion(node_28);
          var node_29 = $.sibling(node_28, 2);
          sidebarRegion(node_29);
          var node_30 = $.sibling(node_29, 2);
          drawerBackdrop(node_30);
          var node_31 = $.sibling(node_30, 2);
          {
            var consequent_12 = ($$anchor4) => {
              railRegion($$anchor4);
            };
            $.if(node_31, ($$render) => {
              if ($.get(hasRail)) $$render(consequent_12);
            });
          }
          $.append($$anchor3, fragment_20);
        };
        $.if(node_23, ($$render) => {
          if (side() === "start") $$render(consequent_11);
          else $$render(alternate_1, -1);
        });
      }
      $.reset(div_7);
      $.append($$anchor2, div_7);
    };
    $.if(node_7, ($$render) => {
      if ($$props.navigation) $$render(consequent_9);
      else $$render(alternate_2, -1);
    });
  }
  $.append($$anchor, fragment_5);
  $.pop();
}
$.delegate(["click"]);
export {
  SidebarLayout as default
};
