CodeField[$.FILENAME] = "kits/data/src/CodeField.svelte";
import * as $ from "svelte/internal/server";
import { tick } from "svelte";
import { variableTokenGrammar } from "./code-field.js";
import { variableTokenGrammar as variableTokenGrammar2 } from "./code-field.js";
function CodeField($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const uid = $.props_id($$renderer2);
      let {
        label,
        value = "",
        onvaluechange,
        onValue,
        grammar,
        resolved = [],
        suggestions = [],
        gutter = false,
        rows = 5,
        id,
        name,
        placeholder,
        help,
        required = false,
        disabled = false,
        class: className = "",
        inputClass = ""
      } = $$props;
      const inputId = $.derived(() => id ?? `${uid}-input`);
      const helpId = `${uid}-help`;
      const listboxId = `${uid}-suggestions`;
      const activeGrammar = $.derived(() => grammar ?? variableTokenGrammar(resolved));
      const tokens = $.derived(() => activeGrammar().tokenize(value));
      const lineNumbers = $.derived(() => Array.from({ length: value.split("\n").length }, (_, index) => index + 1));
      const normalizedSuggestions = $.derived(() => suggestions.map((suggestion) => typeof suggestion === "string" ? { value: suggestion, label: suggestion } : suggestion));
      let inputElement = void 0;
      let highlightElement = void 0;
      let gutterElement = void 0;
      let completion = null;
      let activeIndex = -1;
      const filteredSuggestions = $.derived(() => {
        if (!completion) return [];
        const query = completion.query.toLocaleLowerCase();
        return normalizedSuggestions().filter((suggestion) => suggestion.value.toLocaleLowerCase().startsWith(query));
      });
      const open = $.derived(() => !disabled && completion !== null && filteredSuggestions().length > 0);
      function optionId(index) {
        return `${uid}-suggestion-${index}`;
      }
      function tokenClass(kind, state) {
        if (state === "resolved") {
          return "text-[var(--reddb-color-feedback-success-foreground)]";
        }
        if (state === "unresolved") {
          return "text-[var(--reddb-color-feedback-danger-foreground)] underline decoration-wavy";
        }
        return kind === "text" ? "text-foreground" : "text-primary-text";
      }
      function syncScroll() {
        if (!inputElement || !highlightElement) return;
        highlightElement.scrollLeft = inputElement.scrollLeft;
        highlightElement.scrollTop = inputElement.scrollTop;
        if (gutterElement) gutterElement.scrollTop = inputElement.scrollTop;
      }
      function refreshCompletion(element = inputElement) {
        if (!element || disabled || normalizedSuggestions().length === 0) {
          completion = null;
          activeIndex = -1;
          return;
        }
        completion = activeGrammar().completionAt?.(value, element.selectionStart ?? value.length) ?? null;
        activeIndex = -1;
      }
      function reportValue() {
        onvaluechange?.(value);
        onValue?.(value);
      }
      function handleInput(event) {
        const element = event.currentTarget;
        value = element.value;
        reportValue();
        refreshCompletion(element);
        syncScroll();
      }
      function moveActive(direction) {
        if (filteredSuggestions().length === 0) return;
        let next = activeIndex;
        for (let count = 0; count < filteredSuggestions().length; count += 1) {
          next = (next + direction + filteredSuggestions().length) % filteredSuggestions().length;
          if (!filteredSuggestions()[next]?.disabled) {
            activeIndex = next;
            return;
          }
        }
      }
      function choose(index) {
        const suggestion = filteredSuggestions()[index];
        if (disabled || !suggestion || suggestion.disabled || !completion) return;
        const result = activeGrammar().complete?.(value, completion, suggestion.value) ?? {
          value: value.slice(0, completion.replaceStart) + suggestion.value + value.slice(completion.replaceEnd),
          cursor: completion.replaceStart + suggestion.value.length
        };
        value = result.value;
        reportValue();
        completion = null;
        activeIndex = -1;
        void tick().then(() => {
          inputElement?.focus();
          inputElement?.setSelectionRange(result.cursor, result.cursor);
          syncScroll();
        });
      }
      function handleKeydown(event) {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          if (!open()) refreshCompletion(event.currentTarget);
          if (!open()) return;
          event.preventDefault();
          moveActive(event.key === "ArrowDown" ? 1 : -1);
        } else if ((event.key === "Enter" || event.key === "Tab") && open() && activeIndex >= 0) {
          event.preventDefault();
          choose(activeIndex);
        } else if (event.key === "Escape" && open()) {
          event.preventDefault();
          completion = null;
          activeIndex = -1;
        }
      }
      const controlClass = $.derived(() => gutter ? "min-h-[calc(var(--reddb-spatial-control-height-lg)*3)]" : "h-[var(--reddb-spatial-control-height-md)]");
      const paddingClass = $.derived(() => gutter ? "py-[var(--reddb-spatial-inset-sm)] pr-[var(--reddb-spatial-inset-md)] pl-[calc(3ch+var(--reddb-spatial-inset-lg))]" : "px-[var(--reddb-spatial-inset-md)] py-0");
      const lineClass = $.derived(() => gutter ? "leading-relaxed" : "leading-[calc(var(--reddb-spatial-control-height-md)-2px)]");
      $$renderer2.push(`<div data-code-field=""${$.attr("data-mode", gutter ? "gutter" : "single-line")}${$.attr_class($.clsx(`grid gap-[var(--reddb-spatial-gap-sm)] ${className}`.trim()))}>`);
      $.push_element($$renderer2, "div", 203, 0);
      $$renderer2.push(`<label${$.attr("for", inputId())} class="text-sm font-medium text-foreground">`);
      $.push_element($$renderer2, "label", 204, 2);
      $$renderer2.push(`${$.escape(label)}`);
      if (required) {
        $$renderer2.push(`<!--[0--><span aria-hidden="true">`);
        $.push_element($$renderer2, "span", 205, 25);
        $$renderer2.push(`*</span>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></label>`);
      $.pop_element();
      $$renderer2.push(` <div class="relative">`);
      $.push_element($$renderer2, "div", 208, 2);
      $$renderer2.push(`<div${$.attr_class(`relative overflow-visible rounded-md ${gutter ? "border border-control-edge" : ""} bg-background font-mono text-editable-md text-foreground focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus ${controlClass()}`)}>`);
      $.push_element($$renderer2, "div", 209, 4);
      if (gutter) {
        $$renderer2.push(`<!--[0--><div data-code-gutter="" aria-hidden="true" class="pointer-events-none absolute inset-y-0 left-0 z-10 w-[calc(3ch+var(--reddb-spatial-inset-md))] overflow-hidden border-r border-muted bg-muted py-[var(--reddb-spatial-inset-sm)] text-right leading-relaxed text-ink-muted select-none">`);
        $.push_element($$renderer2, "div", 213, 8);
        $$renderer2.push(`<!--[-->`);
        const each_array = $.ensure_array_like(lineNumbers());
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let line = each_array[$$index];
          $$renderer2.push(`<span data-code-line-number="" class="block pr-[var(--reddb-spatial-gap-sm)]">`);
          $.push_element($$renderer2, "span", 220, 12);
          $$renderer2.push(`${$.escape(line)}</span>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> <pre data-code-highlight="" aria-hidden="true"${$.attr_class(`pointer-events-none absolute inset-0 m-0 box-border overflow-hidden whitespace-pre ${gutter ? "" : "border border-transparent"} ${paddingClass()} ${lineClass()}`)}>`);
      $.push_element($$renderer2, "pre", 225, 6);
      $$renderer2.push(`<!--[-->`);
      const each_array_1 = $.ensure_array_like(tokens());
      for (let index = 0, $$length = each_array_1.length; index < $$length; index++) {
        let token = each_array_1[index];
        $$renderer2.push(`<span data-code-token=""${$.attr("data-token-kind", token.kind)}${$.attr("data-token-state", token.state)}${$.attr_class($.clsx(tokenClass(token.kind, token.state)))}>`);
        $.push_element($$renderer2, "span", 230, 78);
        $$renderer2.push(`${$.escape(token.value)}</span>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></pre>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (gutter) {
        $$renderer2.push(`<!--[0--><textarea${$.attr("id", inputId())}${$.attr("name", name)}${$.attr("placeholder", placeholder)}${$.attr("required", required, true)}${$.attr("disabled", disabled, true)}${$.attr("rows", rows)} aria-autocomplete="list"${$.attr("aria-controls", open() ? listboxId : void 0)}${$.attr("aria-activedescendant", open() && activeIndex >= 0 ? optionId(activeIndex) : void 0)}${$.attr("aria-describedby", help ? helpId : void 0)} autocomplete="off" autocapitalize="off" spellcheck="false" data-code-input=""${$.attr_class($.clsx(`relative z-10 block min-h-[inherit] w-full resize-y border-0 bg-transparent text-editable-md text-transparent caret-foreground outline-hidden placeholder:text-ink-muted disabled:cursor-not-allowed disabled:opacity-50 ${paddingClass()} leading-relaxed ${inputClass}`.trim()))}>`);
        $.push_element($$renderer2, "textarea", 246, 8);
        const $$body = $.escape(value);
        if ($$body) {
          $$renderer2.push(`${$$body}`);
        } else {
        }
        $$renderer2.push(`</textarea>`);
        $.pop_element();
      } else {
        $$renderer2.push(`<!--[-1--><input${$.attr("id", inputId())}${$.attr("name", name)}${$.attr("placeholder", placeholder)}${$.attr("required", required, true)}${$.attr("disabled", disabled, true)} type="text"${$.attr("value", value)} role="combobox" aria-autocomplete="list"${$.attr("aria-expanded", open())}${$.attr("aria-controls", open() ? listboxId : void 0)}${$.attr("aria-activedescendant", open() && activeIndex >= 0 ? optionId(activeIndex) : void 0)}${$.attr("aria-describedby", help ? helpId : void 0)} autocomplete="off" autocapitalize="off" spellcheck="false" data-code-input=""${$.attr_class($.clsx(`relative z-10 block h-full w-full rounded-md border border-control-edge bg-transparent text-editable-md text-transparent caret-foreground outline-hidden placeholder:text-ink-muted disabled:cursor-not-allowed disabled:opacity-50 ${paddingClass()} ${lineClass()} ${inputClass}`.trim()))}/>`);
        $.push_element($$renderer2, "input", 271, 8);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (open()) {
        $$renderer2.push(`<!--[0--><div${$.attr("id", listboxId)} role="listbox"${$.attr("aria-label", `${label} suggestions`)} class="absolute z-20 mt-[var(--reddb-spatial-gap-sm)] max-h-64 w-full overflow-y-auto rounded-md border border-elevation-overlay-border bg-elevation-overlay-surface p-[var(--reddb-spatial-inset-sm)] text-sm text-elevation-overlay-foreground shadow-elevation-overlay">`);
        $.push_element($$renderer2, "div", 301, 6);
        $$renderer2.push(`<!--[-->`);
        const each_array_2 = $.ensure_array_like(filteredSuggestions());
        for (let index = 0, $$length = each_array_2.length; index < $$length; index++) {
          let suggestion = each_array_2[index];
          $$renderer2.push(`<div${$.attr("id", optionId(index))} role="option" tabindex="-1"${$.attr("aria-selected", activeIndex === index)}${$.attr("aria-disabled", suggestion.disabled || void 0)}${$.attr("data-code-suggestion", suggestion.value)}${$.attr_class(`flex min-h-[var(--reddb-spatial-control-height-md)] items-center rounded-md px-[var(--reddb-spatial-inset-md)] ${activeIndex === index ? "bg-foreground/10 text-foreground" : "bg-transparent"} ${suggestion.disabled ? "opacity-50" : "cursor-pointer"}`)}>`);
          $.push_element($$renderer2, "div", 308, 10);
          $$renderer2.push(`${$.escape(suggestion.label ?? suggestion.value)}</div>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (help) {
        $$renderer2.push(`<!--[0--><p${$.attr("id", helpId)} class="m-0 text-sm text-ink-muted">`);
        $.push_element($$renderer2, "p", 328, 4);
        $$renderer2.push(`${$.escape(help)}</p>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $.bind_props($$props, { value });
    },
    CodeField
  );
}
CodeField.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var CodeField_default = CodeField;
export {
  CodeField_default as default,
  variableTokenGrammar2 as variableTokenGrammar
};
