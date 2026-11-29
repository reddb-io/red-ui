import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { portalAppearance } from "./portal-appearance.runes.js";
import { DropdownMenu as Bits } from "bits-ui";
import Button from "./Button.svelte-component.js";
import Icon from "./Icon.svelte-component.js";
import Kbd from "./Kbd.svelte-component.js";
import { dropdownMenuGroups, dropdownMenuItems } from "./dropdown-menu.behavior.js";
import { dropdownMenu } from "./dropdown-menu.variants.js";
import { popover as popoverAppearance } from "./popover.variants.js";
var root = $.from_html(`<span data-menu-item-icon="" aria-hidden="true"><!></span>`);
var root_1 = $.from_html(`<span><!></span>`);
var root_2 = $.from_html(`<!> <span> </span> <!>`, 1);
var root_3 = $.from_html(`<div></div>`);
var root_4 = $.from_html(`<div> </div>`);
var root_5 = $.from_html(`<a><!></a>`);
var root_6 = $.from_html(`<div><!></div>`);
var root_7 = $.from_html(`<!> <!>`, 1);
var root_8 = $.from_html(`<div><div></div></div>`);
function DropdownMenu($$anchor, $$props) {
  const uid = $.props_id();
  $.push($$props, true);
  const row = ($$anchor2, item = $.noop) => {
    var fragment = root_2();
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
    var span_1 = $.sibling(node, 2);
    var text = $.only_child(span_1, true);
    var node_2 = $.sibling(span_1, 2);
    {
      var consequent_2 = ($$anchor3) => {
        var span_2 = root_1();
        var node_3 = $.child(span_2);
        Kbd(node_3, {
          get keys() {
            return item().shortcut;
          },
          size: "sm"
        });
        $.reset(span_2);
        $.template_effect(($0) => $.set_class(span_2, 1, $0), [() => $.clsx($.get(slots).shortcut())]);
        $.append($$anchor3, span_2);
      };
      $.if(node_2, ($$render) => {
        if (item().shortcut !== void 0) $$render(consequent_2);
      });
    }
    $.template_effect(
      ($0) => {
        $.set_class(span_1, 1, $0);
        $.set_text(text, item().label);
      },
      [() => $.clsx($.get(slots).label())]
    );
    $.append($$anchor2, fragment);
  };
  let items = $.prop($$props, "items", 19, () => []), open = $.prop($$props, "open", 15, false), variant = $.prop($$props, "variant", 3, "secondary"), size = $.prop($$props, "size", 3, "md"), side = $.prop($$props, "side", 3, "bottom"), align = $.prop($$props, "align", 3, "start"), sideOffset = $.prop($$props, "sideOffset", 3, 8), collisionPadding = $.prop($$props, "collisionPadding", 3, 8);
  const contentId = `${uid}-menu`;
  const groups = $.derived(() => dropdownMenuGroups(items()));
  const hasIcons = $.derived(() => dropdownMenuItems(items()).some((item) => item.icon !== void 0));
  const slots = $.derived(() => dropdownMenu({ size: size() }));
  function choose(item) {
    item.onselect?.();
  }
  const portal = portalAppearance(() => open());
  var fragment_2 = $.comment();
  var node_4 = $.first_child(fragment_2);
  $.component(node_4, () => Bits.Root, ($$anchor2, Bits_Root) => {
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
        var fragment_3 = root_7();
        var node_5 = $.first_child(fragment_3);
        {
          const child = ($$anchor4, $$arg0) => {
            let props = () => ($$arg0?.()).props;
            Button($$anchor4, $.spread_props(props, () => portal.anchor, {
              "data-dropdown-menu-trigger": true,
              get "aria-label"() {
                return $$props.triggerLabel;
              },
              get variant() {
                return variant();
              },
              get size() {
                return size();
              },
              children: ($$anchor5, $$slotProps2) => {
                var fragment_5 = $.comment();
                var node_6 = $.first_child(fragment_5);
                {
                  var consequent_3 = ($$anchor6) => {
                    var fragment_6 = $.comment();
                    var node_7 = $.first_child(fragment_6);
                    $.snippet(node_7, () => $$props.trigger);
                    $.append($$anchor6, fragment_6);
                  };
                  var alternate = ($$anchor6) => {
                    var text_1 = $.text();
                    $.template_effect(() => $.set_text(text_1, $$props.triggerLabel));
                    $.append($$anchor6, text_1);
                  };
                  $.if(node_6, ($$render) => {
                    if ($$props.trigger) $$render(consequent_3);
                    else $$render(alternate, -1);
                  });
                }
                $.append($$anchor5, fragment_5);
              },
              $$slots: { default: true }
            }));
          };
          $.component(node_5, () => Bits.Trigger, ($$anchor4, Bits_Trigger) => {
            Bits_Trigger($$anchor4, { child, $$slots: { child: true } });
          });
        }
        var node_8 = $.sibling(node_5, 2);
        $.component(node_8, () => Bits.Portal, ($$anchor4, Bits_Portal) => {
          Bits_Portal($$anchor4, {
            get to() {
              return portal.container;
            },
            children: ($$anchor5, $$slotProps2) => {
              var fragment_8 = $.comment();
              var node_9 = $.first_child(fragment_8);
              {
                const child = ($$anchor6, $$arg0) => {
                  let props = () => ($$arg0?.()).props;
                  let wrapperProps = () => ($$arg0?.()).wrapperProps;
                  var div = root_8();
                  $.attribute_effect(div, () => ({ ...wrapperProps(), ...portal.attributes }));
                  var div_1 = $.child(div);
                  $.attribute_effect(
                    div_1,
                    ($0) => ({
                      ...props(),
                      id: contentId,
                      "data-dropdown-menu-surface": true,
                      "data-collision-padding": collisionPadding(),
                      "aria-label": $$props.contentLabel,
                      class: $0
                    }),
                    [
                      () => popoverAppearance({ class: $.get(slots).content({ class: $$props.class }) })
                    ]
                  );
                  $.each(div_1, 21, () => $.get(groups), $.index, ($$anchor7, group, index) => {
                    const headingId = $.derived(() => `${contentId}-group-${index}`);
                    var fragment_9 = root_7();
                    var node_10 = $.first_child(fragment_9);
                    {
                      var consequent_4 = ($$anchor8) => {
                        var fragment_10 = $.comment();
                        var node_11 = $.first_child(fragment_10);
                        {
                          const child2 = ($$anchor9, $$arg02) => {
                            let separatorProps = () => ($$arg02?.()).props;
                            var div_2 = root_3();
                            $.attribute_effect(
                              div_2,
                              ($0) => ({
                                ...separatorProps(),
                                role: "separator",
                                "aria-orientation": "horizontal",
                                class: $0,
                                "data-dropdown-menu-separator": true
                              }),
                              [() => $.get(slots).separator()]
                            );
                            $.append($$anchor9, div_2);
                          };
                          $.component(node_11, () => Bits.Separator, ($$anchor9, Bits_Separator) => {
                            Bits_Separator($$anchor9, { child: child2, $$slots: { child: true } });
                          });
                        }
                        $.append($$anchor8, fragment_10);
                      };
                      $.if(node_10, ($$render) => {
                        if (index > 0) $$render(consequent_4);
                      });
                    }
                    var node_12 = $.sibling(node_10, 2);
                    {
                      let $0 = $.derived(() => $.get(slots).group());
                      let $1 = $.derived(() => $.get(group).heading === void 0 ? void 0 : $.get(headingId));
                      $.component(node_12, () => Bits.Group, ($$anchor8, Bits_Group) => {
                        Bits_Group($$anchor8, {
                          get class() {
                            return $.get($0);
                          },
                          get "aria-labelledby"() {
                            return $.get($1);
                          },
                          children: ($$anchor9, $$slotProps3) => {
                            var fragment_11 = root_7();
                            var node_13 = $.first_child(fragment_11);
                            {
                              var consequent_5 = ($$anchor10) => {
                                var fragment_12 = $.comment();
                                var node_14 = $.first_child(fragment_12);
                                {
                                  const child2 = ($$anchor11, $$arg02) => {
                                    let headingProps = () => ($$arg02?.()).props;
                                    var div_3 = root_4();
                                    $.attribute_effect(
                                      div_3,
                                      ($02) => ({
                                        ...headingProps(),
                                        id: $.get(headingId),
                                        role: "presentation",
                                        class: $02,
                                        "data-dropdown-menu-group-heading": true
                                      }),
                                      [() => $.get(slots).heading()]
                                    );
                                    var text_2 = $.only_child(div_3, true);
                                    $.template_effect(() => $.set_text(text_2, $.get(group).heading));
                                    $.append($$anchor11, div_3);
                                  };
                                  $.component(node_14, () => Bits.GroupHeading, ($$anchor11, Bits_GroupHeading) => {
                                    Bits_GroupHeading($$anchor11, { child: child2, $$slots: { child: true } });
                                  });
                                }
                                $.append($$anchor10, fragment_12);
                              };
                              $.if(node_13, ($$render) => {
                                if ($.get(group).heading !== void 0) $$render(consequent_5);
                              });
                            }
                            var node_15 = $.sibling(node_13, 2);
                            $.each(node_15, 17, () => $.get(group).items, (item) => item.id, ($$anchor10, item) => {
                              var fragment_13 = $.comment();
                              var node_16 = $.first_child(fragment_13);
                              {
                                const child2 = ($$anchor11, $$arg02) => {
                                  let itemProps = () => ($$arg02?.()).props;
                                  var fragment_14 = $.comment();
                                  var node_17 = $.first_child(fragment_14);
                                  {
                                    var consequent_6 = ($$anchor12) => {
                                      var a = root_5();
                                      $.attribute_effect(a, ($02) => ({ ...itemProps(), href: $.get(item).href, class: $02 }), [() => $.get(slots).item()]);
                                      var node_18 = $.child(a);
                                      row(node_18, () => $.get(item));
                                      $.reset(a);
                                      $.append($$anchor12, a);
                                    };
                                    var alternate_1 = ($$anchor12) => {
                                      var div_4 = root_6();
                                      $.attribute_effect(div_4, ($02) => ({ ...itemProps(), class: $02 }), [() => $.get(slots).item()]);
                                      var node_19 = $.child(div_4);
                                      row(node_19, () => $.get(item));
                                      $.reset(div_4);
                                      $.append($$anchor12, div_4);
                                    };
                                    $.if(node_17, ($$render) => {
                                      if ($.get(item).href !== void 0) $$render(consequent_6);
                                      else $$render(alternate_1, -1);
                                    });
                                  }
                                  $.append($$anchor11, fragment_14);
                                };
                                $.component(node_16, () => Bits.Item, ($$anchor11, Bits_Item) => {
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
                              $.append($$anchor10, fragment_13);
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
                $.component(node_9, () => Bits.Content, ($$anchor6, Bits_Content) => {
                  Bits_Content($$anchor6, {
                    get id() {
                      return contentId;
                    },
                    get side() {
                      return side();
                    },
                    get align() {
                      return align();
                    },
                    get sideOffset() {
                      return sideOffset();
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
  DropdownMenu as default
};
