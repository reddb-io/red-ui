import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { ContextMenu as Bits } from "bits-ui";
import {
  portalAppearance,
  Button,
  Icon,
  dropdownMenuGroups,
  dropdownMenuItems
} from "@reddb-io/design-system/base";
import { contextMenu } from "./context-menu.variants.js";
var root = $.from_html(`<span data-menu-item-icon="" aria-hidden="true"><!></span>`);
var root_1 = $.from_html(`<!> `, 1);
var root_2 = $.from_html(`<a><!></a>`);
var root_3 = $.from_html(`<div><!></div>`);
var root_4 = $.from_html(`<!> <!>`, 1);
var root_5 = $.from_html(`<div><div></div></div>`);
function ContextMenu($$anchor, $$props) {
  const uid = $.props_id();
  $.push($$props, true);
  const row = ($$anchor2, item = $.noop) => {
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
        if ($.get(hasIcons)) $$render(consequent_1);
      });
    }
    var text = $.sibling(node);
    $.template_effect(() => $.set_text(text, ` ${item().label ?? ""}`));
    $.append($$anchor2, fragment);
  };
  let items = $.prop($$props, "items", 19, () => []), open = $.prop($$props, "open", 15, false), disabled = $.prop($$props, "disabled", 3, false), size = $.prop($$props, "size", 3, "md"), collisionPadding = $.prop($$props, "collisionPadding", 3, 8);
  const contentId = `${uid}-context-menu`;
  const groups = $.derived(() => dropdownMenuGroups(items()));
  const hasIcons = $.derived(() => dropdownMenuItems(items()).some((item) => item.icon !== void 0));
  const slots = $.derived(() => contextMenu({ size: size() }));
  function choose(item) {
    item.onselect?.();
  }
  function openFromKeyboard(event) {
    if (disabled() || !(event.key === "ContextMenu" || event.key === "F10" && event.shiftKey)) return;
    event.preventDefault();
    const target = event.currentTarget;
    const rect = target.getBoundingClientRect();
    target.dispatchEvent(new MouseEvent("contextmenu", {
      bubbles: true,
      cancelable: true,
      clientX: rect.left,
      clientY: rect.bottom
    }));
  }
  const portal = portalAppearance(() => open());
  var fragment_2 = $.comment();
  var node_2 = $.first_child(fragment_2);
  $.component(node_2, () => Bits.Root, ($$anchor2, Bits_Root) => {
    Bits_Root($$anchor2, {
      get onOpenChange() {
        return $$props.onopenchange;
      },
      get open() {
        return open();
      },
      set open($$value) {
        open($$value);
      },
      children: ($$anchor3, $$slotProps) => {
        var fragment_3 = root_4();
        var node_3 = $.first_child(fragment_3);
        {
          const child = ($$anchor4, $$arg0) => {
            let props = () => ($$arg0?.()).props;
            {
              let $0 = $.derived(() => disabled() ? -1 : 0);
              let $1 = $.derived(() => disabled() ? "true" : void 0);
              Button($$anchor4, $.spread_props(props, () => portal.anchor, {
                "data-context-menu-trigger": true,
                get tabindex() {
                  return $.get($0);
                },
                get "aria-label"() {
                  return $$props.triggerLabel;
                },
                "aria-haspopup": "menu",
                get "aria-expanded"() {
                  return open();
                },
                get "aria-controls"() {
                  return contentId;
                },
                get "aria-disabled"() {
                  return $.get($1);
                },
                variant: "secondary",
                get size() {
                  return size();
                },
                get class() {
                  return $$props.targetClass;
                },
                onkeydown: openFromKeyboard,
                children: ($$anchor5, $$slotProps2) => {
                  var fragment_5 = $.comment();
                  var node_4 = $.first_child(fragment_5);
                  {
                    var consequent_2 = ($$anchor6) => {
                      var fragment_6 = $.comment();
                      var node_5 = $.first_child(fragment_6);
                      $.snippet(node_5, () => $$props.children);
                      $.append($$anchor6, fragment_6);
                    };
                    var alternate = ($$anchor6) => {
                      var text_1 = $.text();
                      $.template_effect(() => $.set_text(text_1, $$props.triggerLabel));
                      $.append($$anchor6, text_1);
                    };
                    $.if(node_4, ($$render) => {
                      if ($$props.children) $$render(consequent_2);
                      else $$render(alternate, -1);
                    });
                  }
                  $.append($$anchor5, fragment_5);
                },
                $$slots: { default: true }
              }));
            }
          };
          $.component(node_3, () => Bits.Trigger, ($$anchor4, Bits_Trigger) => {
            Bits_Trigger($$anchor4, {
              get disabled() {
                return disabled();
              },
              child,
              $$slots: { child: true }
            });
          });
        }
        var node_6 = $.sibling(node_3, 2);
        $.component(node_6, () => Bits.Portal, ($$anchor4, Bits_Portal) => {
          Bits_Portal($$anchor4, {
            get to() {
              return portal.container;
            },
            children: ($$anchor5, $$slotProps2) => {
              var fragment_8 = $.comment();
              var node_7 = $.first_child(fragment_8);
              {
                const child = ($$anchor6, $$arg0) => {
                  let props = () => ($$arg0?.()).props;
                  let wrapperProps = () => ($$arg0?.()).wrapperProps;
                  var div = root_5();
                  $.attribute_effect(div, () => ({ ...wrapperProps(), ...portal.attributes }));
                  var div_1 = $.child(div);
                  $.attribute_effect(
                    div_1,
                    ($0) => ({
                      ...props(),
                      id: contentId,
                      "data-context-menu-surface": true,
                      "aria-label": $$props.contentLabel,
                      class: $0
                    }),
                    [() => $.get(slots).content({ class: $$props.class })]
                  );
                  $.each(div_1, 21, () => $.get(groups), $.index, ($$anchor7, group, index) => {
                    const headingId = $.derived(() => `${contentId}-group-${index}`);
                    var fragment_9 = root_4();
                    var node_8 = $.first_child(fragment_9);
                    {
                      var consequent_3 = ($$anchor8) => {
                        var fragment_10 = $.comment();
                        var node_9 = $.first_child(fragment_10);
                        {
                          let $0 = $.derived(() => $.get(slots).separator());
                          $.component(node_9, () => Bits.Separator, ($$anchor9, Bits_Separator) => {
                            Bits_Separator($$anchor9, {
                              get class() {
                                return $.get($0);
                              }
                            });
                          });
                        }
                        $.append($$anchor8, fragment_10);
                      };
                      $.if(node_8, ($$render) => {
                        if (index > 0) $$render(consequent_3);
                      });
                    }
                    var node_10 = $.sibling(node_8, 2);
                    {
                      let $0 = $.derived(() => $.get(slots).group());
                      let $1 = $.derived(() => $.get(group).heading === void 0 ? void 0 : $.get(headingId));
                      $.component(node_10, () => Bits.Group, ($$anchor8, Bits_Group) => {
                        Bits_Group($$anchor8, {
                          get class() {
                            return $.get($0);
                          },
                          get "aria-labelledby"() {
                            return $.get($1);
                          },
                          children: ($$anchor9, $$slotProps3) => {
                            var fragment_11 = root_4();
                            var node_11 = $.first_child(fragment_11);
                            {
                              var consequent_4 = ($$anchor10) => {
                                var fragment_12 = $.comment();
                                var node_12 = $.first_child(fragment_12);
                                {
                                  let $02 = $.derived(() => $.get(slots).heading());
                                  $.component(node_12, () => Bits.GroupHeading, ($$anchor11, Bits_GroupHeading) => {
                                    Bits_GroupHeading($$anchor11, {
                                      get id() {
                                        return $.get(headingId);
                                      },
                                      get class() {
                                        return $.get($02);
                                      },
                                      children: ($$anchor12, $$slotProps4) => {
                                        $.next();
                                        var text_2 = $.text();
                                        $.template_effect(() => $.set_text(text_2, $.get(group).heading));
                                        $.append($$anchor12, text_2);
                                      },
                                      $$slots: { default: true }
                                    });
                                  });
                                }
                                $.append($$anchor10, fragment_12);
                              };
                              $.if(node_11, ($$render) => {
                                if ($.get(group).heading !== void 0) $$render(consequent_4);
                              });
                            }
                            var node_13 = $.sibling(node_11, 2);
                            $.each(node_13, 17, () => $.get(group).items, (item) => item.id, ($$anchor10, item) => {
                              var fragment_14 = $.comment();
                              var node_14 = $.first_child(fragment_14);
                              {
                                const child2 = ($$anchor11, $$arg02) => {
                                  let itemProps = () => ($$arg02?.()).props;
                                  var fragment_15 = $.comment();
                                  var node_15 = $.first_child(fragment_15);
                                  {
                                    var consequent_5 = ($$anchor12) => {
                                      var a = root_2();
                                      $.attribute_effect(a, ($02) => ({ ...itemProps(), href: $.get(item).href, class: $02 }), [() => $.get(slots).item()]);
                                      var node_16 = $.child(a);
                                      row(node_16, () => $.get(item));
                                      $.reset(a);
                                      $.append($$anchor12, a);
                                    };
                                    var alternate_1 = ($$anchor12) => {
                                      var div_2 = root_3();
                                      $.attribute_effect(div_2, ($02) => ({ ...itemProps(), class: $02 }), [() => $.get(slots).item()]);
                                      var node_17 = $.child(div_2);
                                      row(node_17, () => $.get(item));
                                      $.reset(div_2);
                                      $.append($$anchor12, div_2);
                                    };
                                    $.if(node_15, ($$render) => {
                                      if ($.get(item).href !== void 0) $$render(consequent_5);
                                      else $$render(alternate_1, -1);
                                    });
                                  }
                                  $.append($$anchor11, fragment_15);
                                };
                                $.component(node_14, () => Bits.Item, ($$anchor11, Bits_Item) => {
                                  Bits_Item($$anchor11, {
                                    get disabled() {
                                      return $.get(item).disabled;
                                    },
                                    onSelect: () => choose($.get(item)),
                                    child: child2,
                                    $$slots: { child: true }
                                  });
                                });
                              }
                              $.append($$anchor10, fragment_14);
                            });
                            $.append($$anchor9, fragment_11);
                          },
                          $$slots: { default: true }
                        });
                      });
                    }
                    $.append($$anchor7, fragment_9);
                  });
                  $.reset(div_1);
                  $.reset(div);
                  $.append($$anchor6, div);
                };
                $.component(node_7, () => Bits.Content, ($$anchor6, Bits_Content) => {
                  Bits_Content($$anchor6, {
                    get id() {
                      return contentId;
                    },
                    avoidCollisions: true,
                    get collisionPadding() {
                      return collisionPadding();
                    },
                    loop: true,
                    child,
                    $$slots: { child: true }
                  });
                });
              }
              $.append($$anchor5, fragment_8);
            },
            $$slots: { default: true }
          });
        });
        $.append($$anchor3, fragment_3);
      },
      $$slots: { default: true }
    });
  });
  $.append($$anchor, fragment_2);
  $.pop();
}
export {
  ContextMenu as default
};
