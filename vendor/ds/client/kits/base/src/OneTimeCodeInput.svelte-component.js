import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { untrack } from "svelte";
import Fieldset from "./Fieldset.svelte-component.js";
import { oneTimeCodeInput } from "./one-time-code-input.variants.js";
import { codeLength, codeCharacters, codeSegments } from "./core/one-time-code.js";
import { afterFormReset, associatedForm } from "./core/native-controls.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "label",
  "name",
  "length",
  "value",
  "defaultValue",
  "help",
  "error",
  "required",
  "inputmode",
  "pattern",
  "id",
  "oncomplete",
  "onvaluechange",
  "class",
  "segmentClass"
]);
var root = $.from_html(`<input type="text" data-otp-segment=""/>`);
var root_1 = $.from_html(`<input type="hidden"/>`);
var root_2 = $.from_html(`<p> </p>`);
var root_3 = $.from_html(`<p role="alert"> </p>`);
var root_4 = $.from_html(`<div data-otp-list=""></div> <!> <!> <!>`, 1);
function OneTimeCodeInput($$anchor, $$props) {
  const generatedId = $.props_id();
  $.push($$props, true);
  let length = $.prop($$props, "length", 3, 6), value = $.prop($$props, "value", 15), defaultValue = $.prop($$props, "defaultValue", 3, ""), required = $.prop($$props, "required", 3, false), inputmode = $.prop($$props, "inputmode", 3, "numeric"), pattern = $.prop($$props, "pattern", 3, "[0-9]*"), rest = $.rest_props($$props, rest_excludes);
  const idPrefix = $.derived(() => $$props.id ?? `${generatedId}-segment`);
  const helpId = $.derived(() => `${$.get(idPrefix)}-help`);
  const errorId = $.derived(() => `${$.get(idPrefix)}-error`);
  const describedBy = $.derived(() => [
    $$props.help ? $.get(helpId) : void 0,
    $$props.error ? $.get(errorId) : void 0
  ].filter(Boolean).join(" ") || void 0);
  const count = $.derived(() => codeLength(length()));
  const initial = untrack(() => (value() ?? defaultValue()).slice(0, $.get(count)));
  const current = $.derived(() => (value() ?? initial).slice(0, $.get(count)));
  let segmentValues = $.state($.proxy(untrack(() => codeSegments(initial, $.get(count)))));
  let controls = $.proxy([]);
  const styles = oneTimeCodeInput();
  $.user_effect(() => {
    const joined = $.get(segmentValues).join("");
    if ($.get(current) !== joined || $.get(segmentValues).length !== $.get(count)) {
      $.set(segmentValues, codeSegments($.get(current), $.get(count)), true);
    }
  });
  $.user_effect(() => {
    return afterFormReset(associatedForm(controls[0], $$props.form), () => {
      value(initial.slice(0, $.get(count)));
      $.set(segmentValues, codeSegments(value(), $.get(count)), true);
      $.get(segmentValues).forEach((character, index) => {
        if (controls[index]) controls[index].value = character;
      });
    });
  });
  function publish() {
    const before = $.get(current);
    value($.get(segmentValues).join(""));
    if (value() !== before) $$props.onvaluechange?.(value());
    if ($.get(segmentValues).every(Boolean)) $$props.oncomplete?.(value());
  }
  function focus(index) {
    controls[Math.max(0, Math.min(index, $.get(count) - 1))]?.focus();
  }
  function handleInput(event, index) {
    const input = event.currentTarget;
    const character = codeCharacters(input.value, input.value.length).at(-1) ?? "";
    input.value = character;
    $.get(segmentValues)[index] = character;
    publish();
    if (character) focus(index + 1);
  }
  function handlePaste(event, index) {
    const pasted = event.clipboardData?.getData("text") ?? "";
    const characters = codeCharacters(pasted, $.get(count) - index);
    if (characters.length === 0) return;
    event.preventDefault();
    for (const [offset, character] of characters.entries()) {
      $.get(segmentValues)[index + offset] = character;
    }
    publish();
    focus(index + characters.length - 1);
  }
  function handleKeydown(event, index) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      focus(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focus(index + 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      focus(0);
    } else if (event.key === "End") {
      event.preventDefault();
      focus($.get(count) - 1);
    } else if (event.key === "Backspace" && !$.get(segmentValues)[index]) {
      focus(index - 1);
    }
  }
  {
    let $0 = $.derived(() => styles.root({ class: $$props.class }));
    let $1 = $.derived(() => $$props.error ? "true" : void 0);
    Fieldset($$anchor, $.spread_props(() => rest, {
      get legend() {
        return $$props.label;
      },
      get class() {
        return $.get($0);
      },
      "data-one-time-code-input": true,
      get "aria-invalid"() {
        return $.get($1);
      },
      children: ($$anchor2, $$slotProps) => {
        var fragment_1 = root_4();
        var div = $.first_child(fragment_1);
        $.each(div, 21, () => $.get(segmentValues), $.index, ($$anchor3, character, index) => {
          var input_1 = root();
          $.remove_input_defaults(input_1);
          $.set_attribute(input_1, "maxlength", 1);
          $.set_attribute(input_1, "autocomplete", index === 0 ? "one-time-code" : "off");
          $.bind_this(input_1, ($$value, index2) => controls[index2] = $$value, (index2) => controls?.[index2], () => [index]);
          $.template_effect(
            ($02) => {
              $.set_attribute(input_1, "id", `${$.get(idPrefix)}-${index}`);
              $.set_value(input_1, $.get(character));
              $.set_attribute(input_1, "inputmode", inputmode());
              $.set_attribute(input_1, "pattern", pattern());
              input_1.required = required();
              $.set_attribute(input_1, "form", $$props.form);
              $.set_attribute(input_1, "aria-label", `Digit ${index + 1} of ${$.get(count)}`);
              $.set_attribute(input_1, "aria-describedby", $.get(describedBy));
              $.set_attribute(input_1, "aria-invalid", $$props.error ? "true" : void 0);
              $.set_class(input_1, 1, $02);
            },
            [
              () => $.clsx(styles.segment({ class: $$props.segmentClass }))
            ]
          );
          $.delegated("input", input_1, (event) => handleInput(event, index));
          $.event("paste", input_1, (event) => handlePaste(event, index));
          $.delegated("keydown", input_1, (event) => handleKeydown(event, index));
          $.append($$anchor3, input_1);
        });
        $.reset(div);
        var node = $.sibling(div, 2);
        {
          var consequent = ($$anchor3) => {
            var input_2 = root_1();
            $.remove_input_defaults(input_2);
            $.template_effect(() => {
              $.set_attribute(input_2, "name", $$props.name);
              $.set_value(input_2, $.get(current));
              $.set_attribute(input_2, "form", $$props.form);
            });
            $.append($$anchor3, input_2);
          };
          $.if(node, ($$render) => {
            if ($$props.name) $$render(consequent);
          });
        }
        var node_1 = $.sibling(node, 2);
        {
          var consequent_1 = ($$anchor3) => {
            var p = root_2();
            var text = $.only_child(p, true);
            $.template_effect(
              ($02) => {
                $.set_class(p, 1, $02);
                $.set_attribute(p, "id", $.get(helpId));
                $.set_text(text, $$props.help);
              },
              [() => $.clsx(styles.help())]
            );
            $.append($$anchor3, p);
          };
          $.if(node_1, ($$render) => {
            if ($$props.help) $$render(consequent_1);
          });
        }
        var node_2 = $.sibling(node_1, 2);
        {
          var consequent_2 = ($$anchor3) => {
            var p_1 = root_3();
            var text_1 = $.only_child(p_1, true);
            $.template_effect(
              ($02) => {
                $.set_class(p_1, 1, $02);
                $.set_attribute(p_1, "id", $.get(errorId));
                $.set_text(text_1, $$props.error);
              },
              [() => $.clsx(styles.error())]
            );
            $.append($$anchor3, p_1);
          };
          $.if(node_2, ($$render) => {
            if ($$props.error) $$render(consequent_2);
          });
        }
        $.template_effect(($02) => $.set_class(div, 1, $02), [() => $.clsx(styles.list())]);
        $.append($$anchor2, fragment_1);
      },
      $$slots: { default: true }
    }));
  }
  $.pop();
}
$.delegate(["input", "keydown"]);
export {
  OneTimeCodeInput as default
};
