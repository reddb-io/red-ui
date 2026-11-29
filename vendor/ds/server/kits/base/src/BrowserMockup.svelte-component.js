import * as $ from "svelte/internal/server";
import AspectRatio from "./AspectRatio.svelte-component.js";
import { browserMockup, DEFAULT_BROWSER_MOCKUP_RATIO } from "./browser-mockup.variants.js";
function BrowserMockup($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      address,
      ratio = DEFAULT_BROWSER_MOCKUP_RATIO,
      class: className,
      children,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    const styles = $.derived(browserMockup);
    $$renderer2.push(`<div${$.attributes({
      ...rest,
      "data-browser-mockup": true,
      role: "presentation",
      class: $.clsx(styles().root({ class: className }))
    })}><div data-browser-mockup-chrome="" aria-hidden="true"${$.attr_class($.clsx(styles().chrome()))}><span${$.attr_class($.clsx(styles().controls()))}><span${$.attr_class($.clsx(styles().control()))}></span> <span${$.attr_class($.clsx(styles().control()))}></span> <span${$.attr_class($.clsx(styles().control()))}></span></span> <span${$.attr_class($.clsx(styles().address()))}>${$.escape(address ?? "")}</span></div> `);
    AspectRatio($$renderer2, {
      "data-browser-mockup-viewport": true,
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
  BrowserMockup as default
};
