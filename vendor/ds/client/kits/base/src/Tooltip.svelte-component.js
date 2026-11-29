import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { portalAppearance } from "./portal-appearance.runes.js";
import { Tooltip as Bits } from "bits-ui";
import { button } from "./button.variants.js";
import { tooltip as tooltipAppearance } from "./tooltip.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "label",
  "content",
  "children",
  "child",
  "class",
  "onmouseenter",
  "onmouseleave"
]);
var root = $.from_html(`<button><!></button>`);
var root_1 = $.from_html(`<div><span> </span></div>`);
var root_2 = $.from_html(`<!> <!>`, 1);
var root_3 = $.from_html(`<span><!></span>`);
function Tooltip($$anchor, $$props) {
  const uid = $.props_id();
  $.push($$props, true);
  let rest = $.rest_props($$props, rest_excludes);
  const tooltipId = `${uid}-content`;
  let open = $.state(false);
  function handleMouseenter(event) {
    $$props.onmouseenter?.(event);
    $.set(open, true);
  }
  function handleMouseleave(event) {
    $$props.onmouseleave?.(event);
    $.set(open, false);
  }
  const portal = portalAppearance(() => $.get(open));
  var span = root_3();
  $.attribute_effect(span, () => ({
    ...portal.anchor,
    "data-tooltip-root": true,
    class: "relative inline-flex"
  }));
  var node = $.child(span);
  $.component(node, () => Bits.Provider, ($$anchor2, Bits_Provider) => {
    Bits_Provider($$anchor2, {
      delayDuration: 0,
      children: ($$anchor3, $$slotProps) => {
        var fragment = $.comment();
        var node_1 = $.first_child(fragment);
        {
          let $0 = $.derived(() => Boolean($$props.disabled));
          $.component(node_1, () => Bits.Root, ($$anchor4, Bits_Root) => {
            Bits_Root($$anchor4, {
              delayDuration: 0,
              get disabled() {
                return $.get($0);
              },
              get open() {
                return $.get(open);
              },
              set open($$value) {
                $.set(open, $$value, true);
              },
              children: ($$anchor5, $$slotProps2) => {
                var fragment_1 = root_2();
                var node_2 = $.first_child(fragment_1);
                {
                  const child = ($$anchor6, $$arg0) => {
                    let props = () => ($$arg0?.()).props;
                    var fragment_2 = $.comment();
                    var node_3 = $.first_child(fragment_2);
                    {
                      var consequent = ($$anchor7) => {
                        var fragment_3 = $.comment();
                        var node_4 = $.first_child(fragment_3);
                        {
                          let $03 = $.derived(() => ({ props: { ...props(), "data-tooltip-trigger": "" } }));
                          $.snippet(node_4, () => $$props.child, () => $.get($03));
                        }
                        $.append($$anchor7, fragment_3);
                      };
                      var alternate_1 = ($$anchor7) => {
                        var button_1 = root();
                        $.attribute_effect(
                          button_1,
                          ($03) => ({
                            ...props(),
                            type: "button",
                            "data-tooltip-trigger": true,
                            "aria-label": $$props.label,
                            class: $03
                          }),
                          [
                            () => button({ variant: "ghost", size: "sm", class: $$props.class })
                          ]
                        );
                        var node_5 = $.child(button_1);
                        {
                          var consequent_1 = ($$anchor8) => {
                            var fragment_4 = $.comment();
                            var node_6 = $.first_child(fragment_4);
                            $.snippet(node_6, () => $$props.children);
                            $.append($$anchor8, fragment_4);
                          };
                          var alternate = ($$anchor8) => {
                            var text = $.text();
                            $.template_effect(() => $.set_text(text, $$props.label));
                            $.append($$anchor8, text);
                          };
                          $.if(node_5, ($$render) => {
                            if ($$props.children) $$render(consequent_1);
                            else $$render(alternate, -1);
                          });
                        }
                        $.reset(button_1);
                        $.append($$anchor7, button_1);
                      };
                      $.if(node_3, ($$render) => {
                        if ($$props.child) $$render(consequent);
                        else $$render(alternate_1, -1);
                      });
                    }
                    $.append($$anchor6, fragment_2);
                  };
                  let $02 = $.derived(() => Boolean($$props.disabled));
                  $.component(node_2, () => Bits.Trigger, ($$anchor6, Bits_Trigger) => {
                    Bits_Trigger($$anchor6, $.spread_props(() => rest, {
                      get disabled() {
                        return $.get($02);
                      },
                      onmouseenter: handleMouseenter,
                      onmouseleave: handleMouseleave,
                      child,
                      $$slots: { child: true }
                    }));
                  });
                }
                var node_7 = $.sibling(node_2, 2);
                {
                  var consequent_2 = ($$anchor6) => {
                    var fragment_6 = $.comment();
                    var node_8 = $.first_child(fragment_6);
                    $.component(node_8, () => Bits.Portal, ($$anchor7, Bits_Portal) => {
                      Bits_Portal($$anchor7, {
                        get to() {
                          return portal.container;
                        },
                        children: ($$anchor8, $$slotProps3) => {
                          var fragment_7 = $.comment();
                          var node_9 = $.first_child(fragment_7);
                          {
                            const child = ($$anchor9, $$arg0) => {
                              let props = () => ($$arg0?.()).props;
                              let wrapperProps = () => ($$arg0?.()).wrapperProps;
                              var div = root_1();
                              $.attribute_effect(div, () => ({ ...wrapperProps(), ...portal.attributes }));
                              var span_1 = $.child(div);
                              $.attribute_effect(
                                span_1,
                                ($02) => ({
                                  ...props(),
                                  id: tooltipId,
                                  "data-tooltip-surface": true,
                                  role: "tooltip",
                                  class: $02
                                }),
                                [() => tooltipAppearance()]
                              );
                              var text_1 = $.only_child(span_1, true);
                              $.reset(div);
                              $.template_effect(() => $.set_text(text_1, $$props.content));
                              $.append($$anchor9, div);
                            };
                            $.component(node_9, () => Bits.Content, ($$anchor9, Bits_Content) => {
                              Bits_Content($$anchor9, {
                                get id() {
                                  return tooltipId;
                                },
                                side: "top",
                                align: "center",
                                sideOffset: 8,
                                avoidCollisions: true,
                                collisionPadding: 8,
                                child,
                                $$slots: { child: true }
                              });
                            });
                          }
                          $.append($$anchor8, fragment_7);
                        },
                        $$slots: { default: true }
                      });
                    });
                    $.append($$anchor6, fragment_6);
                  };
                  $.if(node_7, ($$render) => {
                    if ($.get(open)) $$render(consequent_2);
                  });
                }
                $.append($$anchor5, fragment_1);
              },
              $$slots: { default: true }
            });
          });
        }
        $.append($$anchor3, fragment);
      },
      $$slots: { default: true }
    });
  });
  $.reset(span);
  $.append($$anchor, span);
  $.pop();
}
export {
  Tooltip as default
};
