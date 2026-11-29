DatePicker[$.FILENAME] = "kits/base/src/DatePicker.svelte";
import * as $ from "svelte/internal/server";
import { parseCalendarDate as toDateValue } from "./core/calendar.js";
import Calendar from "./Calendar.svelte-component.js";
import DateField from "./DateField.svelte-component.js";
import Popover from "./Popover.svelte-component.js";
import { datePicker } from "./date-picker.variants.js";
function DatePicker($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        label,
        calendarLabel,
        triggerLabel = `Choose ${label}`,
        name,
        value = "",
        help,
        error,
        required = false,
        disabled = false,
        id,
        open = false,
        placeholder,
        minValue,
        maxValue,
        isDateUnavailable,
        side,
        align,
        sideOffset,
        collisionPadding,
        trigger,
        class: className,
        fieldClass,
        segmentClass,
        triggerClass,
        contentClass,
        calendarClass,
        navigationClass,
        dayClass,
        onvaluechange,
        onopenchange
      } = $$props;
      const styles = datePicker();
      const calendarValue = $.derived(() => toDateValue(value));
      function handleCalendarValue(next) {
        if (!next) return;
        value = next.toString();
        onvaluechange?.(value);
        open = false;
      }
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        $$renderer3.push(`<div${$.attr_class($.clsx(styles.root({ class: className })))} data-date-picker="">`);
        $.push_element($$renderer3, "div", 71, 0);
        DateField($$renderer3, {
          label,
          name,
          help,
          error,
          required,
          disabled,
          id,
          class: styles.field({ class: fieldClass }),
          segmentClass,
          get value() {
            return value;
          },
          set value($$value) {
            value = $$value;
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
          class: styles.content({ class: contentClass }),
          onopenchange,
          get open() {
            return open;
          },
          set open($$value) {
            open = $$value;
            $$settled = false;
          },
          children: $.prevent_snippet_stringification(($$renderer4) => {
            Calendar($$renderer4, {
              label: calendarLabel,
              value: calendarValue(),
              placeholder: placeholder ?? calendarValue(),
              minValue,
              maxValue,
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
      $.bind_props($$props, { value, open });
    },
    DatePicker
  );
}
DatePicker.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var DatePicker_default = DatePicker;
export {
  DatePicker_default as default
};
