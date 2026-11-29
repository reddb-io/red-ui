import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Menubar as Bits } from "bits-ui";
import {
  portalAppearance,
  Button,
  Icon,
  dropdownMenuGroups,
  dropdownMenuItems
} from "@reddb-io/design-system/base";
import { menubar } from "./menubar.variants.js";
var root = $.from_html(`<span data-menu-item-icon="" aria-hidden="true"><!></span>`);
var root_1 = $.from_html(`<!> `, 1);
var root_2 = $.from_html(`<a><!></a>`);
var root_3 = $.from_html(`<div><!></div>`);
var root_4 = $.from_html(`<!> <!>`, 1);
var root_5 = $.from_html(`<div><div></div></div>`);
var root_6 = $.from_html(`<div></div>`);
function Menubar($$anchor, $$props) {
  const uid = $.props_id();
  $.push($$props, true);
  const row = ($$anchor2, item = $.noop, hasIcons = $.noop) => {
    var fragment = root_1();
    var node = $.first_child(fragment);
    {
      var consequent_1 = ($$anchor3) => {
        var span = root();
        var node_1 = $.child(span);
        {
          var consequent = ($$anchor4) => {
            Icon($$anchor4, {
              get icon() {
                return item().icon;
              },
              get size() {
                return size();
              },
              "aria-hidden": "true"
            });
          };
          $.if(node_1, ($$render) => {
            if (item().icon !== void 0) $$render(consequent);
          });
        }
        $.reset(span);
        $.template_effect(($0) => $.set_class(span, 1, $0), [() => $.clsx($.get(slots).icon())]);
        $.append($$anchor3, span);
      };
      $.if(node, ($$render) => {
        if (hasIcons()) $$render(consequent_1);
      });
    }
    var text = $.sibling(node);
    $.template_effect(() => $.set_text(text, ` ${item().label ?? ""}`));
    $.append($$anchor2, fragment);
  };
  let menus = $.prop($$props, "menus", 19, () => []), value = $.prop($$props, "value", 15, ""), size = $.prop($$props, "size", 3, "md"), loop = $.prop($$props, "loop", 3, true), sideOffset = $.prop($$props, "sideOffset", 3, 8), collisionPadding = $.prop($$props, "collisionPadding", 3, 8);
  const slots = $.derived(() => menubar({ size: size() }));
  function choose(item) {
    item.onselect?.();
  }
  const portal = portalAppearance(() => value() !== "");
  var fragment_2 = $.comment();
  var node_2 = $.first_child(fragment_2);
  {
    const child = ($$anchor2, $$arg0) => {
      let props = () => ($$arg0?.()).props;
      var div = root_6();
      $.attribute_effect(
        div,
        ($0) => ({
          ...props(),
          ...portal.anchor,
          "data-command-menubar": true,
          "aria-label": $$props.label,
          class: $0
        }),
        [() => $.get(slots).root({ class: $$props.class })]
      );
      $.each(div, 21, menus, (menu) => menu.id, ($$anchor3, menu) => {
        const contentId = $.derived(() => `${uid}-${$.get(menu).id}-menu`);
        const groups = $.derived(() => dropdownMenuGroups($.get(menu).items));
        const hasIcons = $.derived(() => dropdownMenuItems($.get(menu).items).some((item) => item.icon !== void 0));
        var fragment_3 = $.comment();
        var node_3 = $.first_child(fragment_3);
        $.component(node_3, () => Bits.Menu, ($$anchor4, Bits_Menu) => {
          Bits_Menu($$anchor4, {
            get value() {
              return $.get(menu).id;
            },
            children: ($$anchor5, $$slotProps) => {
              var fragment_4 = root_4();
              var node_4 = $.first_child(fragment_4);
              {
                const child2 = ($$anchor6, $$arg02) => {
                  let triggerProps = () => ($$arg02?.()).props;
                  Button($$anchor6, $.spread_props(triggerProps, {
                    "data-menubar-trigger": true,
                    variant: "ghost",
                    get size() {
                      return size();
                    },
                    children: ($$anchor7, $$slotProps2) => {
                      $.next();
                      var text_1 = $.text();
                      $.template_effect(() => $.set_text(text_1, $.get(menu).label));
                      $.append($$anchor7, text_1);
                    },
                    $$slots: { default: true }
                  }));
                };
                $.component(node_4, () => Bits.Trigger, ($$anchor6, Bits_Trigger) => {
                  Bits_Trigger($$anchor6, {
                    get disabled() {
                      return $.get(menu).disabled;
                    },
                    child: child2,
                    $$slots: { child: true }
                  });
                });
              }
              var node_5 = $.sibling(node_4, 2);
              $.component(node_5, () => Bits.Portal, ($$anchor6, Bits_Portal) => {
                Bits_Portal($$anchor6, {
                  get to() {
                    return portal.container;
                  },
                  children: ($$anchor7, $$slotProps2) => {
                    var fragment_7 = $.comment();
                    var node_6 = $.first_child(fragment_7);
                    {
                      const child2 = ($$anchor8, $$arg02) => {
                        let contentProps = () => ($$arg02?.()).props;
                        let wrapperProps = () => ($$arg02?.()).wrapperProps;
                        var div_1 = root_5();
                        $.attribute_effect(div_1, () => ({ ...wrapperProps(), ...portal.attributes }));
                        var div_2 = $.child(div_1);
                        $.attribute_effect(
                          div_2,
                          ($0) => ({
                            ...contentProps(),
                            id: $.get(contentId),
                            "data-menubar-surface": true,
                            "aria-label": `${$.get(menu).label} commands`,
                            class: $0
                          }),
                          [() => $.get(slots).content()]
                        );
                        $.each(div_2, 21, () => $.get(groups), $.index, ($$anchor9, group, index) => {
                          const headingId = $.derived(() => `${$.get(contentId)}-group-${index}`);
                          var fragment_8 = root_4();
                          var node_7 = $.first_child(fragment_8);
                          {
                            var consequent_2 = ($$anchor10) => {
                              var fragment_9 = $.comment();
                              var node_8 = $.first_child(fragment_9);
                              {
                                let $0 = $.derived(() => $.get(slots).separator());
                                $.component(node_8, () => Bits.Separator, ($$anchor11, Bits_Separator) => {
                                  Bits_Separator($$anchor11, {
                                    get class() {
                                      return $.get($0);
                                    }
                                  });
                                });
                              }
                              $.append($$anchor10, fragment_9);
                            };
                            $.if(node_7, ($$render) => {
                              if (index > 0) $$render(consequent_2);
                            });
                          }
                          var node_9 = $.sibling(node_7, 2);
                          {
                            let $0 = $.derived(() => $.get(slots).group());
                            let $1 = $.derived(() => $.get(group).heading === void 0 ? void 0 : $.get(headingId));
                            $.component(node_9, () => Bits.Group, ($$anchor10, Bits_Group) => {
                              Bits_Group($$anchor10, {
                                get class() {
                                  return $.get($0);
                                },
                                get "aria-labelledby"() {
                                  return $.get($1);
                                },
                                children: ($$anchor11, $$slotProps3) => {
                                  var fragment_10 = root_4();
                                  var node_10 = $.first_child(fragment_10);
                                  {
                                    var consequent_3 = ($$anchor12) => {
                                      var fragment_11 = $.comment();
                                      var node_11 = $.first_child(fragment_11);
                                      {
                                        let $02 = $.derived(() => $.get(slots).heading());
                                        $.component(node_11, () => Bits.GroupHeading, ($$anchor13, Bits_GroupHeading) => {
                                          Bits_GroupHeading($$anchor13, {
                                            get id() {
                                              return $.get(headingId);
                                            },
                                            get class() {
                                              return $.get($02);
                                            },
                                            children: ($$anchor14, $$slotProps4) => {
                                              $.next();
                                              var text_2 = $.text();
                                              $.template_effect(() => $.set_text(text_2, $.get(group).heading));
                                              $.append($$anchor14, text_2);
                                            },
                                            $$slots: { default: true }
                                          });
                                        });
                                      }
                                      $.append($$anchor12, fragment_11);
                                    };
                                    $.if(node_10, ($$render) => {
                                      if ($.get(group).heading !== void 0) $$render(consequent_3);
                                    });
                                  }
                                  var node_12 = $.sibling(node_10, 2);
                                  $.each(node_12, 17, () => $.get(group).items, (item) => item.id, ($$anchor12, item) => {
                                    var fragment_13 = $.comment();
                                    var node_13 = $.first_child(fragment_13);
                                    {
                                      const child3 = ($$anchor13, $$arg03) => {
                                        let itemProps = () => ($$arg03?.()).props;
                                        var fragment_14 = $.comment();
                                        var node_14 = $.first_child(fragment_14);
                                        {
                                          var consequent_4 = ($$anchor14) => {
                                            var a = root_2();
                                            $.attribute_effect(a, ($02) => ({ ...itemProps(), href: $.get(item).href, class: $02 }), [() => $.get(slots).item()]);
                                            var node_15 = $.child(a);
                                            row(node_15, () => $.get(item), () => $.get(hasIcons));
                                            $.reset(a);
                                            $.append($$anchor14, a);
                                          };
                                          var alternate = ($$anchor14) => {
                                            var div_3 = root_3();
                                            $.attribute_effect(div_3, ($02) => ({ ...itemProps(), class: $02 }), [() => $.get(slots).item()]);
                                            var node_16 = $.child(div_3);
                                            row(node_16, () => $.get(item), () => $.get(hasIcons));
                                            $.reset(div_3);
                                            $.append($$anchor14, div_3);
                                          };
                                          $.if(node_14, ($$render) => {
                                            if ($.get(item).href !== void 0) $$render(consequent_4);
                                            else $$render(alternate, -1);
                                          });
                                        }
                                        $.append($$anchor13, fragment_14);
                                      };
                                      $.component(node_13, () => Bits.Item, ($$anchor13, Bits_Item) => {
                                        Bits_Item($$anchor13, {
                                          get disabled() {
                                            return $.get(item).disabled;
                                          },
                                          onSelect: () => choose($.get(item)),
                                          child: child3,
                                          $$slots: { child: true }
                                        });
                                      });
                                    }
                                    $.append($$anchor12, fragment_13);
                                  });
                                  $.append($$anchor11, fragment_10);
                                },
                                $$slots: { default: true }
                              });
                            });
                          }
                          $.append($$anchor9, fragment_8);
                        });
                        $.reset(div_2);
                        $.reset(div_1);
                        $.append($$anchor8, div_1);
                      };
                      $.component(node_6, () => Bits.Content, ($$anchor8, Bits_Content) => {
                        Bits_Content($$anchor8, {
                          get id() {
                            return $.get(contentId);
                          },
                          get sideOffset() {
                            return sideOffset();
                          },
                          avoidCollisions: true,
                          get collisionPadding() {
                            return collisionPadding();
                          },
                          loop: true,
                          child: child2,
                          $$slots: { child: true }
                        });
                      });
                    }
                    $.append($$anchor7, fragment_7);
                  },
                  $$slots: { default: true }
                });
              });
              $.append($$anchor5, fragment_4);
            },
            $$slots: { default: true }
          });
        });
        $.append($$anchor3, fragment_3);
      });
      $.reset(div);
      $.append($$anchor2, div);
    };
    $.component(node_2, () => Bits.Root, ($$anchor2, Bits_Root) => {
      Bits_Root($$anchor2, {
        get onValueChange() {
          return $$props.onvaluechange;
        },
        get loop() {
          return loop();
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
  $.append($$anchor, fragment_2);
  $.pop();
}
export {
  Menubar as default
};
