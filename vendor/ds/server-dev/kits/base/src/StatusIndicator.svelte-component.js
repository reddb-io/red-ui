StatusIndicator[$.FILENAME] = "kits/base/src/StatusIndicator.svelte";
import * as $ from "svelte/internal/server";
import { statusIndicator } from "./status-indicator.variants.js";
function StatusIndicator($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        label,
        tone,
        status,
        showLabel = true,
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const resolvedTone = $.derived(() => tone ?? status ?? "neutral");
      const slots = $.derived(() => statusIndicator({ tone: resolvedTone(), labelled: showLabel }));
      $$renderer2.push(`<span${$.attributes({
        ...rest,
        class: $.clsx(slots().root({ class: className })),
        "data-status-indicator": true,
        "data-tone": resolvedTone(),
        "data-status": resolvedTone()
      })}>`);
      $.push_element($$renderer2, "span", 43, 0);
      $$renderer2.push(`<span${$.attr_class($.clsx(slots().mark()))} data-status-mark="" aria-hidden="true">`);
      $.push_element($$renderer2, "span", 50, 2);
      $$renderer2.push(`</span>`);
      $.pop_element();
      $$renderer2.push(` <span${$.attr_class($.clsx(slots().label()))} data-status-label="">`);
      $.push_element($$renderer2, "span", 51, 2);
      $$renderer2.push(`${$.escape(label)}</span>`);
      $.pop_element();
      $$renderer2.push(`</span>`);
      $.pop_element();
    },
    StatusIndicator
  );
}
StatusIndicator.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var StatusIndicator_default = StatusIndicator;
export {
  StatusIndicator_default as default
};
