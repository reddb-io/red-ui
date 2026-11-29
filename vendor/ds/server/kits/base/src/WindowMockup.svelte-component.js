import * as $ from "svelte/internal/server";
import AspectRatio from "./AspectRatio.svelte-component.js";
import { DEFAULT_WINDOW_MOCKUP_RATIO, windowMockup } from "./window-mockup.variants.js";
function WindowMockup($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      title,
      ratio = DEFAULT_WINDOW_MOCKUP_RATIO,
      class: className,
      children,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    const styles = $.derived(windowMockup);
    $$renderer2.push(`<div${$.attributes({
      ...rest,
      "data-window-mockup": true,
      role: "presentation",
      class: $.clsx(styles().root({ class: className }))
    })}><div data-window-mockup-chrome="" aria-hidden="true"${$.attr_class($.clsx(styles().chrome()))}><span${$.attr_class($.clsx(styles().controls()))}><span${$.attr_class($.clsx(styles().control()))}></span> <span${$.attr_class($.clsx(styles().control()))}></span> <span${$.attr_class($.clsx(styles().control()))}></span></span> <span${$.attr_class($.clsx(styles().title()))}>${$.escape(title ?? "")}</span> <span${$.attr_class($.clsx(styles().balance()))}></span></div> `);
    AspectRatio($$renderer2, {
      "data-window-mockup-viewport": true,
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
  WindowMockup as default
};
