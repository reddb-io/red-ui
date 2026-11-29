import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { untrack } from "svelte";
import Button from "./Button.svelte-component.js";
import Field from "./Field.svelte-component.js";
import Input from "./Input.svelte-component.js";
import { numberField } from "./number-field.variants.js";
import { numberConstraints } from "./core/number-field.js";
import { afterFormReset, associatedForm } from "./core/native-controls.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "label",
  "value",
  "defaultValue",
  "onvaluechange",
  "min",
  "max",
  "step",
  "help",
  "error",
  "controlSize",
  "decrementLabel",
  "incrementLabel",
  "id",
  "required",
  "disabled",
  "readonly",
  "class"
]);
var root = $.from_html(`<div data-number-field=""><!> <!> <!></div>`);
function NumberField($$anchor, $$props) {
  $.push($$props, true);
  let value = $.prop($$props, "value", 15), defaultValue = $.prop($$props, "defaultValue", 3, null), step = $.prop($$props, "step", 3, 1), controlSize = $.prop($$props, "controlSize", 3, "md"), required = $.prop($$props, "required", 3, false), disabled = $.prop($$props, "disabled", 3, false), readonly = $.prop($$props, "readonly", 3, false), rest = $.rest_props($$props, rest_excludes);
  let input = $.state(void 0);
  const initialValue = untrack(() => value() === void 0 ? defaultValue() : value());
  let local = $.state($.proxy(initialValue));
  const current = $.derived(() => value() === void 0 ? $.get(local) : value());
  const constraints = $.derived(() => numberConstraints($$props.min, $$props.max, step()));
  const slots = numberField();
  const atMinimum = $.derived(() => $.get(current) !== null && $$props.min !== void 0 && $.get(current) <= $$props.min);
  const atMaximum = $.derived(() => $.get(current) !== null && $$props.max !== void 0 && $.get(current) >= $$props.max);
  $.user_effect(() => {
    if ($.get(input) && $.get(current) === null && $.get(input).value !== "") $.get(input).value = "";
  });
  function update(next) {
    const normalized = typeof next === "number" && Number.isFinite(next) ? next : null;
    $.set(local, normalized, true);
    value(normalized);
    $$props.onvaluechange?.(normalized);
  }
  function move(direction) {
    if (!$.get(input) || $.get(input).disabled || $.get(input).matches(":disabled") || readonly()) return;
    const before = $.get(input).value;
    if (direction === 1) $.get(input).stepUp();
    else $.get(input).stepDown();
    if (before === $.get(input).value) return;
    $.get(input).dispatchEvent(new Event("input", { bubbles: true }));
    $.get(input).dispatchEvent(new Event("change", { bubbles: true }));
  }
  $.user_effect(() => {
    const element = $.get(input);
    if (!element) return;
    queueMicrotask(() => {
      if (element?.isConnected) element.defaultValue = initialValue === null ? "" : String(initialValue);
    });
    return afterFormReset(associatedForm(element, $$props.form), () => {
      if (!element.isConnected) return;
      element.value = initialValue === null ? "" : String(initialValue);
      update(initialValue);
    });
  });
  {
    const children = ($$anchor2, control = $.noop) => {
      var div = root();
      var node = $.child(div);
      {
        let $02 = $.derived(() => slots.step());
        let $12 = $.derived(() => $$props.decrementLabel ?? `Decrease ${$$props.label}`);
        let $2 = $.derived(() => disabled() || readonly() || $.get(atMinimum));
        Button(node, {
          get size() {
            return controlSize();
          },
          variant: "secondary",
          get class() {
            return $.get($02);
          },
          get "aria-label"() {
            return $.get($12);
          },
          get disabled() {
            return $.get($2);
          },
          onclick: () => move(-1),
          children: ($$anchor3, $$slotProps) => {
            $.next();
            var text = $.text("\u2212");
            $.append($$anchor3, text);
          },
          $$slots: { default: true }
        });
      }
      var node_1 = $.sibling(node, 2);
      {
        let $02 = $.derived(() => slots.input());
        Input(node_1, $.spread_props(
          () => rest,
          control,
          {
            type: "number",
            get value() {
              return $.get(current);
            }
          },
          () => $.get(constraints),
          {
            get disabled() {
              return disabled();
            },
            get readonly() {
              return readonly();
            },
            get controlSize() {
              return controlSize();
            },
            onvaluechange: update,
            get class() {
              return $.get($02);
            },
            get ref() {
              return $.get(input);
            },
            set ref($$value) {
              $.set(input, $$value, true);
            }
          }
        ));
      }
      var node_2 = $.sibling(node_1, 2);
      {
        let $02 = $.derived(() => slots.step());
        let $12 = $.derived(() => $$props.incrementLabel ?? `Increase ${$$props.label}`);
        let $2 = $.derived(() => disabled() || readonly() || $.get(atMaximum));
        Button(node_2, {
          get size() {
            return controlSize();
          },
          variant: "secondary",
          get class() {
            return $.get($02);
          },
          get "aria-label"() {
            return $.get($12);
          },
          get disabled() {
            return $.get($2);
          },
          onclick: () => move(1),
          children: ($$anchor3, $$slotProps) => {
            $.next();
            var text_1 = $.text("+");
            $.append($$anchor3, text_1);
          },
          $$slots: { default: true }
        });
      }
      $.reset(div);
      $.template_effect(($02) => $.set_class(div, 1, $02), [() => $.clsx(slots.root())]);
      $.append($$anchor2, div);
    };
    let $0 = $.derived(() => !!required());
    let $1 = $.derived(() => $$props.id ?? void 0);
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
        return $.get($0);
      },
      get id() {
        return $.get($1);
      },
      get class() {
        return $$props.class;
      },
      children,
      $$slots: { default: true }
    });
  }
  $.pop();
}
export {
  NumberField as default
};
