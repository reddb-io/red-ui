TimeField[$.FILENAME] = "kits/base/src/TimeField.svelte";
import * as $ from "svelte/internal/server";
import { untrack } from "svelte";
import { possibleTime, segmentDigits } from "./core/date-segments.js";
import Field from "./Field.svelte-component.js";
import Input from "./Input.svelte-component.js";
import { timeField } from "./time-field.variants.js";
function TimeField($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        label,
        name,
        value = "",
        onvaluechange,
        help,
        error,
        required = false,
        disabled = false,
        id,
        class: className,
        segmentClass
      } = $$props;
      const initialValue = untrack(() => value);
      const initial = possibleTime(initialValue);
      let publishedValue = initialValue;
      let hour = initial?.[1] ?? "";
      let minute = initial?.[2] ?? "";
      let hourControl = void 0;
      let minuteControl = void 0;
      const complete = $.derived(() => possibleTime(`${hour}:${minute}`) !== null);
      const styles = timeField();
      function publish() {
        const before = value;
        publishedValue = complete() ? `${hour}:${minute}` : "";
        value = publishedValue;
        if (value !== before) onvaluechange?.(value);
      }
      function handleInput(event, segment) {
        const input = event.currentTarget;
        const next = segmentDigits(input.value, segment);
        input.value = next;
        if (segment === "hour") hour = next;
        else minute = next;
        publish();
        if (next.length === 2) (segment === "hour" ? minuteControl : void 0)?.focus();
      }
      function handleKeydown(event, segment) {
        if (event.key === "ArrowLeft" && segment === "minute") {
          event.preventDefault();
          hourControl?.focus();
        } else if (event.key === "ArrowRight" && segment === "hour") {
          event.preventDefault();
          minuteControl?.focus();
        }
      }
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        {
          let children = function($$renderer4, control) {
            $.validate_snippet_args($$renderer4);
            $$renderer4.push(`<div${$.attr_class($.clsx(styles.segments()))} data-time-field="" data-time-segments="">`);
            $.push_element($$renderer4, "div", 81, 4);
            Input($$renderer4, $.spread_props([
              control,
              {
                type: "text",
                inputmode: "numeric",
                maxlength: 2,
                value: hour,
                disabled,
                "aria-label": `${label}, hour`,
                "data-time-segment": "hour",
                class: styles.segment({ class: segmentClass }),
                oninput: (event) => handleInput(event, "hour"),
                onkeydown: (event) => handleKeydown(event, "hour"),
                get ref() {
                  return hourControl;
                },
                set ref($$value) {
                  hourControl = $$value;
                  $$settled = false;
                }
              }
            ]));
            $$renderer4.push(`<!----> <span${$.attr_class($.clsx(styles.separator()))} aria-hidden="true">`);
            $.push_element($$renderer4, "span", 96, 6);
            $$renderer4.push(`:</span>`);
            $.pop_element();
            $$renderer4.push(` `);
            Input($$renderer4, {
              id: `${control.id}-minute`,
              type: "text",
              inputmode: "numeric",
              maxlength: 2,
              value: minute,
              required: control.required,
              disabled,
              "aria-label": `${label}, minute`,
              "aria-describedby": control["aria-describedby"],
              "aria-invalid": control["aria-invalid"],
              "aria-errormessage": control["aria-errormessage"],
              "data-time-segment": "minute",
              class: styles.segment({ class: segmentClass }),
              oninput: (event) => handleInput(event, "minute"),
              onkeydown: (event) => handleKeydown(event, "minute"),
              get ref() {
                return minuteControl;
              },
              set ref($$value) {
                minuteControl = $$value;
                $$settled = false;
              }
            });
            $$renderer4.push(`<!----> `);
            if (name && complete() && !disabled) {
              $$renderer4.push(`<!--[0--><input type="hidden"${$.attr("name", name)}${$.attr("value", value)}/>`);
              $.push_element($$renderer4, "input", 115, 41);
              $.pop_element();
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--></div>`);
            $.pop_element();
          };
          $.prevent_snippet_stringification(children);
          Field($$renderer3, {
            label,
            help,
            error,
            required,
            id,
            class: styles.root({ class: className }),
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
    TimeField
  );
}
TimeField.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var TimeField_default = TimeField;
export {
  TimeField_default as default
};
