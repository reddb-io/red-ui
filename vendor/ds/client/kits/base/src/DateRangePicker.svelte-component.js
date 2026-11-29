import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { parseCalendarDate as toDateValue } from "./core/calendar.js";
import DateRangeField from "./DateRangeField.svelte-component.js";
import Popover from "./Popover.svelte-component.js";
import RangeCalendar from "./RangeCalendar.svelte-component.js";
import { dateRangePicker } from "./date-range-picker.variants.js";
var root = $.from_html(`<div data-date-range-picker=""><!> <!></div>`);
function DateRangePicker($$anchor, $$props) {
  $.push($$props, true);
  let triggerLabel = $.prop($$props, "triggerLabel", 19, () => `Choose ${$$props.label}`), startValue = $.prop($$props, "startValue", 15, ""), endValue = $.prop($$props, "endValue", 15, ""), required = $.prop($$props, "required", 3, false), disabled = $.prop($$props, "disabled", 3, false), open = $.prop($$props, "open", 15, false);
  const styles = dateRangePicker();
  const calendarValue = $.derived(() => ({
    start: toDateValue(startValue()),
    end: toDateValue(endValue())
  }));
  function handleCalendarValue(next) {
    startValue(next.start?.toString() ?? "");
    endValue(next.end?.toString() ?? "");
    if (startValue() && endValue()) {
      $$props.onvaluechange?.({ start: startValue(), end: endValue() });
      open(false);
    }
  }
  var div = root();
  var node = $.child(div);
  {
    let $0 = $.derived(() => styles.field({ class: $$props.fieldClass }));
    DateRangeField(node, {
      get label() {
        return $$props.label;
      },
      get startLabel() {
        return $$props.startLabel;
      },
      get endLabel() {
        return $$props.endLabel;
      },
      get startName() {
        return $$props.startName;
      },
      get endName() {
        return $$props.endName;
      },
      get help() {
        return $$props.help;
      },
      get rangeError() {
        return $$props.rangeError;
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
      get fieldClass() {
        return $$props.dateFieldClass;
      },
      get segmentClass() {
        return $$props.segmentClass;
      },
      get startValue() {
        return startValue();
      },
      set startValue($$value) {
        startValue($$value);
      },
      get endValue() {
        return endValue();
      },
      set endValue($$value) {
        endValue($$value);
      }
    });
  }
  var node_1 = $.sibling(node, 2);
  {
    let $0 = $.derived(() => styles.trigger({ class: $$props.triggerClass }));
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
        return $$props.contentClass;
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
          let $02 = $.derived(() => $$props.placeholder ?? $.get(calendarValue).start);
          let $1 = $.derived(() => styles.calendar({ class: $$props.calendarClass }));
          RangeCalendar($$anchor2, {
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
            get minDays() {
              return $$props.minDays;
            },
            get maxDays() {
              return $$props.maxDays;
            },
            get isDateUnavailable() {
              return $$props.isDateUnavailable;
            },
            get disabled() {
              return disabled();
            },
            onvaluechange: handleCalendarValue,
            get class() {
              return $.get($1);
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
  DateRangePicker as default
};
