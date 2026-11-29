Slider[$.FILENAME] = "kits/base/src/Slider.svelte";
import * as $ from "svelte/internal/server";
import { untrack } from "svelte";
import Field from "./Field.svelte-component.js";
import { slider } from "./slider.variants.js";
import { rangeValue } from "./core/slider.js";
function Slider($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        label,
        help,
        error,
        required = false,
        id,
        value = void 0,
        defaultValue = 0,
        onvaluechange,
        min = 0,
        max = 100,
        step = 1,
        formatValue,
        class: className,
        fieldClass,
        outputClass,
        ref = void 0,
        oninput,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      let input = void 0;
      const initial = untrack(() => rangeValue(value ?? defaultValue, min, max, step));
      let local = initial;
      const current = $.derived(() => rangeValue(value ?? local, min, max, step));
      const styles = slider();
      const formatted = $.derived(() => formatValue ? formatValue(current()) : String(current()));
      $$renderer2.push(`<div${$.attr_class($.clsx(styles.root()))} data-slider="">`);
      $.push_element($$renderer2, "div", 81, 0);
      {
        let children = function($$renderer3, control) {
          $.validate_snippet_args($$renderer3);
          $$renderer3.push(`<input${$.attributes(
            {
              ...rest,
              ...control,
              value: initial,
              type: "range",
              min,
              max,
              step,
              "aria-valuetext": formatValue ? formatted() : void 0,
              class: $.clsx(styles.control({ class: className }))
            },
            void 0,
            void 0,
            void 0,
            4
          )}/>`);
          $.push_element($$renderer3, "input", 84, 6);
          $.pop_element();
          $$renderer3.push(` <output${$.attr_class($.clsx(styles.output({ class: outputClass })))}${$.attr("for", control.id)} aria-live="polite">`);
          $.push_element($$renderer3, "output", 102, 6);
          $$renderer3.push(`${$.escape(formatted())}</output>`);
          $.pop_element();
        };
        $.prevent_snippet_stringification(children);
        Field($$renderer2, {
          label,
          help,
          error,
          required,
          id,
          class: fieldClass,
          children,
          $$slots: { default: true }
        });
      }
      $$renderer2.push(`<!----></div>`);
      $.pop_element();
      $.bind_props($$props, { value, ref });
    },
    Slider
  );
}
Slider.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Slider_default = Slider;
export {
  Slider_default as default
};
