import * as $ from "svelte/internal/server";
import { loadingIndicator } from "./loading-indicator.variants.js";
function LoadingIndicator($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      label = "Loading\u2026",
      size = "md",
      labelHidden = false,
      class: className,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    const slots = $.derived(() => loadingIndicator({ size, labelHidden }));
    $$renderer2.push(`<div${$.attributes({
      ...rest,
      "data-loading-indicator": true,
      class: $.clsx(slots().root({ class: className })),
      role: "status",
      "aria-live": "polite",
      "aria-busy": "true"
    })}><svg${$.attr_class($.clsx(slots().spinner()))} viewBox="0 0 24 24" aria-hidden="true"><circle${$.attr_class($.clsx(slots().track()))} cx="12" cy="12" r="9" stroke-width="3"></circle><path${$.attr_class($.clsx(slots().head()))} d="M21 12a9 9 0 0 0-9-9" stroke-width="3" stroke-linecap="round"></path></svg> <span${$.attr_class($.clsx(slots().label()))}>${$.escape(label)}</span></div>`);
  });
}
export {
  LoadingIndicator as default
};
