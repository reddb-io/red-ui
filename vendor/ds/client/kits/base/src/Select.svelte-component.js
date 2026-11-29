import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { untrack } from "svelte";
import { afterFormReset } from "./core/native-controls.js";
import { readSelectValue } from "./core/choices.js";
import { checkFieldName, getFieldContext } from "./a11y.js";
import { select } from "./select.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "ref",
  "value",
  "defaultValue",
  "onvaluechange",
  "onchange",
  "children",
  "options",
  "controlSize",
  "class"
]);
var root = $.from_html(`<option> </option>`);
var select_content = $.from_html(`<!><!>`, 1);
var root_1 = $.from_html(`<select><!></select>`);
function Select($$anchor, $$props) {
  $.push($$props, true);
  let ref = $.prop($$props, "ref", 15), value = $.prop($$props, "value", 15), options = $.prop($$props, "options", 19, () => []), controlSize = $.prop($$props, "controlSize", 3, "md"), rest = $.rest_props($$props, rest_excludes);
  const initial = untrack(() => value() ?? $$props.defaultValue);
  let local = $.state($.proxy(initial));
  let element = $.state(void 0);
  $.user_effect(() => {
    if (ref() !== $.get(element)) ref($.get(element));
  });
  $.user_effect(() => {
    options();
    $$props.children;
    if (!$.get(element) || initial === void 0) return;
    const selected = new Set((Array.isArray(initial) ? initial : [initial]).map(String));
    for (const option of $.get(element).options) option.defaultSelected = selected.has(option.value);
  });
  $.user_effect(() => {
    $$props.form;
    return afterFormReset($.get(element)?.form, () => {
      if ($.get(element)) {
        $.set(local, readSelectValue($.get(element)), true);
        value($.get(local));
      }
    });
  });
  const insideField = getFieldContext() !== void 0;
  $.user_effect(() => {
    if (!insideField) checkFieldName("Select", ref());
  });
  var select_1 = root_1();
  var event_handler = (event) => {
    const next = event.currentTarget.value;
    $$props.onchange?.(event);
    $$props.onvaluechange?.(next);
  };
  $.attribute_effect(select_1, ($0) => ({ ...rest, onchange: event_handler, class: $0 }), [() => select({ size: controlSize(), class: $$props.class })]);
  $.customizable_select(select_1, () => {
    var anchor = $.child(select_1);
    var fragment = select_content();
    var node = $.first_child(fragment);
    $.each(node, 17, options, (option) => option.value, ($$anchor2, option) => {
      var option_1 = root();
      var text = $.only_child(option_1, true);
      var option_1_value = {};
      $.template_effect(() => {
        option_1.disabled = $.get(option).disabled;
        $.set_text(text, $.get(option).label);
        if (option_1_value !== (option_1_value = $.get(option).value)) {
          option_1.value = (option_1.__value = option_1_value) ?? "";
        }
      });
      $.append($$anchor2, option_1);
    });
    var node_1 = $.sibling(node);
    $.snippet(node_1, () => $$props.children ?? $.noop);
    $.append(anchor, fragment);
  });
  $.bind_this(select_1, ($$value) => $.set(element, $$value), () => $.get(element));
  $.bind_select_value(select_1, () => value() ?? $.get(local), (next) => {
    $.set(local, next, true);
    value(next);
  });
  $.append($$anchor, select_1);
  $.pop();
}
export {
  Select as default
};
