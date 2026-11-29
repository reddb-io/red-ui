import * as $ from "svelte/internal/server";
import { untrack } from "svelte";
import { possibleDate, segmentDigits } from "./core/date-segments.js";
import Field from "./Field.svelte-component.js";
import Input from "./Input.svelte-component.js";
import { dateField } from "./date-field.variants.js";
function DateField($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    const initial = possibleDate(initialValue);
    let year = initial?.[1] ?? "";
    let month = initial?.[2] ?? "";
    let day = initial?.[3] ?? "";
    let yearControl = void 0;
    let monthControl = void 0;
    let dayControl = void 0;
    let publishedValue = value;
    const complete = $.derived(() => possibleDate(`${year}-${month}-${day}`) !== null);
    const styles = dateField();
    function publish() {
      const before = value;
      publishedValue = complete() ? `${year}-${month}-${day}` : "";
      value = publishedValue;
      if (value !== before) onvaluechange?.(value);
    }
    function handleInput(event, segment) {
      const input = event.currentTarget;
      const length = segment === "year" ? 4 : 2;
      const next = segmentDigits(input.value, segment);
      input.value = next;
      if (segment === "year") year = next;
      else if (segment === "month") month = next;
      else day = next;
      publish();
      if (next.length === length) {
        (segment === "year" ? monthControl : segment === "month" ? dayControl : void 0)?.focus();
      }
    }
    function handleKeydown(event, segment) {
      const previous = segment === "day" ? monthControl : segment === "month" ? yearControl : void 0;
      const next = segment === "year" ? monthControl : segment === "month" ? dayControl : void 0;
      if (event.key === "ArrowLeft" && previous) {
        event.preventDefault();
        previous.focus();
      } else if (event.key === "ArrowRight" && next) {
        event.preventDefault();
        next.focus();
      }
    }
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      {
        let children = function($$renderer4, control) {
          $$renderer4.push(`<div${$.attr_class($.clsx(styles.segments()))} data-date-field="" data-date-segments="">`);
          Input($$renderer4, $.spread_props([
            control,
            {
              type: "text",
              inputmode: "numeric",
              maxlength: 4,
              value: year,
              disabled,
              "aria-label": `${label}, year`,
              "data-date-segment": "year",
              class: styles.year({ class: segmentClass }),
              oninput: (event) => handleInput(event, "year"),
              onkeydown: (event) => handleKeydown(event, "year"),
              get ref() {
                return yearControl;
              },
              set ref($$value) {
                yearControl = $$value;
                $$settled = false;
              }
            }
          ]));
          $$renderer4.push(`<!----> <span${$.attr_class($.clsx(styles.separator()))} aria-hidden="true">-</span> `);
          Input($$renderer4, {
            id: `${control.id}-month`,
            type: "text",
            inputmode: "numeric",
            maxlength: 2,
            value: month,
            required: control.required,
            disabled,
            "aria-label": `${label}, month`,
            "aria-describedby": control["aria-describedby"],
            "aria-invalid": control["aria-invalid"],
            "aria-errormessage": control["aria-errormessage"],
            "data-date-segment": "month",
            class: styles.segment({ class: segmentClass }),
            oninput: (event) => handleInput(event, "month"),
            onkeydown: (event) => handleKeydown(event, "month"),
            get ref() {
              return monthControl;
            },
            set ref($$value) {
              monthControl = $$value;
              $$settled = false;
            }
          });
          $$renderer4.push(`<!----> <span${$.attr_class($.clsx(styles.separator()))} aria-hidden="true">-</span> `);
          Input($$renderer4, {
            id: `${control.id}-day`,
            type: "text",
            inputmode: "numeric",
            maxlength: 2,
            value: day,
            required: control.required,
            disabled,
            "aria-label": `${label}, day`,
            "aria-describedby": control["aria-describedby"],
            "aria-invalid": control["aria-invalid"],
            "aria-errormessage": control["aria-errormessage"],
            "data-date-segment": "day",
            class: styles.segment({ class: segmentClass }),
            oninput: (event) => handleInput(event, "day"),
            onkeydown: (event) => handleKeydown(event, "day"),
            get ref() {
              return dayControl;
            },
            set ref($$value) {
              dayControl = $$value;
              $$settled = false;
            }
          });
          $$renderer4.push(`<!----> `);
          if (name && complete() && !disabled) {
            $$renderer4.push(`<!--[0--><input type="hidden"${$.attr("name", name)}${$.attr("value", value)}/>`);
          } else {
            $$renderer4.push("<!--[-1-->");
          }
          $$renderer4.push(`<!--]--></div>`);
        };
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
  });
}
export {
  DateField as default
};
