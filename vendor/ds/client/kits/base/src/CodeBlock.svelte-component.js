import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import Button from "./Button.svelte-component.js";
import { copyCodeSource, observeCodeOverflow } from "./core/code-block.js";
import { CODE_TOKEN_CLASSES, codeBlock, codeTokens } from "./code-block.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "code",
  "language",
  "grammar",
  "lineNumbers",
  "copyLabel",
  "copiedLabel",
  "copyErrorLabel",
  "regionLabel",
  "class"
]);
var root = $.from_html(`<span data-code-block-language=""> </span>`);
var root_1 = $.from_html(`<span aria-hidden="true"></span>`);
var root_2 = $.from_html(`<span aria-live="polite"> </span>`);
var root_3 = $.from_html(`<span aria-hidden="true"> </span>`);
var root_4 = $.from_html(`<span> </span>`);
var root_5 = $.from_html(`<div><div><!> <!></div> <pre><!><code><!></code></pre></div>`);
function CodeBlock($$anchor, $$props) {
  $.push($$props, true);
  const lineNumbers = $.prop($$props, "lineNumbers", 3, false), copyLabel = $.prop($$props, "copyLabel", 3, "Copy code"), copiedLabel = $.prop($$props, "copiedLabel", 3, "Copied"), copyErrorLabel = $.prop($$props, "copyErrorLabel", 3, "Copy failed. Try again."), rest = $.rest_props($$props, rest_excludes);
  let copyState = $.state("idle");
  let request = 0;
  const copyText = $.derived(() => $.get(copyState) === "copied" ? copiedLabel() : $.get(copyState) === "failed" ? copyErrorLabel() : copyLabel());
  const slots = $.derived(codeBlock);
  const tokens = $.derived(() => codeTokens($$props.code, $$props.grammar));
  const lineNumbersText = $.derived(() => $$props.code.split("\n").map((_, index) => index + 1).join("\n"));
  let pre = $.state(void 0);
  let overflowing = $.state(false);
  const name = $.derived(() => $$props.regionLabel ?? ($$props.language ? `${$$props.language} code` : "Code sample"));
  $.user_effect(() => {
    $$props.code;
    $.set(copyState, "idle");
    request++;
    return () => {
      request++;
    };
  });
  $.user_effect(() => {
    $$props.code;
    $$props.grammar;
    const element = $.get(pre);
    if (!element) return;
    return observeCodeOverflow(element, (value) => {
      $.set(overflowing, value, true);
    });
  });
  async function copyCode() {
    const current = ++request;
    const copied = await copyCodeSource($$props.code);
    if (current === request) $.set(copyState, copied ? "copied" : "failed", true);
  }
  var div = root_5();
  $.attribute_effect(
    div,
    ($0) => ({
      ...rest,
      "data-code-block": true,
      "data-code-block-copied-label": copiedLabel(),
      "data-code-block-copy-error-label": copyErrorLabel(),
      "data-code-block-region-label": $.get(name),
      class: $0
    }),
    [() => $.get(slots).root({ class: $$props.class })]
  );
  var div_1 = $.child(div);
  var node = $.child(div_1);
  {
    var consequent = ($$anchor2) => {
      var span = root();
      var text = $.only_child(span, true);
      $.template_effect(
        ($0) => {
          $.set_class(span, 1, $0);
          $.set_text(text, $$props.language);
        },
        [() => $.clsx($.get(slots).language())]
      );
      $.append($$anchor2, span);
    };
    var alternate = ($$anchor2) => {
      var span_1 = root_1();
      $.append($$anchor2, span_1);
    };
    $.if(node, ($$render) => {
      if ($$props.language) $$render(consequent);
      else $$render(alternate, -1);
    });
  }
  var node_1 = $.sibling(node, 2);
  Button(node_1, {
    "data-code-block-copy": true,
    variant: "secondary",
    size: "sm",
    get "aria-label"() {
      return $.get(copyText);
    },
    onclick: copyCode,
    children: ($$anchor2, $$slotProps) => {
      var span_2 = root_2();
      var text_1 = $.only_child(span_2, true);
      $.template_effect(() => $.set_text(text_1, $.get(copyText)));
      $.append($$anchor2, span_2);
    },
    $$slots: { default: true }
  });
  $.reset(div_1);
  var pre_1 = $.sibling(div_1, 2);
  var node_2 = $.child(pre_1);
  {
    var consequent_1 = ($$anchor2) => {
      var span_3 = root_3();
      var text_2 = $.only_child(span_3, true);
      $.template_effect(
        ($0) => {
          $.set_class(span_3, 1, $0);
          $.set_text(text_2, $.get(lineNumbersText));
        },
        [() => $.clsx($.get(slots).gutter())]
      );
      $.append($$anchor2, span_3);
    };
    $.if(node_2, ($$render) => {
      if (lineNumbers()) $$render(consequent_1);
    });
  }
  var code_1 = $.sibling(node_2);
  var node_3 = $.child(code_1);
  {
    var consequent_2 = ($$anchor2) => {
      var fragment = $.comment();
      var node_4 = $.first_child(fragment);
      $.each(node_4, 17, () => $.get(tokens), $.index, ($$anchor3, token) => {
        var span_4 = root_4();
        var text_3 = $.only_child(span_4, true);
        $.template_effect(() => {
          $.set_attribute(span_4, "data-code-token", $.get(token).kind);
          $.set_class(span_4, 1, $.clsx(CODE_TOKEN_CLASSES[$.get(token).kind]));
          $.set_text(text_3, $.get(token).value);
        });
        $.append($$anchor3, span_4);
      });
      $.append($$anchor2, fragment);
    };
    var alternate_1 = ($$anchor2) => {
      var text_4 = $.text();
      $.template_effect(() => $.set_text(text_4, $$props.code));
      $.append($$anchor2, text_4);
    };
    $.if(node_3, ($$render) => {
      if ($$props.grammar) $$render(consequent_2);
      else $$render(alternate_1, -1);
    });
  }
  $.reset(code_1);
  $.reset(pre_1);
  $.bind_this(pre_1, ($$value) => $.set(pre, $$value), () => $.get(pre));
  $.reset(div);
  $.template_effect(
    ($0, $1, $2) => {
      $.set_class(div_1, 1, $0);
      $.set_class(pre_1, 1, $1);
      $.set_attribute(pre_1, "tabindex", $.get(overflowing) ? 0 : void 0);
      $.set_attribute(pre_1, "role", $.get(overflowing) ? "region" : void 0);
      $.set_attribute(pre_1, "aria-label", $.get(overflowing) ? $.get(name) : void 0);
      $.set_attribute(pre_1, "data-code-block-overflowing", $.get(overflowing) ? "true" : void 0);
      $.set_class(code_1, 1, $2);
    },
    [
      () => $.clsx($.get(slots).toolbar()),
      () => $.clsx($.get(slots).pre({ class: lineNumbers() ? "flex" : void 0 })),
      () => $.clsx($.get(slots).code())
    ]
  );
  $.append($$anchor, div);
  $.pop();
}
export {
  CodeBlock as default
};
