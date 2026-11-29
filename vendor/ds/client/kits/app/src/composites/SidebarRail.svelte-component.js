import "svelte/internal/disclose-version";
import { face, nameOf } from "../core/sidebar-rail.js";
import * as $ from "svelte/internal/client";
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
import { warnDeprecated } from "@reddb-io/design-system/base";
import { sidebarRail } from "./sidebar-rail.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "label",
  "items",
  "currentId",
  "selectedId",
  "onselect",
  "top",
  "bottom",
  "showLabels",
  "itemSize",
  "iconSize",
  "itemGap",
  "labelGap",
  "railWidth",
  "railPadding",
  "labelSize",
  "style",
  "class"
]);
var root = $.from_html(`<span aria-hidden="true" data-sidebar-rail-glyph=""> </span>`);
var root_1 = $.from_html(`<span data-sidebar-rail-label=""> </span>`);
var root_2 = $.from_html(`<!> <span data-sidebar-rail-face=""><!></span>`, 1);
var root_3 = $.from_html(`<li class="w-full"><!> <!></li>`);
var root_4 = $.from_html(`<nav><div data-sidebar-rail-region="top"><!></div> <div data-sidebar-rail-region="middle"><ul data-sidebar-rail-items=""></ul></div> <div data-sidebar-rail-region="bottom"><!></div></nav>`);
function SidebarRail($$anchor, $$props) {
  $.push($$props, true);
  let showLabels = $.prop($$props, "showLabels", 3, false), rest = $.rest_props($$props, rest_excludes);
  const currentId = $.derived(() => $$props.currentId ?? $$props.selectedId);
  $.user_effect(() => {
    if ($$props.selectedId !== void 0) warnDeprecated("SidebarRail", "selectedId", "currentId");
  });
  function initialFocusIndex() {
    const selected = $$props.items.findIndex((item) => item.id === $.get(currentId) && !item.disabled);
    if (selected >= 0) return selected;
    const first = $$props.items.findIndex((item) => !item.disabled);
    return Math.max(first, 0);
  }
  let focusIndex = $.state($.proxy(initialFocusIndex()));
  const sizing = $.derived(() => sidebarRailSizing(
    {
      itemSize: $$props.itemSize,
      iconSize: $$props.iconSize,
      itemGap: $$props.itemGap,
      labelGap: $$props.labelGap,
      railWidth: $$props.railWidth,
      railPadding: $$props.railPadding,
      labelSize: $$props.labelSize
    },
    showLabels()
  ));
  const styles = $.derived(() => sidebarRail({ labelled: showLabels() }));
  $.user_effect(() => {
    if ($$props.items[$.get(focusIndex)] && !$$props.items[$.get(focusIndex)]?.disabled) return;
    $.set(focusIndex, initialFocusIndex(), true);
  });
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
    $.set(focusIndex, Number(control.dataset.sidebarRailIndex), true);
    control.focus();
  }
  function rememberFocusedControl(event) {
    if (!(event.target instanceof HTMLElement) || !event.target.dataset.sidebarRailItem) {
      return;
    }
    $.set(focusIndex, Number(event.target.dataset.sidebarRailIndex), true);
  }
  var nav = root_4();
  $.attribute_effect(
    nav,
    ($0, $1) => ({
      ...rest,
      "aria-label": $$props.label,
      "data-sidebar-rail": true,
      style: $0,
      "data-sidebar-rail-labels": showLabels() ? "" : void 0,
      class: $1,
      onkeydown: focusControl,
      onfocusin: rememberFocusedControl
    }),
    [
      () => [$$props.style, sidebarRailStyle($.get(sizing).root)].filter(Boolean).join(";") || void 0,
      () => $.get(styles).root({ class: $$props.class })
    ]
  );
  var div = $.child(nav);
  var node = $.child(div);
  $.snippet(node, () => $$props.top ?? $.noop);
  $.reset(div);
  var div_1 = $.sibling(div, 2);
  var ul = $.child(div_1);
  $.each(ul, 23, () => $$props.items, (item) => item.id, ($$anchor2, item, index) => {
    var li = root_3();
    {
      const itemFace = ($$anchor3) => {
        var fragment = $.comment();
        var node_1 = $.first_child(fragment);
        {
          var consequent = ($$anchor4) => {
            {
              let $0 = $.derived(() => sidebarRailStyle($.get(sizing).glyph));
              Icon($$anchor4, {
                get icon() {
                  return $.get(item).icon;
                },
                size: "md",
                "aria-hidden": "true",
                "data-sidebar-rail-glyph": true,
                get style() {
                  return $.get($0);
                }
              });
            }
          };
          var alternate = ($$anchor4) => {
            var span = root();
            var text = $.only_child(span, true);
            $.template_effect(
              ($0, $1, $2) => {
                $.set_class(span, 1, $0);
                $.set_style(span, $1);
                $.set_text(text, $2);
              },
              [
                () => $.clsx($.get(styles).fallback()),
                () => sidebarRailStyle($.get(sizing).label),
                () => face($.get(item))
              ]
            );
            $.append($$anchor4, span);
          };
          $.if(node_1, ($$render) => {
            if ($.get(item).icon) $$render(consequent);
            else $$render(alternate, -1);
          });
        }
        $.append($$anchor3, fragment);
      };
      var node_2 = $.child(li);
      {
        var consequent_1 = ($$anchor3) => {
          {
            let $0 = $.derived(() => $.get(styles).divider());
            Divider($$anchor3, {
              "data-sidebar-rail-divider": true,
              get class() {
                return $.get($0);
              }
            });
          }
        };
        $.if(node_2, ($$render) => {
          if ($.get(item).separatorBefore && $.get(index) > 0) $$render(consequent_1);
        });
      }
      var node_3 = $.sibling(node_2, 2);
      {
        const child = ($$anchor3, $$arg0) => {
          let props = () => ($$arg0?.()).props;
          {
            let $02 = $.derived(() => navigationMarkerLabel($.get(item), nameOf($.get(item), showLabels())));
            let $1 = $.derived(() => !$.get(item).disabled && $.get(index) === $.get(focusIndex) ? 0 : -1);
            let $2 = $.derived(() => $.get(item).href ? void 0 : $.get(item).id === $.get(currentId));
            let $3 = $.derived(() => $.get(item).href && $.get(item).id === $.get(currentId) ? "page" : void 0);
            let $4 = $.derived(() => $.get(styles).item());
            let $5 = $.derived(() => [props().style, sidebarRailStyle($.get(sizing).item)].filter(Boolean).join(";") || void 0);
            Button($$anchor3, $.spread_props(props, {
              variant: "ghost",
              get href() {
                return $.get(item).href;
              },
              get "aria-label"() {
                return $.get($02);
              },
              get disabled() {
                return $.get(item).disabled;
              },
              get tabindex() {
                return $.get($1);
              },
              get "aria-pressed"() {
                return $.get($2);
              },
              get "aria-current"() {
                return $.get($3);
              },
              get "aria-expanded"() {
                return $.get(item).expanded;
              },
              get "aria-controls"() {
                return $.get(item).controls;
              },
              get "data-sidebar-rail-item"() {
                return $.get(item).id;
              },
              get "data-sidebar-rail-index"() {
                return $.get(index);
              },
              get class() {
                return $.get($4);
              },
              get style() {
                return $.get($5);
              },
              onclick: () => $$props.onselect?.($.get(item).id),
              children: ($$anchor4, $$slotProps) => {
                var fragment_4 = root_2();
                var node_4 = $.first_child(fragment_4);
                {
                  var consequent_2 = ($$anchor5) => {
                    var span_1 = root_1();
                    var text_1 = $.only_child(span_1, true);
                    $.template_effect(
                      ($03, $12) => {
                        $.set_class(span_1, 1, $03);
                        $.set_style(span_1, $12);
                        $.set_text(text_1, $.get(item).label);
                      },
                      [
                        () => $.clsx($.get(styles).label()),
                        () => sidebarRailStyle($.get(sizing).label)
                      ]
                    );
                    $.append($$anchor5, span_1);
                  };
                  $.if(node_4, ($$render) => {
                    if (showLabels()) $$render(consequent_2);
                  });
                }
                var span_2 = $.sibling(node_4, 2);
                var node_5 = $.child(span_2);
                {
                  var consequent_5 = ($$anchor5) => {
                    {
                      const marker = ($$anchor6) => {
                        var fragment_6 = $.comment();
                        var node_6 = $.first_child(fragment_6);
                        {
                          var consequent_3 = ($$anchor7) => {
                            {
                              let $04 = $.derived(() => $.get(item).badgeTone ?? "neutral");
                              let $12 = $.derived(() => $.get(styles).badge());
                              Badge($$anchor7, {
                                get tone() {
                                  return $.get($04);
                                },
                                variant: "filled",
                                get class() {
                                  return $.get($12);
                                },
                                "aria-hidden": "true",
                                children: ($$anchor8, $$slotProps2) => {
                                  $.next();
                                  var text_2 = $.text();
                                  $.template_effect(($05) => $.set_text(text_2, $05), [() => navigationBadge($.get(item).badge)]);
                                  $.append($$anchor8, text_2);
                                },
                                $$slots: { default: true }
                              });
                            }
                          };
                          $.if(node_6, ($$render) => {
                            if ($.get(item).badge !== void 0) $$render(consequent_3);
                          });
                        }
                        $.append($$anchor6, fragment_6);
                      };
                      let $03 = $.derived(() => $.get(styles).badgeAnchor());
                      Indicator($$anchor5, {
                        get class() {
                          return $.get($03);
                        },
                        marker,
                        children: ($$anchor6, $$slotProps2) => {
                          {
                            const marker2 = ($$anchor7) => {
                              var fragment_10 = $.comment();
                              var node_7 = $.first_child(fragment_10);
                              {
                                var consequent_4 = ($$anchor8) => {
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
                                $.if(node_7, ($$render) => {
                                  if ($.get(item).status) $$render(consequent_4);
                                });
                              }
                              $.append($$anchor7, fragment_10);
                            };
                            let $04 = $.derived(() => $.get(styles).statusAnchor());
                            Indicator($$anchor6, {
                              position: "bottom-end",
                              get class() {
                                return $.get($04);
                              },
                              marker: marker2,
                              children: ($$anchor7, $$slotProps3) => {
                                itemFace($$anchor7);
                              },
                              $$slots: { marker: true, default: true }
                            });
                          }
                        },
                        $$slots: { marker: true, default: true }
                      });
                    }
                  };
                  var alternate_1 = ($$anchor5) => {
                    itemFace($$anchor5);
                  };
                  $.if(node_5, ($$render) => {
                    if ($.get(item).badge !== void 0 || $.get(item).status) $$render(consequent_5);
                    else $$render(alternate_1, -1);
                  });
                }
                $.reset(span_2);
                $.template_effect(
                  ($03, $12) => {
                    $.set_class(span_2, 1, $03);
                    $.set_style(span_2, $12);
                  },
                  [
                    () => $.clsx($.get(styles).face()),
                    () => sidebarRailStyle($.get(sizing).face)
                  ]
                );
                $.append($$anchor4, fragment_4);
              },
              $$slots: { default: true }
            }));
          }
        };
        let $0 = $.derived(() => navigationMarkerLabel($.get(item), $.get(item).label));
        Tooltip(node_3, {
          get content() {
            return $.get($0);
          },
          get disabled() {
            return $.get(item).disabled;
          },
          child,
          $$slots: { child: true }
        });
      }
      $.reset(li);
    }
    $.append($$anchor2, li);
  });
  $.reset(ul);
  $.reset(div_1);
  var div_2 = $.sibling(div_1, 2);
  var node_8 = $.child(div_2);
  $.snippet(node_8, () => $$props.bottom ?? $.noop);
  $.reset(div_2);
  $.reset(nav);
  $.template_effect(
    ($0, $1, $2, $3, $4, $5, $6) => {
      $.set_class(div, 1, $0);
      $.set_style(div, $1);
      $.set_class(div_1, 1, $2);
      $.set_class(ul, 1, $3);
      $.set_style(ul, $4);
      $.set_class(div_2, 1, $5);
      $.set_style(div_2, $6);
    },
    [
      () => $.clsx($.get(styles).region()),
      () => sidebarRailStyle($.get(sizing).list),
      () => $.clsx($.get(styles).region({ class: $.get(styles).middle() })),
      () => $.clsx($.get(styles).list()),
      () => sidebarRailStyle($.get(sizing).list),
      () => $.clsx($.get(styles).region()),
      () => sidebarRailStyle($.get(sizing).list)
    ]
  );
  $.append($$anchor, nav);
  $.pop();
}
export {
  SidebarRail as default
};
