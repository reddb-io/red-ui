import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { parseCalendarDate as toDateValue } from "./core/calendar.js";
import Calendar from "./Calendar.svelte-component.js";
import DateField from "./DateField.svelte-component.js";
import Popover from "./Popover.svelte-component.js";
import { datePicker } from "./date-picker.variants.js";
var root = $.from_html(`<div data-date-picker=""><!> <!></div>`);
function DatePicker($$anchor, $$props) {
  $.push($$props, true);
  let triggerLabel = $.prop($$props, "triggerLabel", 19, () => `Choose ${$$props.label}`), value = $.prop($$props, "value", 15, ""), required = $.prop($$props, "required", 3, false), disabled = $.prop($$props, "disabled", 3, false), open = $.prop($$props, "open", 15, false);
  const styles = datePicker();
  const calendarValue = $.derived(() => toDateValue(value()));
  function handleCalendarValue(next) {
    if (!next) return;
    value(next.toString());
    $$props.onvaluechange?.(value());
    open(false);
  }
  var div = root();
  var node = $.child(div);
  {
    let $0 = $.derived(() => styles.field({ class: $$props.fieldClass }));
    DateField(node, {
      get label() {
        return $$props.label;
      },
      get name() {
        return $$props.name;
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
      get disabled() {
        return disabled();
      },
      get id() {
        return $$props.id;
      },
      get class() {
        return $.get($0);
      },
      get segmentClass() {
        return $$props.segmentClass;
      },
      get value() {
        return value();
      },
      set value($$value) {
        value($$value);
      }
    });
  }
  var node_1 = $.sibling(node, 2);
  {
    let $0 = $.derived(() => styles.trigger({ class: $$props.triggerClass }));
    let $1 = $.derived(() => styles.content({ class: $$props.contentClass }));
    Popover(node_1, {
      get triggerLabel() {
        return triggerLabel();
      },
      get contentLabel() {
        return $$props.calendarLabel;
      },
      get disabled() {
        return disabled();
      },
      get side() {
        return $$props.side;
      },
      get align() {
        return $$props.align;
      },
      get sideOffset() {
        return $$props.sideOffset;
      },
      get collisionPadding() {
        return $$props.collisionPadding;
      },
      get trigger() {
        return $$props.trigger;
      },
      get triggerClass() {
        return $.get($0);
      },
      get class() {
        return $.get($1);
      },
      get onopenchange() {
        return $$props.onopenchange;
      },
      get open() {
        return open();
      },
      set open($$value) {
        open($$value);
      },
      children: ($$anchor2, $$slotProps) => {
        {
          let $02 = $.derived(() => $$props.placeholder ?? $.get(calendarValue));
          let $12 = $.derived(() => styles.calendar({ class: $$props.calendarClass }));
          Calendar($$anchor2, {
            get label() {
              return $$props.calendarLabel;
            },
            get value() {
              return $.get(calendarValue);
            },
            get placeholder() {
              return $.get($02);
            },
            get minValue() {
              return $$props.minValue;
            },
            get maxValue() {
              return $$props.maxValue;
            },
            get isDateUnavailable() {
              return $$props.isDateUnavailable;
            },
            get disabled() {
              return disabled();
            },
            onvaluechange: handleCalendarValue,
            get class() {
              return $.get($12);
            },
            get navigationClass() {
              return $$props.navigationClass;
            },
            get dayClass() {
              return $$props.dayClass;
            }
          });
        }
      },
      $$slots: { default: true }
    });
  }
  $.reset(div);
  $.template_effect(($0) => $.set_class(div, 1, $0), [() => $.clsx(styles.root({ class: $$props.class }))]);
  $.append($$anchor, div);
  $.pop();
}
export {
  DatePicker as default
};
