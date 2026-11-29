import * as $ from "svelte/internal/server";
import Button from "./Button.svelte-component.js";
import { copyCodeSource } from "./core/code-block.js";
import { CODE_TOKEN_CLASSES, codeBlock, codeTokens } from "./code-block.variants.js";
function CodeBlock($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    })}><div${$.attr_class($.clsx(slots().toolbar()))}>`);
    if (language) {
      $$renderer2.push(`<!--[0--><span data-code-block-language=""${$.attr_class($.clsx(slots().language()))}>${$.escape(language)}</span>`);
    } else {
      $$renderer2.push(`<!--[-1--><span aria-hidden="true"></span>`);
    }
    $$renderer2.push(`<!--]--> `);
    Button($$renderer2, {
      "data-code-block-copy": true,
      variant: "secondary",
      size: "sm",
      "aria-label": copyText(),
      onclick: copyCode,
      children: ($$renderer3) => {
        $$renderer3.push(`<span aria-live="polite">${$.escape(copyText())}</span>`);
      },
      $$slots: { default: true }
    });
    $$renderer2.push(`<!----></div> <pre${$.attr_class($.clsx(slots().pre({ class: lineNumbers ? "flex" : void 0 })))}${$.attr("tabindex", overflowing ? 0 : void 0)}${$.attr("role", overflowing ? "region" : void 0)}${$.attr("aria-label", overflowing ? name() : void 0)}${$.attr("data-code-block-overflowing", overflowing ? "true" : void 0)}>`);
    if (lineNumbers) {
      $$renderer2.push(`<!--[0--><span aria-hidden="true"${$.attr_class($.clsx(slots().gutter()))}>${$.escape(lineNumbersText())}</span>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--><code${$.attr_class($.clsx(slots().code()))}>`);
    if (grammar) {
      $$renderer2.push(`<!--[0--><!--[-->`);
      const each_array = $.ensure_array_like(tokens());
      for (let index = 0, $$length = each_array.length; index < $$length; index++) {
        let token = each_array[index];
        $$renderer2.push(`<span${$.attr("data-code-token", token.kind)}${$.attr_class($.clsx(CODE_TOKEN_CLASSES[token.kind]))}>${$.escape(token.value)}</span>`);
      }
      $$renderer2.push(`<!--]-->`);
    } else {
      $$renderer2.push(`<!--[-1-->${$.escape(code)}`);
    }
    $$renderer2.push(`<!--]--></code></pre></div>`);
  });
}
export {
  CodeBlock as default
};
