Button[$.FILENAME] = "kits/base/src/Button.svelte";
import * as $ from "svelte/internal/server";
import { button, buttonSpinner } from "./button.variants.js";
function Button($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        variant = "secondary",
        tone,
        intent,
        size = "md",
        loading = false,
        block = false,
        disabled = false,
        href,
        // A native button defaults to `button` so placing this control in a form
        // cannot submit by accident. An anchor receives no invented MIME hint.
        type,
        tabindex,
        class: className,
        children,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const resolvedTone = $.derived(() => tone ?? intent ?? "neutral");
      let element = void 0;
      const tag = $.derived(() => href !== void 0 ? "a" : "button");
      const inert = $.derived(() => disabled || loading);
      const spinner = $.derived(() => buttonSpinner({ size }));
      const native = $.derived(() => tag() === "a" ? {
        href: inert() ? void 0 : href,
        type,
        tabindex: inert() ? -1 : tabindex
      } : { type: type ?? "button", disabled: inert(), tabindex });
      const $$tag = tag();
      $.validate_dynamic_element_tag(() => $$tag);
      $.validate_void_dynamic_element(() => $$tag);
      $.push_element($$renderer2, $$tag, 106, 0);
      $.element(
        $$renderer2,
        $$tag,
        () => {
          $$renderer2.push(`${$.attributes({
            ...rest,
            ...native(),
            class: $.clsx(button({ variant, tone: resolvedTone(), size, block, class: className })),
            "aria-busy": loading ? "true" : void 0,
            "aria-disabled": tag() === "a" && inert() ? "true" : void 0
          })}`);
        },
        () => {
          if (loading) {
            $$renderer2.push(`<!--[0--><svg${$.attr_class($.clsx(spinner().root()))} viewBox="0 0 24 24" aria-hidden="true">`);
            $.push_element($$renderer2, "svg", 117, 4);
            $$renderer2.push(`<circle${$.attr_class($.clsx(spinner().track()))} cx="12" cy="12" r="9" stroke-width="3">`);
            $.push_element($$renderer2, "circle", 118, 6);
            $$renderer2.push(`</circle>`);
            $.pop_element();
            $$renderer2.push(`<path${$.attr_class($.clsx(spinner().head()))} d="M21 12a9 9 0 0 0-9-9" stroke-width="3" stroke-linecap="round">`);
            $.push_element($$renderer2, "path", 119, 6);
            $$renderer2.push(`</path>`);
            $.pop_element();
            $$renderer2.push(`</svg>`);
            $.pop_element();
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]--> `);
          children?.($$renderer2);
          $$renderer2.push(`<!---->`);
        }
      );
      $.pop_element();
    },
    Button
  );
}
Button.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Button_default = Button;
export {
  Button_default as default
};
