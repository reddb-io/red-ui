NumberField[$.FILENAME] = "kits/base/src/NumberField.svelte";
import * as $ from "svelte/internal/server";
import { untrack } from "svelte";
import Button from "./Button.svelte-component.js";
import Field from "./Field.svelte-component.js";
import Input from "./Input.svelte-component.js";
import { numberField } from "./number-field.variants.js";
import { numberConstraints } from "./core/number-field.js";
function NumberField($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        label,
        value = void 0,
        defaultValue = null,
        onvaluechange,
        min,
        max,
        step = 1,
        help,
        error,
        controlSize = "md",
        decrementLabel,
        incrementLabel,
        id,
        required = false,
        disabled = false,
        readonly = false,
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      let input = void 0;
      const initialValue = untrack(() => value === void 0 ? defaultValue : value);
      let local = initialValue;
      const current = $.derived(() => value === void 0 ? local : value);
      const constraints = $.derived(() => numberConstraints(min, max, step));
      const slots = numberField();
      const atMinimum = $.derived(() => current() !== null && min !== void 0 && current() <= min);
      const atMaximum = $.derived(() => current() !== null && max !== void 0 && current() >= max);
      function update(next) {
        const normalized = typeof next === "number" && Number.isFinite(next) ? next : null;
        local = normalized;
        value = normalized;
        onvaluechange?.(normalized);
      }
      function move(direction) {
        if (!input || input.disabled || input.matches(":disabled") || readonly) return;
        const before = input.value;
        if (direction === 1) input.stepUp();
        else input.stepDown();
        if (before === input.value) return;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(new Event("change", { bubbles: true }));
      }
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        {
          let children = function($$renderer4, control) {
            $.validate_snippet_args($$renderer4);
            $$renderer4.push(`<div data-number-field=""${$.attr_class($.clsx(slots.root()))}>`);
            $.push_element($$renderer4, "div", 95, 4);
            Button($$renderer4, {
              size: controlSize,
              variant: "secondary",
              class: slots.step(),
              "aria-label": decrementLabel ?? `Decrease ${label}`,
              disabled: disabled || readonly || atMinimum(),
              onclick: () => move(-1),
              children: $.prevent_snippet_stringification(($$renderer5) => {
                $$renderer5.push(`<!---->\u2212`);
              }),
              $$slots: { default: true }
            });
            $$renderer4.push(`<!----> `);
            Input($$renderer4, $.spread_props([
              rest,
              control,
              { type: "number", value: current() },
              constraints(),
              {
                disabled,
                readonly,
                controlSize,
                onvaluechange: update,
                class: slots.input(),
                get ref() {
                  return input;
                },
                set ref($$value) {
                  input = $$value;
                  $$settled = false;
                }
              }
            ]));
            $$renderer4.push(`<!----> `);
            Button($$renderer4, {
              size: controlSize,
              variant: "secondary",
              class: slots.step(),
              "aria-label": incrementLabel ?? `Increase ${label}`,
              disabled: disabled || readonly || atMaximum(),
              onclick: () => move(1),
              children: $.prevent_snippet_stringification(($$renderer5) => {
                $$renderer5.push(`<!---->+`);
              }),
              $$slots: { default: true }
            });
            $$renderer4.push(`<!----></div>`);
            $.pop_element();
          };
          $.prevent_snippet_stringification(children);
          Field($$renderer3, {
            label,
            help,
            error,
            required: !!required,
            id: id ?? void 0,
            class: className,
            children,
            $$slots: { default: true }
          });
        }
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      $.bind_props($$props, { value });
    },
    NumberField
  );
}
NumberField.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var NumberField_default = NumberField;
export {
  NumberField_default as default
};
