LoadingIndicator[$.FILENAME] = "kits/base/src/LoadingIndicator.svelte";
import * as $ from "svelte/internal/server";
import { loadingIndicator } from "./loading-indicator.variants.js";
function LoadingIndicator($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      })}>`);
      $.push_element($$renderer2, "div", 30, 0);
      $$renderer2.push(`<svg${$.attr_class($.clsx(slots().spinner()))} viewBox="0 0 24 24" aria-hidden="true">`);
      $.push_element($$renderer2, "svg", 38, 2);
      $$renderer2.push(`<circle${$.attr_class($.clsx(slots().track()))} cx="12" cy="12" r="9" stroke-width="3">`);
      $.push_element($$renderer2, "circle", 39, 4);
      $$renderer2.push(`</circle>`);
      $.pop_element();
      $$renderer2.push(`<path${$.attr_class($.clsx(slots().head()))} d="M21 12a9 9 0 0 0-9-9" stroke-width="3" stroke-linecap="round">`);
      $.push_element($$renderer2, "path", 40, 4);
      $$renderer2.push(`</path>`);
      $.pop_element();
      $$renderer2.push(`</svg>`);
      $.pop_element();
      $$renderer2.push(` <span${$.attr_class($.clsx(slots().label()))}>`);
      $.push_element($$renderer2, "span", 47, 2);
      $$renderer2.push(`${$.escape(label)}</span>`);
      $.pop_element();
      $$renderer2.push(`</div>`);
      $.pop_element();
    },
    LoadingIndicator
  );
}
LoadingIndicator.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var LoadingIndicator_default = LoadingIndicator;
export {
  LoadingIndicator_default as default
};
