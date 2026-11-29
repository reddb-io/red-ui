import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Badge, Icon, Indicator, StatusIndicator } from "@reddb-io/design-system/base";
import NavItem from "../primitives/NavItem.svelte-component.js";
import { bottomNavigation } from "./bottom-navigation.variants.js";
import { navigationBadge, navigationItems, navigationMarkerLabel } from "./navigation.behavior.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "label",
  "items",
  "currentId",
  "class"
]);
var root = $.from_html(`<span aria-hidden="true"> </span>`);
var root_1 = $.from_html(`<span><!></span>`);
var root_2 = $.from_html(`<li><!></li>`);
var root_3 = $.from_html(`<nav><ul></ul></nav>`);
function BottomNavigation($$anchor, $$props) {
  $.push($$props, true);
  const rest = $.rest_props($$props, rest_excludes);
  const resolvedItems = $.derived(() => navigationItems($$props.items, $$props.currentId));
  const styles = $.derived(bottomNavigation);
  var nav = root_3();
  $.attribute_effect(
    nav,
    ($0) => ({
      ...rest,
      "aria-label": $$props.label,
      "data-bottom-navigation": true,
      class: $0
    }),
    [() => $.get(styles).root({ class: $$props.class })]
  );
  var ul = $.child(nav);
  $.each(ul, 21, () => $.get(resolvedItems), (item) => item.id, ($$anchor2, item) => {
    var li = root_2();
    {
      const face = ($$anchor3) => {
        var fragment = $.comment();
        var node = $.first_child(fragment);
        {
          var consequent = ($$anchor4) => {
            {
              let $0 = $.derived(() => $.get(item).current ? "foreground" : "ink-muted");
              Icon($$anchor4, {
                get icon() {
                  return $.get(item).icon;
                },
                size: "md",
                get color() {
                  return $.get($0);
                },
                "aria-hidden": "true"
              });
            }
          };
          var consequent_1 = ($$anchor4) => {
            var span = root();
            var text = $.only_child(span, true);
            $.template_effect(() => $.set_text(text, $.get(item).fallback));
            $.append($$anchor4, span);
          };
          $.if(node, ($$render) => {
            if ($.get(item).icon) $$render(consequent);
            else if ($.get(item).fallback) $$render(consequent_1, 1);
          });
        }
        $.append($$anchor3, fragment);
      };
      const glyph = ($$anchor3) => {
        var span_1 = root_1();
        var node_1 = $.child(span_1);
        {
          const marker = ($$anchor4) => {
            var fragment_2 = $.comment();
            var node_2 = $.first_child(fragment_2);
            {
              var consequent_2 = ($$anchor5) => {
                {
                  let $0 = $.derived(() => $.get(item).badgeTone ?? "neutral");
                  let $1 = $.derived(() => $.get(styles).badge());
                  Badge($$anchor5, {
                    get tone() {
                      return $.get($0);
                    },
                    variant: "filled",
                    get class() {
                      return $.get($1);
                    },
                    "aria-hidden": "true",
                    children: ($$anchor6, $$slotProps) => {
                      $.next();
                      var text_1 = $.text();
                      $.template_effect(($02) => $.set_text(text_1, $02), [() => navigationBadge($.get(item).badge)]);
                      $.append($$anchor6, text_1);
                    },
                    $$slots: { default: true }
                  });
                }
              };
              $.if(node_2, ($$render) => {
                if ($.get(item).badge !== void 0) $$render(consequent_2);
              });
            }
            $.append($$anchor4, fragment_2);
          };
          Indicator(node_1, {
            class: "size-full items-center justify-center",
            marker,
            children: ($$anchor4, $$slotProps) => {
              {
                const marker2 = ($$anchor5) => {
                  var fragment_6 = $.comment();
                  var node_3 = $.first_child(fragment_6);
                  {
                    var consequent_3 = ($$anchor6) => {
                      StatusIndicator($$anchor6, {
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
                    $.if(node_3, ($$render) => {
                      if ($.get(item).status) $$render(consequent_3);
                    });
                  }
                  $.append($$anchor5, fragment_6);
                };
                Indicator($$anchor4, {
                  position: "bottom-end",
                  class: "size-full items-center justify-center",
                  marker: marker2,
                  children: ($$anchor5, $$slotProps2) => {
                    face($$anchor5);
                  },
                  $$slots: { marker: true, default: true }
                });
              }
            },
            $$slots: { marker: true, default: true }
          });
        }
        $.reset(span_1);
        $.template_effect(($0) => $.set_class(span_1, 1, $0), [() => $.clsx($.get(styles).face())]);
        $.append($$anchor3, span_1);
      };
      var node_4 = $.child(li);
      {
        let $0 = $.derived(() => navigationMarkerLabel($.get(item), $.get(item).label));
        let $1 = $.derived(() => $.get(styles).item());
        let $2 = $.derived(() => $.get(item).icon || $.get(item).fallback || $.get(item).badge !== void 0 || $.get(item).status ? glyph : void 0);
        NavItem(node_4, {
          get label() {
            return $.get(item).label;
          },
          get "aria-label"() {
            return $.get($0);
          },
          get "aria-expanded"() {
            return $.get(item).expanded;
          },
          get "aria-controls"() {
            return $.get(item).controls;
          },
          get href() {
            return $.get(item).href;
          },
          get current() {
            return $.get(item).current;
          },
          get disabled() {
            return $.get(item).disabled;
          },
          get "data-navigation-item"() {
            return $.get(item).id;
          },
          get class() {
            return $.get($1);
          },
          get onclick() {
            return $.get(item).onselect;
          },
          get icon() {
            return $.get($2);
          }
        });
      }
      $.reset(li);
    }
    $.template_effect(($0) => $.set_class(li, 1, $0), [() => $.clsx($.get(styles).entry())]);
    $.append($$anchor2, li);
  });
  $.reset(ul);
  $.reset(nav);
  $.template_effect(($0) => $.set_class(ul, 1, $0), [() => $.clsx($.get(styles).list())]);
  $.append($$anchor, nav);
  $.pop();
}
export {
  BottomNavigation as default
};
