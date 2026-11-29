import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { portalAppearance } from "./portal-appearance.runes.js";
import { Combobox as Bits } from "bits-ui";
import Field from "./Field.svelte-component.js";
import { input } from "./input.variants.js";
import { combobox } from "./combobox.variants.js";
import { popover } from "./popover.variants.js";
var root = $.from_html(`<span aria-hidden="true">\u2713</span> <span class="sr-only">Selected</span>`, 1);
var root_1 = $.from_html(`<span class="min-w-0 break-words"> </span> <!>`, 1);
var root_2 = $.from_html(`<span data-combobox-empty="">No matching options</span>`);
var root_3 = $.from_html(`<div data-combobox=""><!></div> <!>`, 1);
function Combobox($$anchor, $$props) {
  $.push($$props, true);
  let value = $.prop($$props, "value", 15, ""), inputValue = $.prop($$props, "inputValue", 31, () => $.proxy($$props.options.find((option) => option.value === value())?.label ?? "")), required = $.prop($$props, "required", 3, false), disabled = $.prop($$props, "disabled", 3, false), open = $.prop($$props, "open", 15, false), controlSize = $.prop($$props, "controlSize", 3, "md");
  const styles = $.derived(() => combobox({ size: controlSize() }));
  const normalizedInput = $.derived(() => inputValue().trim().toLocaleLowerCase());
  const filteredOptions = $.derived(() => $.get(normalizedInput) === "" ? $$props.options : $$props.options.filter((option) => option.label.toLocaleLowerCase().includes($.get(normalizedInput))));
  function handleInput(event) {
    inputValue(event.currentTarget.value);
    $$props.oninputvaluechange?.(inputValue());
  }
  function handleValueChange(nextValue) {
    value(nextValue);
    inputValue($$props.options.find((option) => option.value === nextValue)?.label ?? "");
    $$props.onvaluechange?.(nextValue);
    $$props.oninputvaluechange?.(inputValue());
  }
  const portal = portalAppearance(() => open());
  {
    const children = ($$anchor2, control = $.noop) => {
      var fragment_1 = $.comment();
      var node = $.first_child(fragment_1);
      {
        let $02 = $.derived(() => [...$$props.options]);
        $.component(node, () => Bits.Root, ($$anchor3, Bits_Root) => {
          Bits_Root($$anchor3, {
            type: "single",
            get items() {
              return $.get($02);
            },
            get name() {
              return $$props.name;
            },
            get required() {
              return required();
            },
            get disabled() {
              return disabled();
            },
            get inputValue() {
              return inputValue();
            },
            onValueChange: handleValueChange,
            get onOpenChange() {
              return $$props.onopenchange;
            },
            get value() {
              return value();
            },
            set value($$value) {
              value($$value);
            },
            get open() {
              return open();
            },
            set open($$value) {
              open($$value);
            },
            children: ($$anchor4, $$slotProps) => {
              var fragment_2 = root_3();
              var div = $.first_child(fragment_2);
              var node_1 = $.child(div);
              {
                let $03 = $.derived(() => input({
                  size: controlSize(),
                  class: $.get(styles).input({ class: $$props.inputClass })
                }));
                $.component(node_1, () => Bits.Input, ($$anchor5, Bits_Input) => {
                  Bits_Input($$anchor5, $.spread_props(() => portal.anchor, control, {
                    get placeholder() {
                      return $$props.placeholder;
                    },
                    oninput: handleInput,
                    get class() {
                      return $.get($03);
                    }
                  }));
                });
              }
              $.reset(div);
              var node_2 = $.sibling(div, 2);
              $.component(node_2, () => Bits.Portal, ($$anchor5, Bits_Portal) => {
                Bits_Portal($$anchor5, {
                  get to() {
                    return portal.container;
                  },
                  children: ($$anchor6, $$slotProps2) => {
                    var fragment_3 = $.comment();
                    var node_3 = $.first_child(fragment_3);
                    {
                      let $03 = $.derived(() => popover({
                        class: $.get(styles).content({ class: $$props.contentClass })
                      }));
                      $.component(node_3, () => Bits.Content, ($$anchor7, Bits_Content) => {
                        Bits_Content($$anchor7, $.spread_props({ sideOffset: 8, collisionPadding: 8, avoidCollisions: true }, () => portal.attributes, {
                          "data-combobox-surface": true,
                          "data-avoid-collisions": "true",
                          get class() {
                            return $.get($03);
                          },
                          children: ($$anchor8, $$slotProps3) => {
                            var fragment_4 = $.comment();
                            var node_4 = $.first_child(fragment_4);
                            $.component(node_4, () => Bits.Viewport, ($$anchor9, Bits_Viewport) => {
                              Bits_Viewport($$anchor9, {
                                children: ($$anchor10, $$slotProps4) => {
                                  var fragment_5 = $.comment();
                                  var node_5 = $.first_child(fragment_5);
                                  $.each(
                                    node_5,
                                    17,
                                    () => $.get(filteredOptions),
                                    (option) => option.value,
                                    ($$anchor11, option) => {
                                      var fragment_6 = $.comment();
                                      var node_6 = $.first_child(fragment_6);
                                      {
                                        let $04 = $.derived(() => $.get(styles).item({ class: $$props.itemClass }));
                                        $.component(node_6, () => Bits.Item, ($$anchor12, Bits_Item) => {
                                          Bits_Item($$anchor12, {
                                            get value() {
                                              return $.get(option).value;
                                            },
                                            get label() {
                                              return $.get(option).label;
                                            },
                                            get disabled() {
                                              return $.get(option).disabled;
                                            },
                                            get class() {
                                              return $.get($04);
                                            },
                                            children: ($$anchor13, $$slotProps5) => {
                                              var fragment_7 = root_1();
                                              var span = $.first_child(fragment_7);
                                              var text = $.only_child(span, true);
                                              var node_7 = $.sibling(span, 2);
                                              {
                                                var consequent = ($$anchor14) => {
                                                  var fragment_8 = root();
                                                  var span_1 = $.first_child(fragment_8);
                                                  $.next(2);
                                                  $.template_effect(($05) => $.set_class(span_1, 1, $05), [() => $.clsx($.get(styles).indicator())]);
                                                  $.append($$anchor14, fragment_8);
                                                };
                                                $.if(node_7, ($$render) => {
                                                  if ($.get(option).value === value()) $$render(consequent);
                                                });
                                              }
                                              $.template_effect(() => $.set_text(text, $.get(option).label));
                                              $.append($$anchor13, fragment_7);
                                            },
                                            $$slots: { default: true }
                                          });
                                        });
                                      }
                                      $.append($$anchor11, fragment_6);
                                    },
                                    ($$anchor11) => {
                                      var span_2 = root_2();
                                      $.template_effect(($04) => $.set_class(span_2, 1, $04), [() => $.clsx($.get(styles).empty())]);
                                      $.append($$anchor11, span_2);
                                    }
                                  );
                                  $.append($$anchor10, fragment_5);
                                },
                                $$slots: { default: true }
                              });
                            });
                            $.append($$anchor8, fragment_4);
                          },
                          $$slots: { default: true }
                        }));
                      });
                    }
                    $.append($$anchor6, fragment_3);
                  },
                  $$slots: { default: true }
                });
              });
              $.template_effect(($03) => $.set_class(div, 1, $03), [() => $.clsx($.get(styles).control())]);
              $.append($$anchor4, fragment_2);
            },
            $$slots: { default: true }
          });
        });
      }
      $.append($$anchor2, fragment_1);
    };
    let $0 = $.derived(() => $.get(styles).root({ class: $$props.class }));
    Field($$anchor, {
      get label() {
        return $$props.label;
      },
      get help() {
        return $$props.help;
      },
      get error() {
        return $$props.error;
      },
      get required() {
        return required();
      },
      get class() {
        return $.get($0);
      },
      children,
      $$slots: { default: true }
    });
  }
  $.pop();
}
export {
  Combobox as default
};
