import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { checkFieldName, getFieldContext } from "./a11y.js";
import { untrack } from "svelte";
import { input } from "./input.variants.js";
import { inputValue } from "./core/input.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "ref",
  "value",
  "controlSize",
  "class",
  "oninput",
  "onvaluechange"
]);
var root = $.from_html(`<input/>`);
function Input($$anchor, $$props) {
  $.push($$props, true);
  let ref = $.prop($$props, "ref", 15), value = $.prop($$props, "value", 15), controlSize = $.prop($$props, "controlSize", 3, "md"), rest = $.rest_props($$props, rest_excludes);
  const initial = untrack(() => value());
  let element = $.state(void 0);
  $.user_effect(() => {
    if (ref() !== $.get(element)) ref($.get(element));
  });
  $.user_effect(() => {
    if ($.get(element) && initial !== void 0 && $.get(element).type !== "file") $.get(element).defaultValue = initial === null ? "" : String(initial);
  });
  function handleInput(event) {
    const element2 = event.currentTarget;
    value(inputValue(element2));
    $$props.oninput?.(event);
    $$props.onvaluechange?.(value());
  }
  $.user_effect(() => {
    const next = value();
    if (!$.get(element) || next === void 0 || $.get(element).type === "file") return;
    const text = next === null ? "" : String(next);
    if (text !== $.get(element).value) $.get(element).value = text;
  });
  const insideField = getFieldContext() !== void 0;
  $.user_effect(() => {
    if (!insideField) checkFieldName("Input", $.get(element));
  });
  var input_1 = root();
  $.attribute_effect(input_1, ($0) => ({ ...rest, value: initial, oninput: handleInput, class: $0 }), [() => input({ size: controlSize(), class: $$props.class })], void 0, void 0, void 0, true);
  $.bind_this(input_1, ($$value) => $.set(element, $$value), () => $.get(element));
  $.append($$anchor, input_1);
  $.pop();
}
export {
  Input as default
};
