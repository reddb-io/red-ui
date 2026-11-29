import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { untrack } from "svelte";
import { possibleTime, segmentDigits } from "./core/date-segments.js";
import { afterFormReset } from "./core/native-controls.js";
import Field from "./Field.svelte-component.js";
import Input from "./Input.svelte-component.js";
import { timeField } from "./time-field.variants.js";
var root = $.from_html(`<input type="hidden"/>`);
var root_1 = $.from_html(`<div data-time-field="" data-time-segments=""><!> <span aria-hidden="true">:</span> <!> <!></div>`);
function TimeField($$anchor, $$props) {
  $.push($$props, true);
  let value = $.prop($$props, "value", 15, ""), required = $.prop($$props, "required", 3, false), disabled = $.prop($$props, "disabled", 3, false);
  const initialValue = untrack(() => value());
  const initial = possibleTime(initialValue);
  let publishedValue = initialValue;
  let hour = $.state($.proxy(initial?.[1] ?? ""));
  let minute = $.state($.proxy(initial?.[2] ?? ""));
  let hourControl = $.state(void 0);
  let minuteControl = $.state(void 0);
  const complete = $.derived(() => possibleTime(`${$.get(hour)}:${$.get(minute)}`) !== null);
  const styles = timeField();
  $.user_effect(() => {
    if (value() === publishedValue) return;
    const next = possibleTime(value());
    $.set(hour, next?.[1] ?? "", true);
    $.set(minute, next?.[2] ?? "", true);
    publishedValue = value();
  });
  $.user_effect(() => afterFormReset($.get(hourControl)?.form, () => {
    const next = possibleTime(initialValue);
    $.set(hour, next?.[1] ?? "", true);
    $.set(minute, next?.[2] ?? "", true);
    publishedValue = initialValue;
    value(initialValue);
  }));
  function publish() {
    const before = value();
    publishedValue = $.get(complete) ? `${$.get(hour)}:${$.get(minute)}` : "";
    value(publishedValue);
    if (value() !== before) $$props.onvaluechange?.(value());
  }
  function handleInput(event, segment) {
    const input = event.currentTarget;
    const next = segmentDigits(input.value, segment);
    input.value = next;
    if (segment === "hour") $.set(hour, next, true);
    else $.set(minute, next, true);
    publish();
    if (next.length === 2) (segment === "hour" ? $.get(minuteControl) : void 0)?.focus();
  }
  function handleKeydown(event, segment) {
    if (event.key === "ArrowLeft" && segment === "minute") {
      event.preventDefault();
      $.get(hourControl)?.focus();
    } else if (event.key === "ArrowRight" && segment === "hour") {
      event.preventDefault();
      $.get(minuteControl)?.focus();
    }
  }
  {
    const children = ($$anchor2, control = $.noop) => {
      var div = root_1();
      var node = $.child(div);
      {
        let $02 = $.derived(() => `${$$props.label}, hour`);
        let $1 = $.derived(() => styles.segment({ class: $$props.segmentClass }));
        Input(node, $.spread_props(control, {
          type: "text",
          inputmode: "numeric",
          maxlength: 2,
          get value() {
            return $.get(hour);
          },
          get disabled() {
            return disabled();
          },
          get "aria-label"() {
            return $.get($02);
          },
          "data-time-segment": "hour",
          get class() {
            return $.get($1);
          },
          oninput: (event) => handleInput(event, "hour"),
          onkeydown: (event) => handleKeydown(event, "hour"),
          get ref() {
            return $.get(hourControl);
          },
          set ref($$value) {
            $.set(hourControl, $$value, true);
          }
        }));
      }
      var span = $.sibling(node, 2);
      var node_1 = $.sibling(span, 2);
      {
        let $02 = $.derived(() => `${control().id}-minute`);
        let $1 = $.derived(() => `${$$props.label}, minute`);
        let $2 = $.derived(() => styles.segment({ class: $$props.segmentClass }));
        Input(node_1, {
          get id() {
            return $.get($02);
          },
          type: "text",
          inputmode: "numeric",
          maxlength: 2,
          get value() {
            return $.get(minute);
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
          "data-time-segment": "minute",
          get class() {
            return $.get($2);
          },
          oninput: (event) => handleInput(event, "minute"),
          onkeydown: (event) => handleKeydown(event, "minute"),
          get ref() {
            return $.get(minuteControl);
          },
          set ref($$value) {
            $.set(minuteControl, $$value, true);
          }
        });
      }
      var node_2 = $.sibling(node_1, 2);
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
        $.if(node_2, ($$render) => {
          if ($$props.name && $.get(complete) && !disabled()) $$render(consequent);
        });
      }
      $.reset(div);
      $.template_effect(
        ($02, $1) => {
          $.set_class(div, 1, $02);
          $.set_class(span, 1, $1);
        },
        [
          () => $.clsx(styles.segments()),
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
  TimeField as default
};
