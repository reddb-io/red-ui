SecretValue[$.FILENAME] = "kits/base/src/SecretValue.svelte";
import * as $ from "svelte/internal/server";
import Button from "./Button.svelte-component.js";
import { secretValue } from "./secret-value.variants.js";
import { createSecretExposure, secretIsVisible } from "./core/secret-value.js";
function SecretValue($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      $$renderer2.push(`<div data-secret-value=""${$.attr("data-revealed", visible())} role="group"${$.attr("aria-labelledby", `${id}-label`)}${$.attr_class($.clsx(s.root({ class: className })))}>`);
      $.push_element($$renderer2, "div", 60, 0);
      $$renderer2.push(`<span${$.attr("id", `${id}-label`)}${$.attr_class($.clsx(s.label()))}>`);
      $.push_element($$renderer2, "span", 68, 2);
      $$renderer2.push(`${$.escape(label)}</span>`);
      $.pop_element();
      $$renderer2.push(` <div${$.attr_class($.clsx(s.row()))}${$.attr("aria-busy", pending)}>`);
      $.push_element($$renderer2, "div", 69, 2);
      $$renderer2.push(`<span data-secret-content=""${$.attr_class($.clsx(s.value()))}>`);
      $.push_element($$renderer2, "span", 70, 4);
      if (visible()) {
        $$renderer2.push(`<!--[0-->${$.escape(value)}`);
      } else {
        $$renderer2.push(`<!--[-1--><span aria-hidden="true">`);
        $.push_element($$renderer2, "span", 71, 34);
        $$renderer2.push(`\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022</span>`);
        $.pop_element();
        $$renderer2.push(`<span class="sr-only">`);
        $.push_element($$renderer2, "span", 71, 74);
        $$renderer2.push(`${$.escape(hiddenLabel)}</span>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></span>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (revealable && onrevealedchange) {
        $$renderer2.push("<!--[0-->");
        Button($$renderer2, {
          variant: "ghost",
          size: "sm",
          loading: pending,
          "aria-label": `${visible() ? hideLabel : revealLabel} ${label}`,
          "aria-pressed": visible(),
          onclick: () => exposure.request(!visible()),
          children: $.prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!---->${$.escape(visible() ? hideLabel : revealLabel)}`);
          }),
          $$slots: { default: true }
        });
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (error) {
        $$renderer2.push(`<!--[0--><p role="alert"${$.attr_class($.clsx(s.error()))}>`);
        $.push_element($$renderer2, "p", 85, 13);
        $$renderer2.push(`${$.escape(error)}</p>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
    },
    SecretValue
  );
}
SecretValue.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var SecretValue_default = SecretValue;
export {
  SecretValue_default as default
};
