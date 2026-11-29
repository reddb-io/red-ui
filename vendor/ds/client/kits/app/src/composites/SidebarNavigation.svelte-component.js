import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Badge, Icon, Indicator, StatusIndicator } from "@reddb-io/design-system/base";
import NavItem from "../primitives/NavItem.svelte-component.js";
import { navigationBadge, navigationItems, navigationMarkerLabel } from "./navigation.behavior.js";
import { sidebarNavigation } from "./sidebar-navigation.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "label",
  "items",
  "currentId",
  "toolbar",
  "toolbarLabel",
  "class"
]);
var root = $.from_html(`<div role="group" data-sidebar-toolbar=""><!></div>`);
var root_1 = $.from_html(`<!> <!>`, 1);
var root_2 = $.from_html(`<li><!></li>`);
var root_3 = $.from_html(`<nav><!> <ul></ul></nav>`);
function SidebarNavigation($$anchor, $$props) {
  $.push($$props, true);
  const toolbarLabel = $.prop($$props, "toolbarLabel", 3, "Sidebar actions"), rest = $.rest_props($$props, rest_excludes);
  const resolvedItems = $.derived(() => navigationItems($$props.items, $$props.currentId));
  const styles = $.derived(sidebarNavigation);
  var nav = root_3();
  $.attribute_effect(
    nav,
    ($0) => ({
      ...rest,
      "aria-label": $$props.label,
      "data-sidebar-navigation": true,
      class: $0
    }),
    [() => $.get(styles).root({ class: $$props.class })]
  );
  var node = $.child(nav);
  {
    var consequent = ($$anchor2) => {
      var div = root();
      var node_1 = $.child(div);
      $.snippet(node_1, () => $$props.toolbar);
      $.reset(div);
      $.template_effect(
        ($0) => {
          $.set_attribute(div, "aria-label", toolbarLabel());
          $.set_class(div, 1, $0);
        },
        [() => $.clsx($.get(styles).toolbar())]
      );
      $.append($$anchor2, div);
    };
    $.if(node, ($$render) => {
      if ($$props.toolbar) $$render(consequent);
    });
  }
  var ul = $.sibling(node, 2);
  $.each(ul, 21, () => $.get(resolvedItems), (item) => item.id, ($$anchor2, item) => {
    var li = root_2();
    {
      const glyph = ($$anchor3) => {
        var fragment = $.comment();
        var node_2 = $.first_child(fragment);
        {
          var consequent_3 = ($$anchor4) => {
            const destinationIcon = ($$anchor5) => {
              {
                let $0 = $.derived(() => $.get(item).current ? "foreground" : "ink-muted");
                Icon($$anchor5, {
                  get icon() {
                    return $.get(destinationGlyph);
                  },
                  size: "sm",
                  get color() {
                    return $.get($0);
                  },
                  "aria-hidden": "true"
                });
              }
            };
            const destinationGlyph = $.derived(() => $.get(item).icon);
            var fragment_2 = $.comment();
            var node_3 = $.first_child(fragment_2);
            {
              var consequent_2 = ($$anchor5) => {
                {
                  const marker = ($$anchor6) => {
                    var fragment_4 = $.comment();
                    var node_4 = $.first_child(fragment_4);
                    {
                      var consequent_1 = ($$anchor7) => {
                        StatusIndicator($$anchor7, {
                          get label() {
                            return $.get(item).status.label;
                          },
                          get tone() {
                            return $.get(item).status.tone;
                          },
                          showLabel: false
                        });
                      };
                      $.if(node_4, ($$render) => {
                        if ($.get(item).status) $$render(consequent_1);
                      });
                    }
                    $.append($$anchor6, fragment_4);
                  };
                  Indicator($$anchor5, {
                    position: "bottom-end",
                    marker,
                    children: ($$anchor6, $$slotProps) => {
                      destinationIcon($$anchor6);
                    },
                    $$slots: { marker: true, default: true }
                  });
                }
              };
              var alternate = ($$anchor5) => {
                destinationIcon($$anchor5);
              };
              $.if(node_3, ($$render) => {
                if ($.get(item).status) $$render(consequent_2);
                else $$render(alternate, -1);
              });
            }
            $.append($$anchor4, fragment_2);
          };
          $.if(node_2, ($$render) => {
            if ($.get(item).icon) $$render(consequent_3);
          });
        }
        $.append($$anchor3, fragment);
      };
      const markers = ($$anchor3) => {
        var fragment_8 = root_1();
        var node_5 = $.first_child(fragment_8);
        {
          var consequent_4 = ($$anchor4) => {
            StatusIndicator($$anchor4, {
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
          $.if(node_5, ($$render) => {
            if ($.get(item).status && !$.get(item).icon) $$render(consequent_4);
          });
        }
        var node_6 = $.sibling(node_5, 2);
        {
          var consequent_5 = ($$anchor4) => {
            {
              let $0 = $.derived(() => $.get(item).badgeTone ?? "neutral");
              Badge($$anchor4, {
                get tone() {
                  return $.get($0);
                },
                variant: "filled",
                "aria-hidden": "true",
                children: ($$anchor5, $$slotProps) => {
                  $.next();
                  var text = $.text();
                  $.template_effect(($02) => $.set_text(text, $02), [() => navigationBadge($.get(item).badge)]);
                  $.append($$anchor5, text);
                },
                $$slots: { default: true }
              });
            }
          };
          $.if(node_6, ($$render) => {
            if ($.get(item).badge !== void 0) $$render(consequent_5);
          });
        }
        $.append($$anchor3, fragment_8);
      };
      var node_7 = $.child(li);
      {
        let $0 = $.derived(() => navigationMarkerLabel($.get(item), $.get(item).label));
        let $1 = $.derived(() => $.get(styles).item());
        let $2 = $.derived(() => $.get(item).icon ? glyph : void 0);
        let $3 = $.derived(() => $.get(item).badge !== void 0 || $.get(item).status && !$.get(item).icon ? markers : void 0);
        NavItem(node_7, {
          get label() {
            return $.get(item).label;
          },
          get "aria-label"() {
            return $.get($0);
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
          },
          get trailing() {
            return $.get($3);
          }
        });
      }
      $.reset(li);
    }
    $.append($$anchor2, li);
  });
  $.reset(ul);
  $.reset(nav);
  $.template_effect(($0) => $.set_class(ul, 1, $0), [() => $.clsx($.get(styles).list())]);
  $.append($$anchor, nav);
  $.pop();
}
export {
  SidebarNavigation as default
};
