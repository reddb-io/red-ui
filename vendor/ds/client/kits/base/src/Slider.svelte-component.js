import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { untrack } from "svelte";
import Field from "./Field.svelte-component.js";
import { slider } from "./slider.variants.js";
import { rangeValue } from "./core/slider.js";
import { afterFormReset, associatedForm } from "./core/native-controls.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "label",
  "help",
  "error",
  "required",
  "id",
  "value",
  "defaultValue",
  "onvaluechange",
  "min",
  "max",
  "step",
  "formatValue",
  "class",
  "fieldClass",
  "outputClass",
  "ref",
  "oninput"
]);
var root = $.from_html(`<input/> <output aria-live="polite"> </output>`, 1);
var root_1 = $.from_html(`<div data-slider=""><!></div>`);
function Slider($$anchor, $$props) {
  $.push($$props, true);
  let required = $.prop($$props, "required", 3, false), value = $.prop($$props, "value", 15), defaultValue = $.prop($$props, "defaultValue", 3, 0), min = $.prop($$props, "min", 3, 0), max = $.prop($$props, "max", 3, 100), step = $.prop($$props, "step", 3, 1), ref = $.prop($$props, "ref", 15), rest = $.rest_props($$props, rest_excludes);
  let input = $.state(void 0);
  $.user_effect(() => {
    if (ref() !== $.get(input)) ref($.get(input));
  });
  const initial = untrack(() => rangeValue(value() ?? defaultValue(), min(), max(), step()));
  let local = $.state($.proxy(initial));
  const current = $.derived(() => rangeValue(value() ?? $.get(local), min(), max(), step()));
  const styles = slider();
  const formatted = $.derived(() => $$props.formatValue ? $$props.formatValue($.get(current)) : String($.get(current)));
  $.user_effect(() => {
    if ($.get(input) && $.get(input).valueAsNumber !== $.get(current)) $.get(input).value = String($.get(current));
  });
  $.user_effect(() => {
    return afterFormReset(associatedForm($.get(input), $$props.form), () => {
      $.set(local, initial, true);
      value(initial);
      if ($.get(input)) $.get(input).value = String(rangeValue(initial, min(), max(), step()));
    });
  });
  var div = root_1();
  var node = $.child(div);
  {
    const children = ($$anchor2, control = $.noop) => {
      var fragment = root();
      var input_1 = $.first_child(fragment);
      var event_handler = (event) => {
        const next = event.currentTarget.valueAsNumber;
        $.set(local, next, true);
        value(next);
        $$props.oninput?.(event);
        $$props.onvaluechange?.(next);
      };
      $.attribute_effect(
        input_1,
        ($0) => ({
          ...rest,
          ...control(),
          value: initial,
          oninput: event_handler,
          type: "range",
          min: min(),
          max: max(),
          step: step(),
          "aria-valuetext": $$props.formatValue ? $.get(formatted) : void 0,
          class: $0
        }),
        [() => styles.control({ class: $$props.class })],
        void 0,
        void 0,
        void 0,
        true
      );
      $.bind_this(input_1, ($$value) => $.set(input, $$value), () => $.get(input));
      var output = $.sibling(input_1, 2);
      var text = $.only_child(output, true);
      $.template_effect(
        ($0) => {
          $.set_class(output, 1, $0);
          $.set_attribute(output, "for", control().id);
          $.set_text(text, $.get(formatted));
        },
        [() => $.clsx(styles.output({ class: $$props.outputClass }))]
      );
      $.append($$anchor2, fragment);
    };
    Field(node, {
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
      get id() {
        return $$props.id;
      },
      get class() {
        return $$props.fieldClass;
      },
      children,
      $$slots: { default: true }
    });
  }
  $.reset(div);
  $.template_effect(($0) => $.set_class(div, 1, $0), [() => $.clsx(styles.root())]);
  $.append($$anchor, div);
  $.pop();
}
export {
  Slider as default
};
