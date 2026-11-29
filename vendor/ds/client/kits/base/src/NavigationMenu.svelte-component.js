import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { NavigationMenu as Bits } from "bits-ui";
import Button from "./Button.svelte-component.js";
import { isNavigationMenuSection } from "./navigation-menu.behavior.js";
import { navigationMenu } from "./navigation-menu.variants.js";
import { popover as popoverAppearance } from "./popover.variants.js";
import { quietControl } from "./quiet-control.variants.js";
var root = $.from_html(`<span> </span>`);
var root_1 = $.from_html(`<a><span> </span> <!></a>`);
var root_2 = $.from_html(`<li><!></li>`);
var root_3 = $.from_html(`<ul></ul>`);
var root_4 = $.from_html(`<li><a> <!></a></li>`);
var root_5 = $.from_html(`<ul hidden=""></ul>`);
var root_6 = $.from_html(`<!> <!> <!>`, 1);
var root_7 = $.from_html(`<a> </a>`);
var root_8 = $.from_html(`<nav><!></nav>`);
function NavigationMenu($$anchor, $$props) {
  $.push($$props, true);
  let items = $.prop($$props, "items", 19, () => []), value = $.prop($$props, "value", 15, ""), orientation = $.prop($$props, "orientation", 3, "horizontal"), size = $.prop($$props, "size", 3, "md"), delayDuration = $.prop($$props, "delayDuration", 3, 200), skipDelayDuration = $.prop($$props, "skipDelayDuration", 3, 300);
  const slots = $.derived(() => navigationMenu({ orientation: orientation(), size: size() }));
  function choose(link) {
    link.onselect?.();
  }
  var fragment = $.comment();
  var node = $.first_child(fragment);
  {
    const child = ($$anchor2, $$arg0) => {
      let rootProps = () => ($$arg0?.()).props;
      var nav = root_8();
      $.attribute_effect(
        nav,
        ($0) => ({
          ...rootProps(),
          "aria-label": $$props.label,
          "data-navigation-menu-root": true,
          class: $0
        }),
        [() => $.get(slots).root()]
      );
      var node_1 = $.child(nav);
      {
        let $0 = $.derived(() => $.get(slots).list());
        $.component(node_1, () => Bits.List, ($$anchor3, Bits_List) => {
          Bits_List($$anchor3, {
            get class() {
              return $.get($0);
            },
            children: ($$anchor4, $$slotProps) => {
              var fragment_1 = $.comment();
              var node_2 = $.first_child(fragment_1);
              $.each(node_2, 17, items, (item) => item.id, ($$anchor5, item) => {
                var fragment_2 = $.comment();
                var node_3 = $.first_child(fragment_2);
                $.component(node_3, () => Bits.Item, ($$anchor6, Bits_Item) => {
                  Bits_Item($$anchor6, {
                    get value() {
                      return $.get(item).id;
                    },
                    openOnHover: false,
                    children: ($$anchor7, $$slotProps2) => {
                      var fragment_3 = $.comment();
                      var node_4 = $.first_child(fragment_3);
                      {
                        var consequent_3 = ($$anchor8) => {
                          var fragment_4 = root_6();
                          var node_5 = $.first_child(fragment_4);
                          {
                            const child2 = ($$anchor9, $$arg02) => {
                              let props = () => ($$arg02?.()).props;
                              {
                                let $02 = $.derived(() => $.get(slots).control());
                                Button($$anchor9, $.spread_props(props, {
                                  "data-navigation-menu-control": true,
                                  "data-navigation-menu-trigger": true,
                                  variant: "ghost",
                                  get size() {
                                    return size();
                                  },
                                  get class() {
                                    return $.get($02);
                                  },
                                  children: ($$anchor10, $$slotProps3) => {
                                    $.next();
                                    var text = $.text();
                                    $.template_effect(() => $.set_text(text, $.get(item).label));
                                    $.append($$anchor10, text);
                                  },
                                  $$slots: { default: true }
                                }));
                              }
                            };
                            $.component(node_5, () => Bits.Trigger, ($$anchor9, Bits_Trigger) => {
                              Bits_Trigger($$anchor9, { child: child2, $$slots: { child: true } });
                            });
                          }
                          var node_6 = $.sibling(node_5, 2);
                          {
                            let $02 = $.derived(() => popoverAppearance({ class: $.get(slots).content({ class: $$props.class }) }));
                            $.component(node_6, () => Bits.Content, ($$anchor9, Bits_Content) => {
                              Bits_Content($$anchor9, {
                                "data-navigation-menu-surface": true,
                                get "aria-label"() {
                                  return $.get(item).label;
                                },
                                get class() {
                                  return $.get($02);
                                },
                                children: ($$anchor10, $$slotProps3) => {
                                  var ul = root_3();
                                  $.each(ul, 21, () => $.get(item).links, (link) => link.id, ($$anchor11, link) => {
                                    var li = root_2();
                                    var node_7 = $.child(li);
                                    {
                                      const child2 = ($$anchor12, $$arg02) => {
                                        let props = () => ($$arg02?.()).props;
                                        var a = root_1();
                                        $.attribute_effect(a, ($03) => ({ ...props(), href: $.get(link).href, class: $03 }), [
                                          () => quietControl({ ink: "foreground", class: $.get(slots).link() })
                                        ]);
                                        var span = $.child(a);
                                        var text_1 = $.only_child(span, true);
                                        var node_8 = $.sibling(span, 2);
                                        {
                                          var consequent = ($$anchor13) => {
                                            var span_1 = root();
                                            var text_2 = $.only_child(span_1, true);
                                            $.template_effect(
                                              ($03) => {
                                                $.set_class(span_1, 1, $03);
                                                $.set_text(text_2, $.get(link).description);
                                              },
                                              [() => $.clsx($.get(slots).description())]
                                            );
                                            $.append($$anchor13, span_1);
                                          };
                                          $.if(node_8, ($$render) => {
                                            if ($.get(link).description !== void 0) $$render(consequent);
                                          });
                                        }
                                        $.reset(a);
                                        $.template_effect(() => $.set_text(text_1, $.get(link).label));
                                        $.append($$anchor12, a);
                                      };
                                      $.component(node_7, () => Bits.Link, ($$anchor12, Bits_Link) => {
                                        Bits_Link($$anchor12, {
                                          get active() {
                                            return $.get(link).active;
                                          },
                                          onSelect: () => choose($.get(link)),
                                          child: child2,
                                          $$slots: { child: true }
                                        });
                                      });
                                    }
                                    $.reset(li);
                                    $.append($$anchor11, li);
                                  });
                                  $.reset(ul);
                                  $.template_effect(($03) => $.set_class(ul, 1, $03), [() => $.clsx($.get(slots).links())]);
                                  $.append($$anchor10, ul);
                                },
                                $$slots: { default: true }
                              });
                            });
                          }
                          var node_9 = $.sibling(node_6, 2);
                          {
                            var consequent_2 = ($$anchor9) => {
                              var ul_1 = root_5();
                              $.each(ul_1, 21, () => $.get(item).links, (link) => link.id, ($$anchor10, link) => {
                                var li_1 = root_4();
                                var a_1 = $.child(li_1);
                                var text_3 = $.child(a_1, true);
                                var node_10 = $.sibling(text_3);
                                {
                                  var consequent_1 = ($$anchor11) => {
                                    var span_2 = root();
                                    var text_4 = $.only_child(span_2);
                                    $.template_effect(() => $.set_text(text_4, `\u2014 ${$.get(link).description ?? ""}`));
                                    $.append($$anchor11, span_2);
                                  };
                                  $.if(node_10, ($$render) => {
                                    if ($.get(link).description !== void 0) $$render(consequent_1);
                                  });
                                }
                                $.reset(a_1);
                                $.reset(li_1);
                                $.template_effect(() => {
                                  $.set_attribute(a_1, "href", $.get(link).href);
                                  $.set_attribute(a_1, "aria-current", $.get(link).active ? "page" : void 0);
                                  $.set_text(text_3, $.get(link).label);
                                });
                                $.append($$anchor10, li_1);
                              });
                              $.reset(ul_1);
                              $.template_effect(() => $.set_attribute(ul_1, "data-navigation-menu-closed-links", $.get(item).id));
                              $.append($$anchor9, ul_1);
                            };
                            $.if(node_9, ($$render) => {
                              if (value() !== $.get(item).id) $$render(consequent_2);
                            });
                          }
                          $.append($$anchor8, fragment_4);
                        };
                        var d = $.derived(() => isNavigationMenuSection($.get(item)));
                        var alternate = ($$anchor8) => {
                          var fragment_7 = $.comment();
                          var node_11 = $.first_child(fragment_7);
                          {
                            const child2 = ($$anchor9, $$arg02) => {
                              let props = () => ($$arg02?.()).props;
                              var a_2 = root_7();
                              $.attribute_effect(
                                a_2,
                                ($02) => ({
                                  ...props(),
                                  href: $.get(item).href,
                                  "data-navigation-menu-control": true,
                                  "aria-current": $.get(item).active ? "page" : void 0,
                                  class: $02
                                }),
                                [
                                  () => quietControl({ ink: "foreground", class: $.get(slots).control() })
                                ]
                              );
                              var text_5 = $.only_child(a_2, true);
                              $.template_effect(() => $.set_text(text_5, $.get(item).label));
                              $.append($$anchor9, a_2);
                            };
                            $.component(node_11, () => Bits.Link, ($$anchor9, Bits_Link_1) => {
                              Bits_Link_1($$anchor9, {
                                get active() {
                                  return $.get(item).active;
                                },
                                onSelect: () => choose($.get(item)),
                                child: child2,
                                $$slots: { child: true }
                              });
                            });
                          }
                          $.append($$anchor8, fragment_7);
                        };
                        $.if(node_4, ($$render) => {
                          if ($.get(d)) $$render(consequent_3);
                          else $$render(alternate, -1);
                        });
                      }
                      $.append($$anchor7, fragment_3);
                    },
                    $$slots: { default: true }
                  });
                });
                $.append($$anchor5, fragment_2);
              });
              $.append($$anchor4, fragment_1);
            },
            $$slots: { default: true }
          });
        });
      }
      $.reset(nav);
      $.append($$anchor2, nav);
    };
    $.component(node, () => Bits.Root, ($$anchor2, Bits_Root) => {
      Bits_Root($$anchor2, {
        get onValueChange() {
          return $$props.onvaluechange;
        },
        get orientation() {
          return orientation();
        },
        get delayDuration() {
          return delayDuration();
        },
        get skipDelayDuration() {
          return skipDelayDuration();
        },
        get value() {
          return value();
        },
        set value($$value) {
          value($$value);
        },
        child,
        $$slots: { child: true }
      });
    });
  }
  $.append($$anchor, fragment);
  $.pop();
}
export {
  NavigationMenu as default
};
