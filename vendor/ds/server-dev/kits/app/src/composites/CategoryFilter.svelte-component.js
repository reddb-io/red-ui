CategoryFilter[$.FILENAME] = "kits/app/src/composites/CategoryFilter.svelte";
import * as $ from "svelte/internal/server";
import { untrack } from "svelte";
import { Checkbox, Fieldset } from "@reddb-io/design-system/base";
import { categoryValues } from "../core/category-filter.js";
import { categoryFilter } from "./category-filter.variants.js";
function CategoryFilter($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        legend,
        options,
        value = void 0,
        values = void 0,
        name,
        disabled = false,
        class: className,
        listClass,
        optionClass,
        onvaluechange,
        onvalueschange,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const styles = categoryFilter();
      const aliased = untrack(() => value === void 0 && values !== void 0);
      const active = $.derived(() => (aliased ? values : value) ?? []);
      let element = void 0;
      const initial = untrack(() => [...active()]);
      function change(option, checked) {
        const next = categoryValues(active(), option, checked);
        if (aliased) values = next;
        else value = next;
        onvaluechange?.([...next]);
        onvalueschange?.([...next]);
      }
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        Fieldset($$renderer3, $.spread_props([
          rest,
          {
            legend,
            disabled,
            "data-category-filter": true,
            class: styles.root({ class: className }),
            get ref() {
              return element;
            },
            set ref($$value) {
              element = $$value;
              $$settled = false;
            },
            children: $.prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<div data-category-filter-list=""${$.attr_class($.clsx(styles.list({ class: listClass })))}>`);
              $.push_element($$renderer4, "div", 70, 2);
              $$renderer4.push(`<!--[-->`);
              const each_array = $.ensure_array_like(options);
              for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
                let option = each_array[$$index];
                Checkbox($$renderer4, {
                  label: option.label,
                  name,
                  value: option.value,
                  checked: active().includes(option.value),
                  disabled: disabled || option.disabled,
                  fieldClass: styles.option({ class: optionClass }),
                  oncheckedchange: (checked) => change(option.value, checked)
                });
              }
              $$renderer4.push(`<!--]--></div>`);
              $.pop_element();
            }),
            $$slots: { default: true }
          }
        ]));
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      $.bind_props($$props, { value, values });
    },
    CategoryFilter
  );
}
CategoryFilter.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var CategoryFilter_default = CategoryFilter;
export {
  CategoryFilter_default as default
};
