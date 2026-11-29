import * as $ from "svelte/internal/server";
import AspectRatio from "./AspectRatio.svelte-component.js";
import { DEFAULT_PHONE_MOCKUP_RATIO, phoneMockup } from "./phone-mockup.variants.js";
function PhoneMockup($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    })}><div data-phone-mockup-chrome="" aria-hidden="true"${$.attr_class($.clsx(styles().chrome()))}><span${$.attr_class($.clsx(styles().speaker()))}></span></div> `);
    AspectRatio($$renderer2, {
      "data-phone-mockup-viewport": true,
      ratio,
      class: styles().viewport(),
      children: ($$renderer3) => {
        children($$renderer3);
        $$renderer3.push(`<!---->`);
      },
      $$slots: { default: true }
    });
    $$renderer2.push(`<!----></div>`);
  });
}
export {
  PhoneMockup as default
};
