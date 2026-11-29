import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { untrack } from "svelte";
import { Accordion as Bits } from "bits-ui";
import Button from "./Button.svelte-component.js";
import { warnDeprecated } from "./deprecation.js";
import { sanitizeCollapsibleStyle } from "./collapsible.style.js";
import { accordion } from "./accordion.variants.js";
var root = $.from_html(`<span data-accordion-label=""> </span> <span aria-hidden="true">\u2304</span>`, 1);
var root_1 = $.from_html(`<div><!></div>`);
var root_2 = $.from_html(`<!> <!>`, 1);
function Accordion($$anchor, $$props) {
  const uid = $.props_id();
  $.push($$props, true);
  let value = $.prop($$props, "value", 15), expanded = $.prop($$props, "expanded", 15), multiple = $.prop($$props, "multiple", 3, false), disabled = $.prop($$props, "disabled", 3, false);
  const styles = accordion();
  const aliased = untrack(() => value() === void 0 && expanded() !== void 0);
  const current = $.derived(() => (aliased ? expanded() : value()) ?? []);
  function update(next) {
    const normalized = multiple() ? next : next.slice(-1);
    if (aliased) expanded(normalized);
    else value(normalized);
    $$props.onvaluechange?.(normalized);
    $$props.onchange?.(normalized);
  }
  $.user_effect(() => {
    if (aliased) warnDeprecated("Accordion", "expanded", "value (bind:value)");
    if ($$props.onchange) warnDeprecated("Accordion", "onchange", "onvaluechange");
  });
  var fragment = $.comment();
  var node = $.first_child(fragment);
  {
    let $0 = $.derived(() => styles.root({ class: $$props.class }));
    $.component(node, () => Bits.Root, ($$anchor2, Bits_Root) => {
      Bits_Root($$anchor2, {
        type: "multiple",
        get value() {
          return $.get(current);
        },
        onValueChange: update,
        get disabled() {
          return disabled();
        },
        loop: true,
        "data-accordion": true,
        get "aria-label"() {
          return $$props.label;
        },
        get class() {
          return $.get($0);
        },
        children: ($$anchor3, $$slotProps) => {
          var fragment_1 = $.comment();
          var node_1 = $.first_child(fragment_1);
          $.each(node_1, 19, () => $$props.items, (item) => item.value, ($$anchor4, item, index) => {
            const triggerId = $.derived(() => `${uid}-${$.get(index)}-trigger`);
            const contentId = $.derived(() => `${uid}-${$.get(index)}-content`);
            var fragment_2 = $.comment();
            var node_2 = $.first_child(fragment_2);
            {
              let $02 = $.derived(() => styles.item());
              $.component(node_2, () => Bits.Item, ($$anchor5, Bits_Item) => {
                Bits_Item($$anchor5, {
                  get value() {
                    return $.get(item).value;
                  },
                  get disabled() {
                    return $.get(item).disabled;
                  },
                  get class() {
                    return $.get($02);
                  },
                  children: ($$anchor6, $$slotProps2) => {
                    var fragment_3 = root_2();
                    var node_3 = $.first_child(fragment_3);
                    {
                      let $03 = $.derived(() => styles.header());
                      $.component(node_3, () => Bits.Header, ($$anchor7, Bits_Header) => {
                        Bits_Header($$anchor7, {
                          get class() {
                            return $.get($03);
                          },
                          children: ($$anchor8, $$slotProps3) => {
                            var fragment_4 = $.comment();
                            var node_4 = $.first_child(fragment_4);
                            {
                              const child = ($$anchor9, $$arg0) => {
                                let props = () => ($$arg0?.()).props;
                                {
                                  let $04 = $.derived(() => styles.trigger({ class: $$props.triggerClass }));
                                  Button($$anchor9, $.spread_props(props, {
                                    get id() {
                                      return $.get(triggerId);
                                    },
                                    get "aria-controls"() {
                                      return $.get(contentId);
                                    },
                                    variant: "ghost",
                                    size: "sm",
                                    get class() {
                                      return $.get($04);
                                    },
                                    children: ($$anchor10, $$slotProps4) => {
                                      var fragment_6 = root();
                                      var span = $.first_child(fragment_6);
                                      var text = $.only_child(span, true);
                                      var span_1 = $.sibling(span, 2);
                                      $.template_effect(
                                        ($05, $1) => {
                                          $.set_class(span, 1, $05);
                                          $.set_text(text, $.get(item).label);
                                          $.set_class(span_1, 1, $1);
                                        },
                                        [
                                          () => $.clsx(styles.label()),
                                          () => $.clsx(styles.indicator())
                                        ]
                                      );
                                      $.append($$anchor10, fragment_6);
                                    },
                                    $$slots: { default: true }
                                  }));
                                }
                              };
                              $.component(node_4, () => Bits.Trigger, ($$anchor9, Bits_Trigger) => {
                                Bits_Trigger($$anchor9, { child, $$slots: { child: true } });
                              });
                            }
                            $.append($$anchor8, fragment_4);
                          },
                          $$slots: { default: true }
                        });
                      });
                    }
                    var node_5 = $.sibling(node_3, 2);
                    {
                      const child = ($$anchor7, $$arg0) => {
                        let props = () => ($$arg0?.()).props;
                        var div = root_1();
                        $.attribute_effect(
                          div,
                          ($03, $1) => ({
                            ...props(),
                            style: $03,
                            id: $.get(contentId),
                            role: "region",
                            "aria-labelledby": $.get(triggerId),
                            class: $1
                          }),
                          [
                            () => sanitizeCollapsibleStyle(props().style),
                            () => styles.content({ class: $$props.contentClass })
                          ]
                        );
                        var node_6 = $.child(div);
                        $.snippet(node_6, () => $$props.children ?? $.noop, () => ({ value: $.get(item).value }));
                        $.reset(div);
                        $.append($$anchor7, div);
                      };
                      $.component(node_5, () => Bits.Content, ($$anchor7, Bits_Content) => {
                        Bits_Content($$anchor7, { child, $$slots: { child: true } });
                      });
                    }
                    $.append($$anchor6, fragment_3);
                  },
                  $$slots: { default: true }
                });
              });
            }
            $.append($$anchor4, fragment_2);
          });
          $.append($$anchor3, fragment_1);
        },
        $$slots: { default: true }
      });
    });
  }
  $.append($$anchor, fragment);
  $.pop();
}
export {
  Accordion as default
};
