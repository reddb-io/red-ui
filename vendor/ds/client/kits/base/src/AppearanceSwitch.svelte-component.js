import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { onMount, untrack } from "svelte";
import {
  appearancePersistence,
  appearanceValue,
  commitAppearance,
  readAppearance
} from "./core/appearance-switch.js";
import Field from "./Field.svelte-component.js";
import Select from "./Select.svelte-component.js";
import { appearanceStorageKey } from "./appearance-switch.behavior.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "label",
  "axis",
  "options",
  "value",
  "defaultValue",
  "root",
  "storage",
  "persistKey",
  "class",
  "onvaluechange"
]);
var root_1 = $.from_html(`<option> </option>`);
function AppearanceSwitch($$anchor, $$props) {
  $.push($$props, true);
  let value = $.prop($$props, "value", 15), rest = $.rest_props($$props, rest_excludes);
  const initial = untrack(() => appearanceValue($$props.options, value(), $$props.defaultValue));
  let local = $.state($.proxy(initial));
  let initialized = $.state(false);
  const selected = $.derived(() => appearanceValue($$props.options, value() ?? $.get(local)));
  const key = $.derived(() => $$props.persistKey ?? appearanceStorageKey($$props.axis));
  let scope;
  function commit(next) {
    if (!$$props.options.some((option) => !option.disabled && option.value === next)) return;
    $.set(local, next, true);
    value(next);
    commitAppearance($$props.root ?? globalThis.document?.documentElement, $$props.axis, next, appearancePersistence($$props.storage), $.get(key));
    $$props.onvaluechange?.(next);
  }
  onMount(() => {
    $.set(initialized, true);
  });
  $.user_effect(() => {
    if (!$.get(initialized)) return;
    const persistence = appearancePersistence($$props.storage);
    const changed = !scope || scope.axis !== $$props.axis || scope.key !== $.get(key) || scope.storage !== $$props.storage;
    scope = {
      axis: $$props.axis,
      key: $.get(key),
      storage: $$props.storage
    };
    const next = changed ? appearanceValue($$props.options, readAppearance(persistence, $.get(key)), $.get(selected)) : $.get(selected);
    if (next !== void 0 && next !== $.get(selected)) {
      $.set(local, next, true);
      value(next);
    }
    commitAppearance($$props.root ?? globalThis.document?.documentElement, $$props.axis, next, persistence, $.get(key));
  });
  {
    const children = ($$anchor2, control = $.noop) => {
      var bind_get = () => $.get(selected);
      var bind_set = (next) => {
        $.set(local, String(next ?? ""), true);
        value($.get(local));
      };
      Select($$anchor2, $.spread_props(() => rest, control, {
        "data-appearance-switch": true,
        get "data-appearance-axis"() {
          return $$props.axis;
        },
        get class() {
          return $$props.class;
        },
        get value() {
          return bind_get();
        },
        set value($$value) {
          bind_set($$value);
        },
        get defaultValue() {
          return initial;
        },
        onvaluechange: commit,
        children: ($$anchor3, $$slotProps) => {
          var fragment_2 = $.comment();
          var node = $.first_child(fragment_2);
          $.each(node, 17, () => $$props.options, (option) => option.value, ($$anchor4, option) => {
            var option_1 = root_1();
            var text = $.only_child(option_1, true);
            var option_1_value = {};
            $.template_effect(() => {
              option_1.disabled = $.get(option).disabled;
              $.set_text(text, $.get(option).label);
              if (option_1_value !== (option_1_value = $.get(option).value)) {
                option_1.value = (option_1.__value = option_1_value) ?? "";
              }
            });
            $.append($$anchor4, option_1);
          });
          $.append($$anchor3, fragment_2);
        },
        $$slots: { default: true }
      }));
    };
    let $0 = $.derived(() => $$props.id ?? void 0);
    Field($$anchor, {
      get label() {
        return $$props.label;
      },
      get id() {
        return $.get($0);
      },
      children,
      $$slots: { default: true }
    });
  }
  $.pop();
}
export {
  AppearanceSwitch as default
};
