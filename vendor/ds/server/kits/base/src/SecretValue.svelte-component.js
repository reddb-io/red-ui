import * as $ from "svelte/internal/server";
import Button from "./Button.svelte-component.js";
import { secretValue } from "./secret-value.variants.js";
import { createSecretExposure, secretIsVisible } from "./core/secret-value.js";
function SecretValue($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const id = $.props_id($$renderer2);
    let {
      label,
      value,
      revealable = false,
      revealed = false,
      pending = false,
      error,
      onrevealedchange,
      hideAfter = 3e4,
      hiddenLabel = "Hidden value",
      revealLabel = "Reveal",
      hideLabel = "Hide",
      class: className
    } = $$props;
    const s = secretValue();
    let exposed = false;
    let root;
    const options = () => ({
      label,
      value,
      revealable,
      revealed,
      pending,
      error,
      onrevealedchange,
      hideAfter
    });
    const exposure = createSecretExposure(options, (next) => {
      exposed = next;
    });
    const visible = $.derived(() => exposed && secretIsVisible(options()) && exposure.matches(value));
    $$renderer2.push(`<div data-secret-value=""${$.attr("data-revealed", visible())} role="group"${$.attr("aria-labelledby", `${id}-label`)}${$.attr_class($.clsx(s.root({ class: className })))}><span${$.attr("id", `${id}-label`)}${$.attr_class($.clsx(s.label()))}>${$.escape(label)}</span> <div${$.attr_class($.clsx(s.row()))}${$.attr("aria-busy", pending)}><span data-secret-content=""${$.attr_class($.clsx(s.value()))}>`);
    if (visible()) {
      $$renderer2.push(`<!--[0-->${$.escape(value)}`);
    } else {
      $$renderer2.push(`<!--[-1--><span aria-hidden="true">\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022</span><span class="sr-only">${$.escape(hiddenLabel)}</span>`);
    }
    $$renderer2.push(`<!--]--></span> `);
    if (revealable && onrevealedchange) {
      $$renderer2.push("<!--[0-->");
      Button($$renderer2, {
        variant: "ghost",
        size: "sm",
        loading: pending,
        "aria-label": `${visible() ? hideLabel : revealLabel} ${label}`,
        "aria-pressed": visible(),
        onclick: () => exposure.request(!visible()),
        children: ($$renderer3) => {
          $$renderer3.push(`<!---->${$.escape(visible() ? hideLabel : revealLabel)}`);
        },
        $$slots: { default: true }
      });
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> `);
    if (error) {
      $$renderer2.push(`<!--[0--><p role="alert"${$.attr_class($.clsx(s.error()))}>${$.escape(error)}</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  SecretValue as default
};
