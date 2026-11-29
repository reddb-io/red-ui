import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { untrack } from "svelte";
import { afterFormReset, associatedForm } from "./core/native-controls.js";
import { toggleGroupTarget, toggleGroupValue } from "./core/toggle-group.js";
import Fieldset from "./Fieldset.svelte-component.js";
import ToggleButton from "./ToggleButton.svelte-component.js";
import { toggleGroup } from "./toggle-group.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "legend",
  "options",
  "value",
  "defaultValue",
  "name",
  "disabled",
  "help",
  "error",
  "class",
  "listClass",
  "optionClass",
  "onvaluechange"
]);
var root = $.from_html(`<input type="hidden"/>`);
var root_1 = $.from_html(`<div role="group"></div> <!>`, 1);
function ToggleGroup($$anchor, $$props) {
  $.push($$props, true);
  let value = $.prop($$props, "value", 15), disabled = $.prop($$props, "disabled", 3, false), rest = $.rest_props($$props, rest_excludes);
  const styles = $.derived(() => toggleGroup({ invalid: Boolean($$props.error) }));
  const initial = untrack(() => value() ?? $$props.defaultValue);
  let local = $.state($.proxy(initial));
  const selected = $.derived(() => toggleGroupValue($$props.options, value() ?? $.get(local)));
  let element = $.state(void 0);
  let list;
  $.user_effect(() => afterFormReset(associatedForm($.get(element), $$props.form), () => {
    $.set(local, initial, true);
    value(initial);
  }));
  function choose(option) {
    if (disabled() || $.get(element)?.matches(":disabled") || option.disabled || option.value === $.get(selected)) return;
    value(option.value);
    $$props.onvaluechange?.(option.value);
  }
  function move(event, current) {
    if (disabled() || $.get(element)?.matches(":disabled")) return;
    const next = toggleGroupTarget($$props.options, current, event.key, getComputedStyle(list).direction === "rtl");
    if (next === void 0) return;
    event.preventDefault();
    choose($$props.options[next]);
    list.querySelectorAll("button")[next]?.focus();
  }
  {
    const children = ($$anchor2, control = $.noop) => {
      var fragment_1 = root_1();
      var div = $.first_child(fragment_1);
      $.each(div, 23, () => $$props.options, (option) => option.value, ($$anchor3, option, index) => {
        {
          let $02 = $.derived(() => $.get(option).value === $.get(selected));
          let $1 = $.derived(() => disabled() || $.get(option).disabled);
          let $2 = $.derived(() => $.get(styles).option({ class: $$props.optionClass }));
          let $3 = $.derived(() => $.get(option).value === $.get(selected) ? 0 : -1);
          ToggleButton($$anchor3, $.spread_props(control, {
            get label() {
              return $.get(option).label;
            },
            get pressed() {
              return $.get($02);
            },
            allowUnpress: false,
            get disabled() {
              return $.get($1);
            },
            get class() {
              return $.get($2);
            },
            get tabindex() {
              return $.get($3);
            },
            get "data-toggle-value"() {
              return $.get(option).value;
            },
            onclick: () => choose($.get(option)),
            onkeydown: (event) => move(event, $.get(index))
          }));
        }
      });
      $.reset(div);
      $.bind_this(div, ($$value) => list = $$value, () => list);
      var node = $.sibling(div, 2);
      {
        var consequent = ($$anchor3) => {
          var input = root();
          $.remove_input_defaults(input);
          $.template_effect(() => {
            $.set_attribute(input, "name", $$props.name);
            $.set_value(input, $.get(selected));
            input.disabled = disabled();
            $.set_attribute(input, "form", $$props.form);
          });
          $.append($$anchor3, input);
        };
        $.if(node, ($$render) => {
          if ($$props.name) $$render(consequent);
        });
      }
      $.template_effect(
        ($02) => {
          $.set_class(div, 1, $02);
          $.set_attribute(div, "aria-label", $$props.legend);
        },
        [
          () => $.clsx($.get(styles).list({ class: $$props.listClass }))
        ]
      );
      $.append($$anchor2, fragment_1);
    };
    let $0 = $.derived(() => $.get(styles).root({ class: $$props.class }));
    Fieldset($$anchor, $.spread_props(() => rest, {
      get legend() {
        return $$props.legend;
      },
      get disabled() {
        return disabled();
      },
      get help() {
        return $$props.help;
      },
      get error() {
        return $$props.error;
      },
      get class() {
        return $.get($0);
      },
      "data-toggle-group": true,
      get ref() {
        return $.get(element);
      },
      set ref($$value) {
        $.set(element, $$value, true);
      },
      children,
      $$slots: { default: true }
    }));
  }
  $.pop();
}
export {
  ToggleGroup as default
};
