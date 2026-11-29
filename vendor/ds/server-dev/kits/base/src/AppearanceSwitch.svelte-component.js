AppearanceSwitch[$.FILENAME] = "kits/base/src/AppearanceSwitch.svelte";
import * as $ from "svelte/internal/server";
import { onMount, untrack } from "svelte";
import {
  appearancePersistence,
  appearanceValue,
  commitAppearance
} from "./core/appearance-switch.js";
import Field from "./Field.svelte-component.js";
import Select from "./Select.svelte-component.js";
import { appearanceStorageKey } from "./appearance-switch.behavior.js";
function AppearanceSwitch($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        label,
        axis,
        options,
        value = void 0,
        defaultValue,
        root,
        storage,
        persistKey,
        class: className,
        onvaluechange,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const initial = untrack(() => appearanceValue(options, value, defaultValue));
      let local = initial;
      let initialized = false;
      const selected = $.derived(() => appearanceValue(options, value ?? local));
      const key = $.derived(() => persistKey ?? appearanceStorageKey(axis));
      let scope;
      function commit(next) {
        if (!options.some((option) => !option.disabled && option.value === next)) return;
        local = next;
        value = next;
        commitAppearance(root ?? globalThis.document?.documentElement, axis, next, appearancePersistence(storage), key());
        onvaluechange?.(next);
      }
      onMount(() => {
        initialized = true;
      });
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        {
          let children = function($$renderer4, control) {
            $.validate_snippet_args($$renderer4);
            var bind_get = () => selected();
            var bind_set = (next) => {
              local = String(next ?? "");
              value = local;
            };
            Select($$renderer4, $.spread_props([
              rest,
              control,
              {
                "data-appearance-switch": true,
                "data-appearance-axis": axis,
                class: className,
                get value() {
                  return bind_get();
                },
                set value($$value) {
                  bind_set($$value);
                },
                defaultValue: initial,
                onvaluechange: commit,
                children: $.prevent_snippet_stringification(($$renderer5) => {
                  $$renderer5.push(`<!--[-->`);
                  const each_array = $.ensure_array_like(options);
                  for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
                    let option = each_array[$$index];
                    $$renderer5.option({ value: option.value, disabled: option.disabled }, ($$renderer6) => {
                      $.push_element($$renderer6, "option", 69, 8);
                      $$renderer6.push(`${$.escape(option.label)}`);
                      $.pop_element();
                    });
                  }
                  $$renderer5.push(`<!--]-->`);
                }),
                $$slots: { default: true }
              }
            ]));
          };
          $.prevent_snippet_stringification(children);
          Field($$renderer3, {
            label,
            id: rest.id ?? void 0,
            children,
            $$slots: { default: true }
          });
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
    AppearanceSwitch
  );
}
AppearanceSwitch.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var AppearanceSwitch_default = AppearanceSwitch;
export {
  AppearanceSwitch_default as default
};
