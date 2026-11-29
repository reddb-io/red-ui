import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import Fieldset from "./Fieldset.svelte-component.js";
import TimeField from "./TimeField.svelte-component.js";
import { timeRangeField } from "./time-range-field.variants.js";
var root = $.from_html(`<p> </p>`);
var root_1 = $.from_html(`<p role="alert"> </p>`);
var root_2 = $.from_html(`<div data-range-field-frame=""><div data-time-range-fields=""><!> <!></div></div> <!> <!>`, 1);
function TimeRangeField($$anchor, $$props) {
  const generatedId = $.props_id();
  $.push($$props, true);
  let startValue = $.prop($$props, "startValue", 15, ""), endValue = $.prop($$props, "endValue", 15, ""), rangeError = $.prop($$props, "rangeError", 3, "End time cannot be before start time."), required = $.prop($$props, "required", 3, false), disabled = $.prop($$props, "disabled", 3, false);
  const inverted = $.derived(() => Boolean(startValue() && endValue() && endValue() < startValue()));
  const idPrefix = $.derived(() => $$props.id ?? `${generatedId}-range`);
  const helpId = $.derived(() => `${$.get(idPrefix)}-help`);
  const errorId = $.derived(() => `${$.get(idPrefix)}-error`);
  const describedBy = $.derived(() => [
    $$props.help ? $.get(helpId) : void 0,
    $.get(inverted) ? $.get(errorId) : void 0
  ].filter(Boolean).join(" ") || void 0);
  const styles = timeRangeField();
  {
    let $0 = $.derived(() => styles.root({ class: $$props.class }));
    let $1 = $.derived(() => $.get(inverted) ? "true" : void 0);
    Fieldset($$anchor, {
      get legend() {
        return $$props.label;
      },
      get disabled() {
        return disabled();
      },
      get class() {
        return $.get($0);
      },
      "data-time-range-field": true,
      get "aria-describedby"() {
        return $.get(describedBy);
      },
      get "aria-invalid"() {
        return $.get($1);
      },
      children: ($$anchor2, $$slotProps) => {
        var fragment_1 = root_2();
        var div = $.first_child(fragment_1);
        var div_1 = $.child(div);
        var node = $.child(div_1);
        {
          let $02 = $.derived(() => `${$.get(idPrefix)}-start`);
          TimeField(node, {
            get label() {
              return $$props.startLabel;
            },
            get name() {
              return $$props.startName;
            },
            onvaluechange: (start) => $$props.onvaluechange?.({ start, end: endValue() }),
            get id() {
              return $.get($02);
            },
            get required() {
              return required();
            },
            get disabled() {
              return disabled();
            },
            get class() {
              return $$props.fieldClass;
            },
            get segmentClass() {
              return $$props.segmentClass;
            },
            get value() {
              return startValue();
            },
            set value($$value) {
              startValue($$value);
            }
          });
        }
        var node_1 = $.sibling(node, 2);
        {
          let $02 = $.derived(() => $.get(inverted) ? void 0 : $$props.endName);
          let $12 = $.derived(() => `${$.get(idPrefix)}-end`);
          TimeField(node_1, {
            get label() {
              return $$props.endLabel;
            },
            get name() {
              return $.get($02);
            },
            onvaluechange: (end) => $$props.onvaluechange?.({ start: startValue(), end }),
            get id() {
              return $.get($12);
            },
            get required() {
              return required();
            },
            get disabled() {
              return disabled();
            },
            get class() {
              return $$props.fieldClass;
            },
            get segmentClass() {
              return $$props.segmentClass;
            },
            get value() {
              return endValue();
            },
            set value($$value) {
              endValue($$value);
            }
          });
        }
        $.reset(div_1);
        $.reset(div);
        var node_2 = $.sibling(div, 2);
        {
          var consequent = ($$anchor3) => {
            var p = root();
            var text = $.only_child(p, true);
            $.template_effect(
              ($02) => {
                $.set_class(p, 1, $02);
                $.set_attribute(p, "id", $.get(helpId));
                $.set_text(text, $$props.help);
              },
              [() => $.clsx(styles.help())]
            );
            $.append($$anchor3, p);
          };
          $.if(node_2, ($$render) => {
            if ($$props.help) $$render(consequent);
          });
        }
        var node_3 = $.sibling(node_2, 2);
        {
          var consequent_1 = ($$anchor3) => {
            var p_1 = root_1();
            var text_1 = $.only_child(p_1, true);
            $.template_effect(
              ($02) => {
                $.set_class(p_1, 1, $02);
                $.set_attribute(p_1, "id", $.get(errorId));
                $.set_text(text_1, rangeError());
              },
              [() => $.clsx(styles.error())]
            );
            $.append($$anchor3, p_1);
          };
          $.if(node_3, ($$render) => {
            if ($.get(inverted)) $$render(consequent_1);
          });
        }
        $.template_effect(
          ($02, $12) => {
            $.set_class(div, 1, $02);
            $.set_class(div_1, 1, $12);
          },
          [() => $.clsx(styles.frame()), () => $.clsx(styles.fields())]
        );
        $.append($$anchor2, fragment_1);
      },
      $$slots: { default: true }
    });
  }
  $.pop();
}
export {
  TimeRangeField as default
};
