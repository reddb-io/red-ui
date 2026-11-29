import * as $ from "svelte/internal/server";
import { statusIndicator } from "./status-indicator.variants.js";
function StatusIndicator($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    })}><span${$.attr_class($.clsx(slots().mark()))} data-status-mark="" aria-hidden="true"></span> <span${$.attr_class($.clsx(slots().label()))} data-status-label="">${$.escape(label)}</span></span>`);
  });
}
export {
  StatusIndicator as default
};
