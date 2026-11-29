import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { untrack } from "svelte";
import { afterFormReset, ratingStops } from "./core/native-controls.js";
import Fieldset from "./Fieldset.svelte-component.js";
import Label from "./Label.svelte-component.js";
import { rating } from "./rating.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "legend",
  "name",
  "value",
  "defaultValue",
  "ref",
  "onvaluechange",
  "max",
  "required",
  "help",
  "error",
  "id",
  "class",
  "optionClass",
  "controlClass",
  "markClass",
  "outputClass"
]);
var root = $.from_html(`<input/> <span data-rating-mark="" aria-hidden="true"> </span> <span class="sr-only"> </span>`, 1);
var root_1 = $.from_html(`<div data-rating-list=""></div> <output aria-live="polite"> </output>`, 1);
function Rating($$anchor, $$props) {
  const generatedId = $.props_id();
  $.push($$props, true);
  let value = $.prop($$props, "value", 15), defaultValue = $.prop($$props, "defaultValue", 3, 0), ref = $.prop($$props, "ref", 15), max = $.prop($$props, "max", 3, 5), required = $.prop($$props, "required", 3, false), rest = $.rest_props($$props, rest_excludes);
  const styles = rating();
  let element = $.state(void 0);
  let readout = $.state(void 0);
  const initial = untrack(() => value() ?? defaultValue());
  let local = $.state($.proxy(initial));
  const selected = $.derived(() => value() ?? $.get(local));
  const stops = $.derived(() => ratingStops(max()));
  const idPrefix = $.derived(() => $$props.id ?? `${generatedId}-rating`);
  $.user_effect(() => {
    if (ref() !== $.get(element)) ref($.get(element));
  });
  $.user_effect(() => {
    if ($.get(readout)) $.get(readout).value = `${$.get(selected)} of ${$.get(stops).length}`;
  });
  $.user_effect(() => {
    $$props.form;
    return afterFormReset($.get(element)?.form, () => {
      $.set(local, initial, true);
      value(initial);
      $.get(element)?.querySelectorAll('input[type="radio"]').forEach((input) => {
        input.checked = Number(input.value) === initial;
      });
    });
  });
  {
    const children = ($$anchor2, control = $.noop) => {
      var fragment_1 = root_1();
      var div = $.first_child(fragment_1);
      $.each(div, 21, () => $.get(stops), $.index, ($$anchor3, stop) => {
        const optionId = $.derived(() => `${$.get(idPrefix)}-${$.get(stop)}`);
        {
          let $02 = $.derived(() => styles.option({ class: $$props.optionClass }));
          Label($$anchor3, {
            get class() {
              return $.get($02);
            },
            get for() {
              return $.get(optionId);
            },
            children: ($$anchor4, $$slotProps) => {
              var fragment_3 = root();
              var input_1 = $.first_child(fragment_3);
              var event_handler = (event) => {
                $.set(local, Number(event.currentTarget.value), true);
                value($.get(local));
                $$props.onvaluechange?.(value());
              };
              $.attribute_effect(
                input_1,
                ($03) => ({
                  ...control(),
                  id: $.get(optionId),
                  type: "radio",
                  name: $$props.name,
                  value: $.get(stop),
                  defaultChecked: initial === $.get(stop),
                  checked: $.get(selected) === $.get(stop),
                  form: $$props.form,
                  onchange: event_handler,
                  required: required(),
                  class: $03
                }),
                [() => styles.control({ class: $$props.controlClass })]
              );
              var span = $.sibling(input_1, 2);
              var text = $.only_child(span, true);
              var span_1 = $.sibling(span, 2);
              var text_1 = $.only_child(span_1);
              $.template_effect(
                ($03) => {
                  $.set_class(span, 1, $03);
                  $.set_text(text, $.get(stop) <= $.get(selected) ? "\u2605" : "\u2606");
                  $.set_text(text_1, `${$.get(stop) ?? ""} of ${$.get(stops).length ?? ""}`);
                },
                [() => $.clsx(styles.mark({ class: $$props.markClass }))]
              );
              $.append($$anchor4, fragment_3);
            },
            $$slots: { default: true }
          });
        }
      });
      $.reset(div);
      var output = $.sibling(div, 2);
      var text_2 = $.only_child(output, true);
      $.bind_this(output, ($$value) => $.set(readout, $$value), () => $.get(readout));
      $.template_effect(
        ($02, $1, $2) => {
          $.set_class(div, 1, $02);
          $.set_class(output, 1, $1);
          $.set_text(text_2, $2);
        },
        [
          () => $.clsx(styles.list()),
          () => $.clsx(styles.output({ class: $$props.outputClass })),
          () => untrack(() => `${$.get(selected)} of ${$.get(stops).length}`)
        ]
      );
      $.append($$anchor2, fragment_1);
    };
    let $0 = $.derived(() => styles.root({ class: $$props.class }));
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
      "data-rating": true,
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
  Rating as default
};
