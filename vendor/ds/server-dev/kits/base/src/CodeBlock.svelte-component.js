CodeBlock[$.FILENAME] = "kits/base/src/CodeBlock.svelte";
import * as $ from "svelte/internal/server";
import Button from "./Button.svelte-component.js";
import { copyCodeSource } from "./core/code-block.js";
import { CODE_TOKEN_CLASSES, codeBlock, codeTokens } from "./code-block.variants.js";
function CodeBlock($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        code,
        language,
        grammar,
        lineNumbers = false,
        copyLabel = "Copy code",
        copiedLabel = "Copied",
        copyErrorLabel = "Copy failed. Try again.",
        regionLabel,
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      let copyState = "idle";
      let request = 0;
      const copyText = $.derived(() => copyState === "copied" ? copiedLabel : copyState === "failed" ? copyErrorLabel : copyLabel);
      const slots = $.derived(codeBlock);
      const tokens = $.derived(() => codeTokens(code, grammar));
      const lineNumbersText = $.derived(() => code.split("\n").map((_, index) => index + 1).join("\n"));
      let pre = void 0;
      let overflowing = false;
      const name = $.derived(() => regionLabel ?? (language ? `${language} code` : "Code sample"));
      async function copyCode() {
        const current = ++request;
        const copied = await copyCodeSource(code);
        if (current === request) copyState = copied ? "copied" : "failed";
      }
      $$renderer2.push(`<div${$.attributes({
        ...rest,
        "data-code-block": true,
        "data-code-block-copied-label": copiedLabel,
        "data-code-block-copy-error-label": copyErrorLabel,
        "data-code-block-region-label": name(),
        class: $.clsx(slots().root({ class: className }))
      })}>`);
      $.push_element($$renderer2, "div", 92, 0);
      $$renderer2.push(`<div${$.attr_class($.clsx(slots().toolbar()))}>`);
      $.push_element($$renderer2, "div", 95, 2);
      if (language) {
        $$renderer2.push(`<!--[0--><span data-code-block-language=""${$.attr_class($.clsx(slots().language()))}>`);
        $.push_element($$renderer2, "span", 97, 6);
        $$renderer2.push(`${$.escape(language)}</span>`);
        $.pop_element();
      } else {
        $$renderer2.push(`<!--[-1--><span aria-hidden="true">`);
        $.push_element($$renderer2, "span", 99, 6);
        $$renderer2.push(`</span>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--> `);
      Button($$renderer2, {
        "data-code-block-copy": true,
        variant: "secondary",
        size: "sm",
        "aria-label": copyText(),
        onclick: copyCode,
        children: $.prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<span aria-live="polite">`);
          $.push_element($$renderer3, "span", 108, 6);
          $$renderer3.push(`${$.escape(copyText())}</span>`);
          $.pop_element();
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----></div>`);
      $.pop_element();
      $$renderer2.push(` <pre${$.attr_class($.clsx(slots().pre({ class: lineNumbers ? "flex" : void 0 })))}${$.attr("tabindex", overflowing ? 0 : void 0)}${$.attr("role", overflowing ? "region" : void 0)}${$.attr("aria-label", overflowing ? name() : void 0)}${$.attr("data-code-block-overflowing", overflowing ? "true" : void 0)}>`);
      $.push_element($$renderer2, "pre", 112, 2);
      if (lineNumbers) {
        $$renderer2.push(`<!--[0--><span aria-hidden="true"${$.attr_class($.clsx(slots().gutter()))}>`);
        $.push_element($$renderer2, "span", 118, 84);
        $$renderer2.push(`${$.escape(lineNumbersText())}</span>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--><code${$.attr_class($.clsx(slots().code()))}>`);
      $.push_element($$renderer2, "code", 118, 161);
      if (grammar) {
        $$renderer2.push(`<!--[0--><!--[-->`);
        const each_array = $.ensure_array_like(tokens());
        for (let index = 0, $$length = each_array.length; index < $$length; index++) {
          let token = each_array[index];
          $$renderer2.push(`<span${$.attr("data-code-token", token.kind)}${$.attr_class($.clsx(CODE_TOKEN_CLASSES[token.kind]))}>`);
          $.push_element($$renderer2, "span", 118, 239);
          $$renderer2.push(`${$.escape(token.value)}</span>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]-->`);
      } else {
        $$renderer2.push(`<!--[-1-->${$.escape(code)}`);
      }
      $$renderer2.push(`<!--]--></code>`);
      $.pop_element();
      $$renderer2.push(`</pre>`);
      $.pop_element();
      $$renderer2.push(`</div>`);
      $.pop_element();
    },
    CodeBlock
  );
}
CodeBlock.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var CodeBlock_default = CodeBlock;
export {
  CodeBlock_default as default
};
