import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { checkFieldName, getFieldContext } from "./a11y.js";
import { untrack } from "svelte";
import { textarea } from "./textarea.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "ref",
  "value",
  "class",
  "oninput",
  "onvaluechange"
]);
var root = $.from_html(`<textarea></textarea>`);
function Textarea($$anchor, $$props) {
  $.push($$props, true);
  let ref = $.prop($$props, "ref", 15), value = $.prop($$props, "value", 15), rest = $.rest_props($$props, rest_excludes);
  const initial = untrack(() => value());
  function handleInput(event) {
    value(event.currentTarget.value);
    $$props.oninput?.(event);
    $$props.onvaluechange?.(event.currentTarget.value);
  }
  $.user_effect(() => {
    const next = value();
    if (!ref() || next === void 0 || next === null) return;
    if (String(next) !== ref().value) ref(ref().value = String(next), true);
  });
  const insideField = getFieldContext() !== void 0;
  $.user_effect(() => {
    if (!insideField) checkFieldName("Textarea", ref());
  });
  var textarea_1 = root();
  $.remove_textarea_child(textarea_1);
  $.attribute_effect(textarea_1, ($0) => ({ ...rest, value: initial, oninput: handleInput, class: $0 }), [() => textarea({ class: $$props.class })]);
  $.bind_this(textarea_1, ($$value) => ref($$value), () => ref());
  $.append($$anchor, textarea_1);
  $.pop();
}
export {
  Textarea as default
};
