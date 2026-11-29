TimeRangeField[$.FILENAME] = "kits/base/src/TimeRangeField.svelte";
import * as $ from "svelte/internal/server";
import Fieldset from "./Fieldset.svelte-component.js";
import TimeField from "./TimeField.svelte-component.js";
import { timeRangeField } from "./time-range-field.variants.js";
function TimeRangeField($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const generatedId = $.props_id($$renderer2);
      let {
        label,
        startLabel,
        endLabel,
        startName,
        endName,
        startValue = "",
        endValue = "",
        onvaluechange,
        help,
        rangeError = "End time cannot be before start time.",
        required = false,
        disabled = false,
        id,
        class: className,
        fieldClass,
        segmentClass
      } = $$props;
      const inverted = $.derived(() => Boolean(startValue && endValue && endValue < startValue));
      const idPrefix = $.derived(() => id ?? `${generatedId}-range`);
      const helpId = $.derived(() => `${idPrefix()}-help`);
      const errorId = $.derived(() => `${idPrefix()}-error`);
      const describedBy = $.derived(() => [
        help ? helpId() : void 0,
        inverted() ? errorId() : void 0
      ].filter(Boolean).join(" ") || void 0);
      const styles = timeRangeField();
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        Fieldset($$renderer3, {
          legend: label,
          disabled,
          class: styles.root({ class: className }),
          "data-time-range-field": true,
          "aria-describedby": describedBy(),
          "aria-invalid": inverted() ? "true" : void 0,
          children: $.prevent_snippet_stringification(($$renderer4) => {
            $$renderer4.push(`<div${$.attr_class($.clsx(styles.frame()))} data-range-field-frame="">`);
            $.push_element($$renderer4, "div", 51, 2);
            $$renderer4.push(`<div${$.attr_class($.clsx(styles.fields()))} data-time-range-fields="">`);
            $.push_element($$renderer4, "div", 52, 4);
            TimeField($$renderer4, {
              label: startLabel,
              name: startName,
              onvaluechange: (start) => onvaluechange?.({ start, end: endValue }),
              id: `${idPrefix()}-start`,
              required,
              disabled,
              class: fieldClass,
              segmentClass,
              get value() {
                return startValue;
              },
              set value($$value) {
                startValue = $$value;
                $$settled = false;
              }
            });
            $$renderer4.push(`<!----> `);
            TimeField($$renderer4, {
              label: endLabel,
              name: inverted() ? void 0 : endName,
              onvaluechange: (end) => onvaluechange?.({ start: startValue, end }),
              id: `${idPrefix()}-end`,
              required,
              disabled,
              class: fieldClass,
              segmentClass,
              get value() {
                return endValue;
              },
              set value($$value) {
                endValue = $$value;
                $$settled = false;
              }
            });
            $$renderer4.push(`<!----></div>`);
            $.pop_element();
            $$renderer4.push(`</div>`);
            $.pop_element();
            $$renderer4.push(` `);
            if (help) {
              $$renderer4.push(`<!--[0--><p${$.attr_class($.clsx(styles.help()))}${$.attr("id", helpId())}>`);
              $.push_element($$renderer4, "p", 77, 12);
              $$renderer4.push(`${$.escape(help)}</p>`);
              $.pop_element();
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--> `);
            if (inverted()) {
              $$renderer4.push(`<!--[0--><p${$.attr_class($.clsx(styles.error()))}${$.attr("id", errorId())} role="alert">`);
              $.push_element($$renderer4, "p", 79, 4);
              $$renderer4.push(`${$.escape(rangeError)}</p>`);
              $.pop_element();
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]-->`);
          }),
          $$slots: { default: true }
        });
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      $.bind_props($$props, { startValue, endValue });
    },
    TimeRangeField
  );
}
TimeRangeField.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var TimeRangeField_default = TimeRangeField;
export {
  TimeRangeField_default as default
};
