import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { untrack } from "svelte";
import { afterFormReset } from "./core/native-controls.js";
import Fieldset from "./Fieldset.svelte-component.js";
import Label from "./Label.svelte-component.js";
import { radioGroup } from "./radio-group.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "legend",
  "name",
  "options",
  "variant",
  "optionMedia",
  "value",
  "defaultValue",
  "ref",
  "onvaluechange",
  "required",
  "help",
  "error",
  "id",
  "class",
  "optionClass",
  "controlClass"
]);
var root = $.from_html(`<span> </span>`);
var root_1 = $.from_html(`<span data-choice-control=""><input/> <span aria-hidden="true" data-choice-box=""></span> <span aria-hidden="true" data-choice-mark=""></span></span> <span><!> <span> </span> <!></span>`, 1);
var root_2 = $.from_html(`<div data-radio-list=""></div>`);
function RadioGroup($$anchor, $$props) {
  const generatedId = $.props_id();
  $.push($$props, true);
  let variant = $.prop($$props, "variant", 3, "list"), value = $.prop($$props, "value", 15), ref = $.prop($$props, "ref", 15), required = $.prop($$props, "required", 3, false), rest = $.rest_props($$props, rest_excludes);
  const initial = untrack(() => value() ?? $$props.defaultValue);
  let local = $.state($.proxy(initial));
  const selected = $.derived(() => value() ?? $.get(local));
  let element = $.state(void 0);
  $.user_effect(() => {
    if (ref() !== $.get(element)) ref($.get(element));
  });
  $.user_effect(() => {
    $$props.form;
    return afterFormReset($.get(element)?.form, () => {
      value(initial);
      $.set(local, initial, true);
      $.get(element)?.querySelectorAll('input[type="radio"]').forEach((input) => {
        input.checked = input.value === initial;
      });
    });
  });
  const styles = $.derived(() => radioGroup({ variant: variant() }));
  const idPrefix = $.derived(() => $$props.id ?? `${generatedId}-option`);
  {
    const children = ($$anchor2, control = $.noop) => {
      var div = root_2();
      $.each(div, 23, () => $$props.options, (option) => option.value, ($$anchor3, option, index) => {
        const optionId = $.derived(() => `${$.get(idPrefix)}-${$.get(index)}`);
        {
          let $02 = $.derived(() => $.get(styles).option({ class: $$props.optionClass }));
          Label($$anchor3, {
            get class() {
              return $.get($02);
            },
            get for() {
              return $.get(optionId);
            },
            children: ($$anchor4, $$slotProps) => {
              var fragment_2 = root_1();
              var span = $.first_child(fragment_2);
              var input_1 = $.child(span);
              var event_handler = (event) => {
                $.set(local, event.currentTarget.value, true);
                value($.get(local));
                $$props.onvaluechange?.($.get(local));
              };
              $.attribute_effect(
                input_1,
                ($03, $1) => ({
                  ...control(),
                  "aria-labelledby": `${$.get(optionId)}-label`,
                  "aria-describedby": $03,
                  id: $.get(optionId),
                  type: "radio",
                  name: $$props.name,
                  value: $.get(option).value,
                  defaultChecked: initial === $.get(option).value,
                  checked: $.get(selected) === $.get(option).value,
                  form: $$props.form,
                  onchange: event_handler,
                  required: required(),
                  disabled: $.get(option).disabled,
                  class: $1
                }),
                [
                  () => [
                    control()["aria-describedby"],
                    $.get(option).description ? `${$.get(optionId)}-description` : void 0
                  ].filter(Boolean).join(" ") || void 0,
                  () => $.get(styles).control({ class: $$props.controlClass })
                ]
              );
              var span_1 = $.sibling(input_1, 2);
              var span_2 = $.sibling(span_1, 2);
              $.reset(span);
              var span_3 = $.sibling(span, 2);
              var node = $.child(span_3);
              $.snippet(node, () => $$props.optionMedia ?? $.noop, () => $.get(option));
              var span_4 = $.sibling(node, 2);
              var text = $.only_child(span_4, true);
              var node_1 = $.sibling(span_4, 2);
              {
                var consequent = ($$anchor5) => {
                  var span_5 = root();
                  var text_1 = $.only_child(span_5, true);
                  $.template_effect(
                    ($03) => {
                      $.set_attribute(span_5, "id", `${$.get(optionId)}-description`);
                      $.set_class(span_5, 1, $03);
                      $.set_text(text_1, $.get(option).description);
                    },
                    [() => $.clsx($.get(styles).description())]
                  );
                  $.append($$anchor5, span_5);
                };
                $.if(node_1, ($$render) => {
                  if ($.get(option).description) $$render(consequent);
                });
              }
              $.reset(span_3);
              $.template_effect(
                ($03, $1, $2, $3, $4) => {
                  $.set_class(span, 1, $03);
                  $.set_class(span_1, 1, $1);
                  $.set_class(span_2, 1, $2);
                  $.set_class(span_3, 1, $3);
                  $.set_attribute(span_4, "id", `${$.get(optionId)}-label`);
                  $.set_class(span_4, 1, $4);
                  $.set_text(text, $.get(option).label);
                },
                [
                  () => $.clsx($.get(styles).choice()),
                  () => $.clsx($.get(styles).box()),
                  () => $.clsx($.get(styles).dot()),
                  () => $.clsx($.get(styles).content()),
                  () => $.clsx($.get(styles).label())
                ]
              );
              $.append($$anchor4, fragment_2);
            },
            $$slots: { default: true }
          });
        }
      });
      $.reset(div);
      $.template_effect(
        ($02) => {
          $.set_class(div, 1, $02);
          $.set_attribute(div, "data-variant", variant());
        },
        [() => $.clsx($.get(styles).list())]
      );
      $.append($$anchor2, div);
    };
    let $0 = $.derived(() => $.get(styles).root({ class: $$props.class }));
    Fieldset($$anchor, $.spread_props(() => rest, {
      get legend() {
        return $$props.legend;
      },
      get help() {
        return $$props.help;
      },
      get error() {
        return $$props.error;
      },
      get class() {
        return $.get($0);
      },
      get ref() {
        return $.get(element);
      },
      set ref($$value) {
        $.set(element, $$value, true);
      },
      children,
      $$slots: { default: true }
    }));
  }
  $.pop();
}
export {
  RadioGroup as default
};
