import * as $ from "svelte/internal/server";
import { durationAttribute, formatDuration, normalizeRemaining } from "./countdown.behavior.js";
import { countdown } from "./countdown.variants.js";
function Countdown($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      remaining,
      label = "Time remaining",
      completeLabel = "Complete",
      formatValue = formatDuration,
      class: className,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    const seconds = $.derived(() => normalizeRemaining(remaining));
    const complete = $.derived(() => seconds() === 0);
    const slots = $.derived(countdown);
    $$renderer2.push(`<div${$.attributes({
      ...rest,
      "data-countdown": true,
      "data-state": complete() ? "complete" : "running",
      role: complete() ? "status" : "timer",
      "aria-live": complete() ? "polite" : "off",
      "aria-atomic": "true",
      class: $.clsx(slots().root({ class: className }))
    })}><span data-countdown-label=""${$.attr_class($.clsx(slots().label()))}>${$.escape(label)}</span> <time${$.attr("datetime", durationAttribute(seconds()))}${$.attr_class($.clsx(slots().value()))}>${$.escape(complete() ? completeLabel : formatValue(seconds()))}</time></div>`);
  });
}
export {
  Countdown as default
};
