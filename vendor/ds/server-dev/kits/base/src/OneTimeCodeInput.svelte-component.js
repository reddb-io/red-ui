OneTimeCodeInput[$.FILENAME] = "kits/base/src/OneTimeCodeInput.svelte";
import * as $ from "svelte/internal/server";
import { untrack } from "svelte";
import Fieldset from "./Fieldset.svelte-component.js";
import { oneTimeCodeInput } from "./one-time-code-input.variants.js";
import { codeLength, codeCharacters, codeSegments } from "./core/one-time-code.js";
function OneTimeCodeInput($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const generatedId = $.props_id($$renderer2);
      let {
        label,
        name,
        length = 6,
        value = void 0,
        defaultValue = "",
        help,
        error,
        required = false,
        inputmode = "numeric",
        pattern = "[0-9]*",
        id,
        oncomplete,
        onvaluechange,
        class: className,
        segmentClass,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const idPrefix = $.derived(() => id ?? `${generatedId}-segment`);
      const helpId = $.derived(() => `${idPrefix()}-help`);
      const errorId = $.derived(() => `${idPrefix()}-error`);
      const describedBy = $.derived(() => [help ? helpId() : void 0, error ? errorId() : void 0].filter(Boolean).join(" ") || void 0);
      const count = $.derived(() => codeLength(length));
      const initial = untrack(() => (value ?? defaultValue).slice(0, count()));
      const current = $.derived(() => (value ?? initial).slice(0, count()));
      let segmentValues = untrack(() => codeSegments(initial, count()));
      let controls = [];
      const styles = oneTimeCodeInput();
      function publish() {
        const before = current();
        value = segmentValues.join("");
        if (value !== before) onvaluechange?.(value);
        if (segmentValues.every(Boolean)) oncomplete?.(value);
      }
      function focus(index) {
        controls[Math.max(0, Math.min(index, count() - 1))]?.focus();
      }
      function handleInput(event, index) {
        const input = event.currentTarget;
        const character = codeCharacters(input.value, input.value.length).at(-1) ?? "";
        input.value = character;
        segmentValues[index] = character;
        publish();
        if (character) focus(index + 1);
      }
      function handlePaste(event, index) {
        const pasted = event.clipboardData?.getData("text") ?? "";
        const characters = codeCharacters(pasted, count() - index);
        if (characters.length === 0) return;
        event.preventDefault();
        for (const [offset, character] of characters.entries()) {
          segmentValues[index + offset] = character;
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
          focus(count() - 1);
        } else if (event.key === "Backspace" && !segmentValues[index]) {
          focus(index - 1);
        }
      }
      Fieldset($$renderer2, $.spread_props([
        rest,
        {
          legend: label,
          class: styles.root({ class: className }),
          "data-one-time-code-input": true,
          "aria-invalid": error ? "true" : void 0,
          children: $.prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<div${$.attr_class($.clsx(styles.list()))} data-otp-list="">`);
            $.push_element($$renderer3, "div", 148, 2);
            $$renderer3.push(`<!--[-->`);
            const each_array = $.ensure_array_like(segmentValues);
            for (let index = 0, $$length = each_array.length; index < $$length; index++) {
              let character = each_array[index];
              $$renderer3.push(`<input${$.attr("id", `${idPrefix()}-${index}`)} type="text"${$.attr("value", character)}${$.attr("maxlength", 1)}${$.attr("inputmode", inputmode)}${$.attr("pattern", pattern)}${$.attr("autocomplete", index === 0 ? "one-time-code" : "off")}${$.attr("required", required, true)}${$.attr("form", rest.form)}${$.attr("aria-label", `Digit ${index + 1} of ${count()}`)}${$.attr("aria-describedby", describedBy())}${$.attr("aria-invalid", error ? "true" : void 0)} data-otp-segment=""${$.attr_class($.clsx(styles.segment({ class: segmentClass })))}/>`);
              $.push_element($$renderer3, "input", 150, 6);
              $.pop_element();
            }
            $$renderer3.push(`<!--]--></div>`);
            $.pop_element();
            $$renderer3.push(` `);
            if (name) {
              $$renderer3.push(`<!--[0--><input type="hidden"${$.attr("name", name)}${$.attr("value", current())}${$.attr("form", rest.form)}/>`);
              $.push_element($$renderer3, "input", 173, 12);
              $.pop_element();
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]--> `);
            if (help) {
              $$renderer3.push(`<!--[0--><p${$.attr_class($.clsx(styles.help()))}${$.attr("id", helpId())}>`);
              $.push_element($$renderer3, "p", 174, 12);
              $$renderer3.push(`${$.escape(help)}</p>`);
              $.pop_element();
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]--> `);
            if (error) {
              $$renderer3.push(`<!--[0--><p${$.attr_class($.clsx(styles.error()))}${$.attr("id", errorId())} role="alert">`);
              $.push_element($$renderer3, "p", 175, 13);
              $$renderer3.push(`${$.escape(error)}</p>`);
              $.pop_element();
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]-->`);
          }),
          $$slots: { default: true }
        }
      ]));
      $.bind_props($$props, { value });
    },
    OneTimeCodeInput
  );
}
OneTimeCodeInput.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var OneTimeCodeInput_default = OneTimeCodeInput;
export {
  OneTimeCodeInput_default as default
};
