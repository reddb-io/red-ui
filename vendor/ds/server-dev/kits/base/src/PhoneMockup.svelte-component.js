PhoneMockup[$.FILENAME] = "kits/base/src/PhoneMockup.svelte";
import * as $ from "svelte/internal/server";
import AspectRatio from "./AspectRatio.svelte-component.js";
import { DEFAULT_PHONE_MOCKUP_RATIO, phoneMockup } from "./phone-mockup.variants.js";
function PhoneMockup($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        ratio = DEFAULT_PHONE_MOCKUP_RATIO,
        class: className,
        children,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const styles = $.derived(phoneMockup);
      $$renderer2.push(`<div${$.attributes({
        ...rest,
        "data-phone-mockup": true,
        role: "presentation",
        class: $.clsx(styles().root({ class: className }))
      })}>`);
      $.push_element($$renderer2, "div", 30, 0);
      $$renderer2.push(`<div data-phone-mockup-chrome="" aria-hidden="true"${$.attr_class($.clsx(styles().chrome()))}>`);
      $.push_element($$renderer2, "div", 36, 2);
      $$renderer2.push(`<span${$.attr_class($.clsx(styles().speaker()))}>`);
      $.push_element($$renderer2, "span", 37, 4);
      $$renderer2.push(`</span>`);
      $.pop_element();
      $$renderer2.push(`</div>`);
      $.pop_element();
      $$renderer2.push(` `);
      AspectRatio($$renderer2, {
        "data-phone-mockup-viewport": true,
        ratio,
        class: styles().viewport(),
        children: $.prevent_snippet_stringification(($$renderer3) => {
          children($$renderer3);
          $$renderer3.push(`<!---->`);
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----></div>`);
      $.pop_element();
    },
    PhoneMockup
  );
}
PhoneMockup.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var PhoneMockup_default = PhoneMockup;
export {
  PhoneMockup_default as default
};
