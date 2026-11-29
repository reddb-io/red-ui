ToggleGroup[$.FILENAME] = "kits/base/src/ToggleGroup.svelte";
import * as $ from "svelte/internal/server";
import { untrack } from "svelte";
import { toggleGroupTarget, toggleGroupValue } from "./core/toggle-group.js";
import Fieldset from "./Fieldset.svelte-component.js";
import ToggleButton from "./ToggleButton.svelte-component.js";
import { toggleGroup } from "./toggle-group.variants.js";
function ToggleGroup($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        legend,
        options,
        value = void 0,
        defaultValue,
        name,
        disabled = false,
        help,
        error,
        class: className,
        listClass,
        optionClass,
        onvaluechange,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const styles = $.derived(() => toggleGroup({ invalid: Boolean(error) }));
      const initial = untrack(() => value ?? defaultValue);
      let local = initial;
      const selected = $.derived(() => toggleGroupValue(options, value ?? local));
      let element = void 0;
      let list;
      function choose(option) {
        if (disabled || element?.matches(":disabled") || option.disabled || option.value === selected()) return;
        value = option.value;
        onvaluechange?.(option.value);
      }
      function move(event, current) {
        if (disabled || element?.matches(":disabled")) return;
        const next = toggleGroupTarget(options, current, event.key, getComputedStyle(list).direction === "rtl");
        if (next === void 0) return;
        event.preventDefault();
        choose(options[next]);
        list.querySelectorAll("button")[next]?.focus();
      }
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        {
          let children = function($$renderer4, control) {
            $.validate_snippet_args($$renderer4);
            $$renderer4.push(`<div${$.attr_class($.clsx(styles().list({ class: listClass })))} role="group"${$.attr("aria-label", legend)}>`);
            $.push_element($$renderer4, "div", 59, 4);
            $$renderer4.push(`<!--[-->`);
            const each_array = $.ensure_array_like(options);
            for (let index = 0, $$length = each_array.length; index < $$length; index++) {
              let option = each_array[index];
              ToggleButton($$renderer4, $.spread_props([
                control,
                {
                  label: option.label,
                  pressed: option.value === selected(),
                  allowUnpress: false,
                  disabled: disabled || option.disabled,
                  class: styles().option({ class: optionClass }),
                  tabindex: option.value === selected() ? 0 : -1,
                  "data-toggle-value": option.value,
                  onclick: () => choose(option),
                  onkeydown: (event) => move(event, index)
                }
              ]));
            }
            $$renderer4.push(`<!--]--></div>`);
            $.pop_element();
            $$renderer4.push(` `);
            if (name) {
              $$renderer4.push(`<!--[0--><input type="hidden"${$.attr("name", name)}${$.attr("value", selected())}${$.attr("disabled", disabled, true)}${$.attr("form", rest.form)}/>`);
              $.push_element($$renderer4, "input", 76, 6);
              $.pop_element();
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]-->`);
          };
          $.prevent_snippet_stringification(children);
          Fieldset($$renderer3, $.spread_props([
            rest,
            {
              legend,
              disabled,
              help,
              error,
              class: styles().root({ class: className }),
              "data-toggle-group": true,
              get ref() {
                return element;
              },
              set ref($$value) {
                element = $$value;
                $$settled = false;
              },
              children,
              $$slots: { default: true }
            }
          ]));
        }
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      $.bind_props($$props, { value });
    },
    ToggleGroup
  );
}
ToggleGroup.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var ToggleGroup_default = ToggleGroup;
export {
  ToggleGroup_default as default
};
