import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { untrack } from "svelte";
import { Checkbox, Fieldset, afterFormReset, associatedForm } from "@reddb-io/design-system/base";
import { warnDeprecated } from "@reddb-io/design-system/base";
import { categoryValues } from "../core/category-filter.js";
import { categoryFilter } from "./category-filter.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "legend",
  "options",
  "value",
  "values",
  "name",
  "disabled",
  "class",
  "listClass",
  "optionClass",
  "onvaluechange",
  "onvalueschange"
]);
var root = $.from_html(`<div data-category-filter-list=""></div>`);
function CategoryFilter($$anchor, $$props) {
  $.push($$props, true);
  let value = $.prop($$props, "value", 15), values = $.prop($$props, "values", 15), disabled = $.prop($$props, "disabled", 3, false), rest = $.rest_props($$props, rest_excludes);
  const styles = categoryFilter();
  const aliased = untrack(() => value() === void 0 && values() !== void 0);
  const active = $.derived(() => (aliased ? values() : value()) ?? []);
  let element = $.state(void 0);
  const initial = untrack(() => [...$.get(active)]);
  $.user_effect(() => afterFormReset(associatedForm($.get(element), $$props.form), () => {
    if (aliased) values([...initial]);
    else value([...initial]);
  }));
  $.user_effect(() => {
    if (aliased) warnDeprecated("CategoryFilter", "values", "value (bind:value)");
    if ($$props.onvalueschange) warnDeprecated("CategoryFilter", "onvalueschange", "onvaluechange");
  });
  function change(option, checked) {
    const next = categoryValues($.get(active), option, checked);
    if (aliased) values(next);
    else value(next);
    $$props.onvaluechange?.([...next]);
    $$props.onvalueschange?.([...next]);
  }
  {
    let $0 = $.derived(() => styles.root({ class: $$props.class }));
    Fieldset($$anchor, $.spread_props(() => rest, {
      get legend() {
        return $$props.legend;
      },
      get disabled() {
        return disabled();
      },
      "data-category-filter": true,
      get class() {
        return $.get($0);
      },
      get ref() {
        return $.get(element);
      },
      set ref($$value) {
        $.set(element, $$value, true);
      },
      children: ($$anchor2, $$slotProps) => {
        var div = root();
        $.each(div, 21, () => $$props.options, (option) => option.value, ($$anchor3, option) => {
          {
            let $02 = $.derived(() => $.get(active).includes($.get(option).value));
            let $1 = $.derived(() => disabled() || $.get(option).disabled);
            let $2 = $.derived(() => styles.option({ class: $$props.optionClass }));
            Checkbox($$anchor3, {
              get label() {
                return $.get(option).label;
              },
              get name() {
                return $$props.name;
              },
              get value() {
                return $.get(option).value;
              },
              get checked() {
                return $.get($02);
              },
              get disabled() {
                return $.get($1);
              },
              get fieldClass() {
                return $.get($2);
              },
              oncheckedchange: (checked) => change($.get(option).value, checked)
            });
          }
        });
        $.reset(div);
        $.template_effect(($02) => $.set_class(div, 1, $02), [() => $.clsx(styles.list({ class: $$props.listClass }))]);
        $.append($$anchor2, div);
      },
      $$slots: { default: true }
    }));
  }
  $.pop();
}
export {
  CategoryFilter as default
};
