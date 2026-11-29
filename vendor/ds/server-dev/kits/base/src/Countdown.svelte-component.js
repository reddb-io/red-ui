Countdown[$.FILENAME] = "kits/base/src/Countdown.svelte";
import * as $ from "svelte/internal/server";
import { durationAttribute, formatDuration, normalizeRemaining } from "./countdown.behavior.js";
import { countdown } from "./countdown.variants.js";
function Countdown($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      })}>`);
      $.push_element($$renderer2, "div", 42, 0);
      $$renderer2.push(`<span data-countdown-label=""${$.attr_class($.clsx(slots().label()))}>`);
      $.push_element($$renderer2, "span", 51, 2);
      $$renderer2.push(`${$.escape(label)}</span>`);
      $.pop_element();
      $$renderer2.push(` <time${$.attr("datetime", durationAttribute(seconds()))}${$.attr_class($.clsx(slots().value()))}>`);
      $.push_element($$renderer2, "time", 52, 2);
      $$renderer2.push(`${$.escape(complete() ? completeLabel : formatValue(seconds()))}</time>`);
      $.pop_element();
      $$renderer2.push(`</div>`);
      $.pop_element();
    },
    Countdown
  );
}
Countdown.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Countdown_default = Countdown;
export {
  Countdown_default as default
};
