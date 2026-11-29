import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { afterFormReset } from "./core/native-controls.js";
import { untrack } from "svelte";
import Field from "./Field.svelte-component.js";
import { checkbox } from "./checkbox.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "label",
  "help",
  "error",
  "required",
  "id",
  "ref",
  "checked",
  "class",
  "fieldClass",
  "onchange",
  "oncheckedchange"
]);
var root = $.from_html(`<span data-choice-control=""><input/> <span aria-hidden="true" data-choice-box=""></span> <span aria-hidden="true" data-choice-mark=""></span></span>`);
function Checkbox($$anchor, $$props) {
  $.push($$props, true);
  let required = $.prop($$props, "required", 3, false), ref = $.prop($$props, "ref", 15), checked = $.prop($$props, "checked", 15), rest = $.rest_props($$props, rest_excludes);
  const initial = untrack(() => checked() ?? $$props.defaultChecked);
  const styles = checkbox();
  let element = $.state(void 0);
  function handleChange(event) {
    const next = event.currentTarget.checked;
    checked(next);
    $$props.onchange?.(event);
    $$props.oncheckedchange?.(next);
  }
  $.user_effect(() => {
    const next = checked();
    if (!$.get(element) || next === void 0 || next === null) return;
    if (next !== $.get(element).checked) $.get(element).checked = next;
  });
  $.user_effect(() => {
    if (ref() !== $.get(element)) ref($.get(element));
  });
  $.user_effect(() => {
    $$props.form;
    return afterFormReset($.get(element)?.form, () => {
      if ($.get(element)) checked($.get(element).checked);
    });
  });
  {
    const children = ($$anchor2, control = $.noop) => {
      var span = root();
      var input = $.child(span);
      $.attribute_effect(
        input,
        ($0) => ({
          ...rest,
          ...control(),
          defaultChecked: initial,
          checked: initial,
          onchange: handleChange,
          type: "checkbox",
          class: $0
        }),
        [() => styles.control({ class: $$props.class })]
      );
      $.bind_this(input, ($$value) => $.set(element, $$value), () => $.get(element));
      var span_1 = $.sibling(input, 2);
      var span_2 = $.sibling(span_1, 2);
      $.reset(span);
      $.template_effect(
        ($0, $1, $2) => {
          $.set_class(span, 1, $0);
          $.set_class(span_1, 1, $1);
          $.set_class(span_2, 1, $2);
        },
        [
          () => $.clsx(styles.root()),
          () => $.clsx(styles.box()),
          () => $.clsx(styles.mark())
        ]
      );
      $.append($$anchor2, span);
    };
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
      get id() {
        return $$props.id;
      },
      layout: "inline",
      get class() {
        return $$props.fieldClass;
      },
      children,
      $$slots: { default: true }
    });
  }
  $.pop();
}
export {
  Checkbox as default
};
