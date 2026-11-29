import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { tick } from "svelte";
import { warnDeprecated } from "@reddb-io/design-system/base";
import { variableTokenGrammar } from "./code-field.js";
import { variableTokenGrammar as variableTokenGrammar2 } from "./code-field.js";
var root = $.from_html(`<span aria-hidden="true">*</span>`);
var root_1 = $.from_html(`<span data-code-line-number="" class="block pr-[var(--reddb-spatial-gap-sm)]"> </span>`);
var root_2 = $.from_html(`<div data-code-gutter="" aria-hidden="true" class="pointer-events-none absolute inset-y-0 left-0 z-10 w-[calc(3ch+var(--reddb-spatial-inset-md))] overflow-hidden border-r border-muted bg-muted py-[var(--reddb-spatial-inset-sm)] text-right leading-relaxed text-ink-muted select-none"></div>`);
var root_3 = $.from_html(`<span data-code-token=""> </span>`);
var root_4 = $.from_html(`<textarea aria-autocomplete="list" autocomplete="off" autocapitalize="off" spellcheck="false" data-code-input=""></textarea>`);
var root_5 = $.from_html(`<input type="text" role="combobox" aria-autocomplete="list" autocomplete="off" autocapitalize="off" spellcheck="false" data-code-input=""/>`);
var root_6 = $.from_html(`<div role="option" tabindex="-1"> </div>`);
var root_7 = $.from_html(`<div role="listbox" class="absolute z-20 mt-[var(--reddb-spatial-gap-sm)] max-h-64 w-full overflow-y-auto rounded-md border border-elevation-overlay-border bg-elevation-overlay-surface p-[var(--reddb-spatial-inset-sm)] text-sm text-elevation-overlay-foreground shadow-elevation-overlay"></div>`);
var root_8 = $.from_html(`<p class="m-0 text-sm text-ink-muted"> </p>`);
var root_9 = $.from_html(`<div data-code-field=""><label class="text-sm font-medium text-foreground"> <!></label> <div class="relative"><div><!> <pre data-code-highlight="" aria-hidden="true"></pre> <!></div> <!></div> <!></div>`);
function CodeField($$anchor, $$props) {
  const uid = $.props_id();
  $.push($$props, true);
  let value = $.prop($$props, "value", 15, ""), resolved = $.prop($$props, "resolved", 19, () => []), suggestions = $.prop($$props, "suggestions", 19, () => []), gutter = $.prop($$props, "gutter", 3, false), rows = $.prop($$props, "rows", 3, 5), required = $.prop($$props, "required", 3, false), disabled = $.prop($$props, "disabled", 3, false), className = $.prop($$props, "class", 3, ""), inputClass = $.prop($$props, "inputClass", 3, "");
  const inputId = $.derived(() => $$props.id ?? `${uid}-input`);
  const helpId = `${uid}-help`;
  const listboxId = `${uid}-suggestions`;
  const activeGrammar = $.derived(() => $$props.grammar ?? variableTokenGrammar(resolved()));
  const tokens = $.derived(() => $.get(activeGrammar).tokenize(value()));
  const lineNumbers = $.derived(() => Array.from({ length: value().split("\n").length }, (_, index) => index + 1));
  const normalizedSuggestions = $.derived(() => suggestions().map((suggestion) => typeof suggestion === "string" ? { value: suggestion, label: suggestion } : suggestion));
  let inputElement = $.state(void 0);
  let highlightElement = $.state(void 0);
  let gutterElement = $.state(void 0);
  let completion = $.state(null);
  let activeIndex = $.state(-1);
  const filteredSuggestions = $.derived(() => {
    if (!$.get(completion)) return [];
    const query = $.get(completion).query.toLocaleLowerCase();
    return $.get(normalizedSuggestions).filter((suggestion) => suggestion.value.toLocaleLowerCase().startsWith(query));
  });
  const open = $.derived(() => !disabled() && $.get(completion) !== null && $.get(filteredSuggestions).length > 0);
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
    if (!$.get(inputElement) || !$.get(highlightElement)) return;
    $.get(highlightElement).scrollLeft = $.get(inputElement).scrollLeft;
    $.get(highlightElement).scrollTop = $.get(inputElement).scrollTop;
    if ($.get(gutterElement)) $.get(gutterElement).scrollTop = $.get(inputElement).scrollTop;
  }
  function refreshCompletion(element = $.get(inputElement)) {
    if (!element || disabled() || $.get(normalizedSuggestions).length === 0) {
      $.set(completion, null);
      $.set(activeIndex, -1);
      return;
    }
    $.set(completion, $.get(activeGrammar).completionAt?.(value(), element.selectionStart ?? value().length) ?? null, true);
    $.set(activeIndex, -1);
  }
  function reportValue() {
    $$props.onvaluechange?.(value());
    $$props.onValue?.(value());
  }
  $.user_effect(() => {
    if ($$props.onValue) warnDeprecated("CodeField", "onValue", "onvaluechange");
  });
  function handleInput(event) {
    const element = event.currentTarget;
    value(element.value);
    reportValue();
    refreshCompletion(element);
    syncScroll();
  }
  function moveActive(direction) {
    if ($.get(filteredSuggestions).length === 0) return;
    let next = $.get(activeIndex);
    for (let count = 0; count < $.get(filteredSuggestions).length; count += 1) {
      next = (next + direction + $.get(filteredSuggestions).length) % $.get(filteredSuggestions).length;
      if (!$.get(filteredSuggestions)[next]?.disabled) {
        $.set(activeIndex, next, true);
        return;
      }
    }
  }
  function choose(index) {
    const suggestion = $.get(filteredSuggestions)[index];
    if (disabled() || !suggestion || suggestion.disabled || !$.get(completion)) return;
    const result = $.get(activeGrammar).complete?.(value(), $.get(completion), suggestion.value) ?? {
      value: value().slice(0, $.get(completion).replaceStart) + suggestion.value + value().slice($.get(completion).replaceEnd),
      cursor: $.get(completion).replaceStart + suggestion.value.length
    };
    value(result.value);
    reportValue();
    $.set(completion, null);
    $.set(activeIndex, -1);
    void tick().then(() => {
      $.get(inputElement)?.focus();
      $.get(inputElement)?.setSelectionRange(result.cursor, result.cursor);
      syncScroll();
    });
  }
  function handleKeydown(event) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (!$.get(open)) refreshCompletion(event.currentTarget);
      if (!$.get(open)) return;
      event.preventDefault();
      moveActive(event.key === "ArrowDown" ? 1 : -1);
    } else if ((event.key === "Enter" || event.key === "Tab") && $.get(open) && $.get(activeIndex) >= 0) {
      event.preventDefault();
      choose($.get(activeIndex));
    } else if (event.key === "Escape" && $.get(open)) {
      event.preventDefault();
      $.set(completion, null);
      $.set(activeIndex, -1);
    }
  }
  const controlClass = $.derived(() => gutter() ? "min-h-[calc(var(--reddb-spatial-control-height-lg)*3)]" : "h-[var(--reddb-spatial-control-height-md)]");
  const paddingClass = $.derived(() => gutter() ? "py-[var(--reddb-spatial-inset-sm)] pr-[var(--reddb-spatial-inset-md)] pl-[calc(3ch+var(--reddb-spatial-inset-lg))]" : "px-[var(--reddb-spatial-inset-md)] py-0");
  const lineClass = $.derived(() => gutter() ? "leading-relaxed" : "leading-[calc(var(--reddb-spatial-control-height-md)-2px)]");
  var div = root_9();
  var label_1 = $.child(div);
  var text = $.child(label_1, true);
  var node = $.sibling(text);
  {
    var consequent = ($$anchor2) => {
      var span = root();
      $.append($$anchor2, span);
    };
    $.if(node, ($$render) => {
      if (required()) $$render(consequent);
    });
  }
  $.reset(label_1);
  var div_1 = $.sibling(label_1, 2);
  var div_2 = $.child(div_1);
  var node_1 = $.child(div_2);
  {
    var consequent_1 = ($$anchor2) => {
      var div_3 = root_2();
      $.each(div_3, 21, () => $.get(lineNumbers), $.index, ($$anchor3, line) => {
        var span_1 = root_1();
        var text_1 = $.only_child(span_1, true);
        $.template_effect(() => $.set_text(text_1, $.get(line)));
        $.append($$anchor3, span_1);
      });
      $.reset(div_3);
      $.bind_this(div_3, ($$value) => $.set(gutterElement, $$value), () => $.get(gutterElement));
      $.append($$anchor2, div_3);
    };
    $.if(node_1, ($$render) => {
      if (gutter()) $$render(consequent_1);
    });
  }
  var pre = $.sibling(node_1, 2);
  $.each(pre, 23, () => $.get(tokens), (token, index) => `${token.start}:${token.end}:${index}`, ($$anchor2, token) => {
    var span_2 = root_3();
    var text_2 = $.only_child(span_2, true);
    $.template_effect(
      ($0) => {
        $.set_attribute(span_2, "data-token-kind", $.get(token).kind);
        $.set_attribute(span_2, "data-token-state", $.get(token).state);
        $.set_class(span_2, 1, $0);
        $.set_text(text_2, $.get(token).value);
      },
      [
        () => $.clsx(tokenClass($.get(token).kind, $.get(token).state))
      ]
    );
    $.append($$anchor2, span_2);
  });
  $.reset(pre);
  $.bind_this(pre, ($$value) => $.set(highlightElement, $$value), () => $.get(highlightElement));
  var node_2 = $.sibling(pre, 2);
  {
    var consequent_2 = ($$anchor2) => {
      var textarea = root_4();
      $.remove_textarea_child(textarea);
      $.bind_this(textarea, ($$value) => $.set(inputElement, $$value), () => $.get(inputElement));
      $.template_effect(
        ($0, $1) => {
          $.set_attribute(textarea, "id", $.get(inputId));
          $.set_attribute(textarea, "name", $$props.name);
          $.set_attribute(textarea, "placeholder", $$props.placeholder);
          textarea.required = required();
          textarea.disabled = disabled();
          $.set_attribute(textarea, "rows", rows());
          $.set_value(textarea, value());
          $.set_attribute(textarea, "aria-controls", $.get(open) ? listboxId : void 0);
          $.set_attribute(textarea, "aria-activedescendant", $0);
          $.set_attribute(textarea, "aria-describedby", $$props.help ? helpId : void 0);
          $.set_class(textarea, 1, $1);
        },
        [
          () => $.get(open) && $.get(activeIndex) >= 0 ? optionId($.get(activeIndex)) : void 0,
          () => $.clsx(`relative z-10 block min-h-[inherit] w-full resize-y border-0 bg-transparent text-editable-md text-transparent caret-foreground outline-hidden placeholder:text-ink-muted disabled:cursor-not-allowed disabled:opacity-50 ${$.get(paddingClass)} leading-relaxed ${inputClass()}`.trim())
        ]
      );
      $.delegated("input", textarea, handleInput);
      $.event("scroll", textarea, syncScroll);
      $.delegated("keydown", textarea, handleKeydown);
      $.event("focus", textarea, (event) => refreshCompletion(event.currentTarget));
      $.delegated("click", textarea, (event) => refreshCompletion(event.currentTarget));
      $.append($$anchor2, textarea);
    };
    var alternate = ($$anchor2) => {
      var input = root_5();
      $.remove_input_defaults(input);
      $.bind_this(input, ($$value) => $.set(inputElement, $$value), () => $.get(inputElement));
      $.template_effect(
        ($0, $1) => {
          $.set_attribute(input, "id", $.get(inputId));
          $.set_attribute(input, "name", $$props.name);
          $.set_attribute(input, "placeholder", $$props.placeholder);
          input.required = required();
          input.disabled = disabled();
          $.set_value(input, value());
          $.set_attribute(input, "aria-expanded", $.get(open));
          $.set_attribute(input, "aria-controls", $.get(open) ? listboxId : void 0);
          $.set_attribute(input, "aria-activedescendant", $0);
          $.set_attribute(input, "aria-describedby", $$props.help ? helpId : void 0);
          $.set_class(input, 1, $1);
        },
        [
          () => $.get(open) && $.get(activeIndex) >= 0 ? optionId($.get(activeIndex)) : void 0,
          () => $.clsx(`relative z-10 block h-full w-full rounded-md border border-control-edge bg-transparent text-editable-md text-transparent caret-foreground outline-hidden placeholder:text-ink-muted disabled:cursor-not-allowed disabled:opacity-50 ${$.get(paddingClass)} ${$.get(lineClass)} ${inputClass()}`.trim())
        ]
      );
      $.delegated("input", input, handleInput);
      $.event("scroll", input, syncScroll);
      $.delegated("keydown", input, handleKeydown);
      $.event("focus", input, (event) => refreshCompletion(event.currentTarget));
      $.delegated("click", input, (event) => refreshCompletion(event.currentTarget));
      $.append($$anchor2, input);
    };
    $.if(node_2, ($$render) => {
      if (gutter()) $$render(consequent_2);
      else $$render(alternate, -1);
    });
  }
  $.reset(div_2);
  var node_3 = $.sibling(div_2, 2);
  {
    var consequent_3 = ($$anchor2) => {
      var div_4 = root_7();
      $.each(div_4, 23, () => $.get(filteredSuggestions), (suggestion) => suggestion.value, ($$anchor3, suggestion, index) => {
        var div_5 = root_6();
        var text_3 = $.only_child(div_5, true);
        $.template_effect(
          ($0) => {
            $.set_attribute(div_5, "id", $0);
            $.set_attribute(div_5, "aria-selected", $.get(activeIndex) === $.get(index));
            $.set_attribute(div_5, "aria-disabled", $.get(suggestion).disabled || void 0);
            $.set_attribute(div_5, "data-code-suggestion", $.get(suggestion).value);
            $.set_class(div_5, 1, `flex min-h-[var(--reddb-spatial-control-height-md)] items-center rounded-md px-[var(--reddb-spatial-inset-md)] ${$.get(activeIndex) === $.get(index) ? "bg-foreground/10 text-foreground" : "bg-transparent"} ${$.get(suggestion).disabled ? "opacity-50" : "cursor-pointer"}`);
            $.set_text(text_3, $.get(suggestion).label ?? $.get(suggestion).value);
          },
          [() => optionId($.get(index))]
        );
        $.delegated("mousedown", div_5, (event) => event.preventDefault());
        $.delegated("click", div_5, () => choose($.get(index)));
        $.delegated("keydown", div_5, (event) => {
          if (event.key === "Enter" || event.key === " ") choose($.get(index));
        });
        $.append($$anchor3, div_5);
      });
      $.reset(div_4);
      $.template_effect(() => {
        $.set_attribute(div_4, "id", listboxId);
        $.set_attribute(div_4, "aria-label", `${$$props.label} suggestions`);
      });
      $.append($$anchor2, div_4);
    };
    $.if(node_3, ($$render) => {
      if ($.get(open)) $$render(consequent_3);
    });
  }
  $.reset(div_1);
  var node_4 = $.sibling(div_1, 2);
  {
    var consequent_4 = ($$anchor2) => {
      var p = root_8();
      var text_4 = $.only_child(p, true);
      $.template_effect(() => {
        $.set_attribute(p, "id", helpId);
        $.set_text(text_4, $$props.help);
      });
      $.append($$anchor2, p);
    };
    $.if(node_4, ($$render) => {
      if ($$props.help) $$render(consequent_4);
    });
  }
  $.reset(div);
  $.template_effect(
    ($0) => {
      $.set_attribute(div, "data-mode", gutter() ? "gutter" : "single-line");
      $.set_class(div, 1, $0);
      $.set_attribute(label_1, "for", $.get(inputId));
      $.set_text(text, $$props.label);
      $.set_class(div_2, 1, `relative overflow-visible rounded-md ${gutter() ? "border border-control-edge" : ""} bg-background font-mono text-editable-md text-foreground focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus ${$.get(controlClass)}`);
      $.set_class(pre, 1, `pointer-events-none absolute inset-0 m-0 box-border overflow-hidden whitespace-pre ${gutter() ? "" : "border border-transparent"} ${$.get(paddingClass)} ${$.get(lineClass)}`);
    },
    [
      () => $.clsx(`grid gap-[var(--reddb-spatial-gap-sm)] ${className()}`.trim())
    ]
  );
  $.append($$anchor, div);
  $.pop();
}
$.delegate(["input", "keydown", "click", "mousedown"]);
export {
  CodeField as default,
  variableTokenGrammar2 as variableTokenGrammar
};
