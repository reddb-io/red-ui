DateRangePicker[$.FILENAME] = "kits/base/src/DateRangePicker.svelte";
import * as $ from "svelte/internal/server";
import { parseCalendarDate as toDateValue } from "./core/calendar.js";
import DateRangeField from "./DateRangeField.svelte-component.js";
import Popover from "./Popover.svelte-component.js";
import RangeCalendar from "./RangeCalendar.svelte-component.js";
import { dateRangePicker } from "./date-range-picker.variants.js";
function DateRangePicker($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        label,
        startLabel,
        endLabel,
        calendarLabel,
        triggerLabel = `Choose ${label}`,
        startName,
        endName,
        startValue = "",
        endValue = "",
        help,
        rangeError,
        required = false,
        disabled = false,
        id,
        open = false,
        placeholder,
        minValue,
        maxValue,
        minDays,
        maxDays,
        isDateUnavailable,
        side,
        align,
        sideOffset,
        collisionPadding,
        trigger,
        class: className,
        fieldClass,
        dateFieldClass,
        segmentClass,
        triggerClass,
        contentClass,
        calendarClass,
        navigationClass,
        dayClass,
        onvaluechange,
        onopenchange
      } = $$props;
      const styles = dateRangePicker();
      const calendarValue = $.derived(() => ({ start: toDateValue(startValue), end: toDateValue(endValue) }));
      function handleCalendarValue(next) {
        startValue = next.start?.toString() ?? "";
        endValue = next.end?.toString() ?? "";
        if (startValue && endValue) {
          onvaluechange?.({ start: startValue, end: endValue });
          open = false;
        }
      }
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        $$renderer3.push(`<div${$.attr_class($.clsx(styles.root({ class: className })))} data-date-range-picker="">`);
        $.push_element($$renderer3, "div", 89, 0);
        DateRangeField($$renderer3, {
          label,
          startLabel,
          endLabel,
          startName,
          endName,
          help,
          rangeError,
          required,
          disabled,
          id,
          class: styles.field({ class: fieldClass }),
          fieldClass: dateFieldClass,
          segmentClass,
          get startValue() {
            return startValue;
          },
          set startValue($$value) {
            startValue = $$value;
            $$settled = false;
          },
          get endValue() {
            return endValue;
          },
          set endValue($$value) {
            endValue = $$value;
            $$settled = false;
          }
        });
        $$renderer3.push(`<!----> `);
        Popover($$renderer3, {
          triggerLabel,
          contentLabel: calendarLabel,
          disabled,
          side,
          align,
          sideOffset,
          collisionPadding,
          trigger,
          triggerClass: styles.trigger({ class: triggerClass }),
          class: contentClass,
          onopenchange,
          get open() {
            return open;
          },
          set open($$value) {
            open = $$value;
            $$settled = false;
          },
          children: $.prevent_snippet_stringification(($$renderer4) => {
            RangeCalendar($$renderer4, {
              label: calendarLabel,
              value: calendarValue(),
              placeholder: placeholder ?? calendarValue().start,
              minValue,
              maxValue,
              minDays,
              maxDays,
              isDateUnavailable,
              disabled,
              onvaluechange: handleCalendarValue,
              class: styles.calendar({ class: calendarClass }),
              navigationClass,
              dayClass
            });
          }),
          $$slots: { default: true }
        });
        $$renderer3.push(`<!----></div>`);
        $.pop_element();
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      $.bind_props($$props, { startValue, endValue, open });
    },
    DateRangePicker
  );
}
DateRangePicker.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var DateRangePicker_default = DateRangePicker;
export {
  DateRangePicker_default as default
};
