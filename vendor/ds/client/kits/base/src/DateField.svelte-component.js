import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { untrack } from "svelte";
import { possibleDate, segmentDigits } from "./core/date-segments.js";
import { afterFormReset } from "./core/native-controls.js";
import Field from "./Field.svelte-component.js";
import Input from "./Input.svelte-component.js";
import { dateField } from "./date-field.variants.js";
var root = $.from_html(`<input type="hidden"/>`);
var root_1 = $.from_html(`<div data-date-field="" data-date-segments=""><!> <span aria-hidden="true">-</span> <!> <span aria-hidden="true">-</span> <!> <!></div>`);
function DateField($$anchor, $$props) {
  $.push($$props, true);
  let value = $.prop($$props, "value", 15, ""), required = $.prop($$props, "required", 3, false), disabled = $.prop($$props, "disabled", 3, false);
  const initialValue = untrack(() => value());
  const initial = possibleDate(initialValue);
  let year = $.state($.proxy(initial?.[1] ?? ""));
  let month = $.state($.proxy(initial?.[2] ?? ""));
  let day = $.state($.proxy(initial?.[3] ?? ""));
  let yearControl = $.state(void 0);
  let monthControl = $.state(void 0);
  let dayControl = $.state(void 0);
  let publishedValue = value();
  const complete = $.derived(() => possibleDate(`${$.get(year)}-${$.get(month)}-${$.get(day)}`) !== null);
  const styles = dateField();
  $.user_effect(() => {
    if (value() === publishedValue) return;
    const next = possibleDate(value());
    $.set(year, next?.[1] ?? "", true);
    $.set(month, next?.[2] ?? "", true);
    $.set(day, next?.[3] ?? "", true);
    publishedValue = value();
  });
  $.user_effect(() => afterFormReset($.get(yearControl)?.form, () => {
    const reset = possibleDate(initialValue);
    $.set(year, reset?.[1] ?? "", true);
    $.set(month, reset?.[2] ?? "", true);
    $.set(day, reset?.[3] ?? "", true);
    publishedValue = initialValue;
    value(initialValue);
  }));
  function publish() {
    const before = value();
    publishedValue = $.get(complete) ? `${$.get(year)}-${$.get(month)}-${$.get(day)}` : "";
    value(publishedValue);
    if (value() !== before) $$props.onvaluechange?.(value());
  }
  function handleInput(event, segment) {
    const input = event.currentTarget;
    const length = segment === "year" ? 4 : 2;
    const next = segmentDigits(input.value, segment);
    input.value = next;
    if (segment === "year") $.set(year, next, true);
    else if (segment === "month") $.set(month, next, true);
    else $.set(day, next, true);
    publish();
    if (next.length === length) {
      (segment === "year" ? $.get(monthControl) : segment === "month" ? $.get(dayControl) : void 0)?.focus();
    }
  }
  function handleKeydown(event, segment) {
    const previous = segment === "day" ? $.get(monthControl) : segment === "month" ? $.get(yearControl) : void 0;
    const next = segment === "year" ? $.get(monthControl) : segment === "month" ? $.get(dayControl) : void 0;
    if (event.key === "ArrowLeft" && previous) {
      event.preventDefault();
      previous.focus();
    } else if (event.key === "ArrowRight" && next) {
      event.preventDefault();
      next.focus();
    }
  }
  {
    const children = ($$anchor2, control = $.noop) => {
      var div = root_1();
      var node = $.child(div);
      {
        let $02 = $.derived(() => `${$$props.label}, year`);
        let $1 = $.derived(() => styles.year({ class: $$props.segmentClass }));
        Input(node, $.spread_props(control, {
          type: "text",
          inputmode: "numeric",
          maxlength: 4,
          get value() {
            return $.get(year);
          },
          get disabled() {
            return disabled();
          },
          get "aria-label"() {
            return $.get($02);
          },
          "data-date-segment": "year",
          get class() {
            return $.get($1);
          },
          oninput: (event) => handleInput(event, "year"),
          onkeydown: (event) => handleKeydown(event, "year"),
          get ref() {
            return $.get(yearControl);
          },
          set ref($$value) {
            $.set(yearControl, $$value, true);
          }
        }));
      }
      var span = $.sibling(node, 2);
      var node_1 = $.sibling(span, 2);
      {
        let $02 = $.derived(() => `${control().id}-month`);
        let $1 = $.derived(() => `${$$props.label}, month`);
        let $2 = $.derived(() => styles.segment({ class: $$props.segmentClass }));
        Input(node_1, {
          get id() {
            return $.get($02);
          },
          type: "text",
          inputmode: "numeric",
          maxlength: 2,
          get value() {
            return $.get(month);
          },
          get required() {
            return control().required;
          },
          get disabled() {
            return disabled();
          },
          get "aria-label"() {
            return $.get($1);
          },
          get "aria-describedby"() {
            return control()["aria-describedby"];
          },
          get "aria-invalid"() {
            return control()["aria-invalid"];
          },
          get "aria-errormessage"() {
            return control()["aria-errormessage"];
          },
          "data-date-segment": "month",
          get class() {
            return $.get($2);
          },
          oninput: (event) => handleInput(event, "month"),
          onkeydown: (event) => handleKeydown(event, "month"),
          get ref() {
            return $.get(monthControl);
          },
          set ref($$value) {
            $.set(monthControl, $$value, true);
          }
        });
      }
      var span_1 = $.sibling(node_1, 2);
      var node_2 = $.sibling(span_1, 2);
      {
        let $02 = $.derived(() => `${control().id}-day`);
        let $1 = $.derived(() => `${$$props.label}, day`);
        let $2 = $.derived(() => styles.segment({ class: $$props.segmentClass }));
        Input(node_2, {
          get id() {
            return $.get($02);
          },
          type: "text",
          inputmode: "numeric",
          maxlength: 2,
          get value() {
            return $.get(day);
          },
          get required() {
            return control().required;
          },
          get disabled() {
            return disabled();
          },
          get "aria-label"() {
            return $.get($1);
          },
          get "aria-describedby"() {
            return control()["aria-describedby"];
          },
          get "aria-invalid"() {
            return control()["aria-invalid"];
          },
          get "aria-errormessage"() {
            return control()["aria-errormessage"];
          },
          "data-date-segment": "day",
          get class() {
            return $.get($2);
          },
          oninput: (event) => handleInput(event, "day"),
          onkeydown: (event) => handleKeydown(event, "day"),
          get ref() {
            return $.get(dayControl);
          },
          set ref($$value) {
            $.set(dayControl, $$value, true);
          }
        });
      }
      var node_3 = $.sibling(node_2, 2);
      {
        var consequent = ($$anchor3) => {
          var input_1 = root();
          $.remove_input_defaults(input_1);
          $.template_effect(() => {
            $.set_attribute(input_1, "name", $$props.name);
            $.set_value(input_1, value());
          });
          $.append($$anchor3, input_1);
        };
        $.if(node_3, ($$render) => {
          if ($$props.name && $.get(complete) && !disabled()) $$render(consequent);
        });
      }
      $.reset(div);
      $.template_effect(
        ($02, $1, $2) => {
          $.set_class(div, 1, $02);
          $.set_class(span, 1, $1);
          $.set_class(span_1, 1, $2);
        },
        [
          () => $.clsx(styles.segments()),
          () => $.clsx(styles.separator()),
          () => $.clsx(styles.separator())
        ]
      );
      $.append($$anchor2, div);
    };
    let $0 = $.derived(() => styles.root({ class: $$props.class }));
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
      get class() {
        return $.get($0);
      },
      children,
      $$slots: { default: true }
    });
  }
  $.pop();
}
export {
  DateField as default
};
