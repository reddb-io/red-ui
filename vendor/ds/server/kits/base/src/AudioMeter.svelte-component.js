import * as $ from "svelte/internal/server";
import { audioLevel, audioWaveform } from "./core/audio.js";
import { audioMeter } from "./audio-meter.variants.js";
function AudioMeter($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      value,
      label = "Input level",
      mode = "level",
      samples = [],
      compact = false,
      class: className,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    const level = $.derived(() => audioLevel(value));
    const slots = $.derived(() => audioMeter({ compact }));
    const points = $.derived(() => audioWaveform(samples));
    $$renderer2.push(`<div${$.attributes({
      ...rest,
      "data-audio-meter": true,
      "data-mode": mode,
      class: $.clsx(slots().root({ class: className })),
      role: "meter",
      "aria-label": label,
      "aria-valuemin": "0",
      "aria-valuemax": "100",
      "aria-valuenow": Math.round(level() * 100),
      "aria-valuetext": `${Math.round(level() * 100)}%`
    })}>`);
    if (!compact) {
      $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(slots().summary()))} aria-hidden="true"><span>${$.escape(label)}</span><span${$.attr_class($.clsx(slots().value()))}>${$.escape(Math.round(level() * 100))}%</span></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (mode === "waveform") {
      $$renderer2.push(`<!--[0--><svg${$.attr_class($.clsx(slots().waveform()))} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50 H100" fill="none" stroke="currentColor" opacity="0.25" vector-effect="non-scaling-stroke"></path><polyline${$.attr("points", points())} fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"></polyline></svg>`);
    } else {
      $$renderer2.push(`<!--[-1--><div${$.attr_class($.clsx(slots().track()))} aria-hidden="true"><!--[-->`);
      const each_array = $.ensure_array_like(Array(compact ? 6 : 20));
      for (let i = 0, $$length = each_array.length; i < $$length; i++) {
        let _ = each_array[i];
        $$renderer2.push(`<span data-audio-segment=""${$.attr_class($.clsx(slots().segment({
          class: level() * (compact ? 6 : 20) > i ? i >= (compact ? 5 : 18) ? "bg-feedback-danger-foreground" : i >= (compact ? 4 : 15) ? "bg-feedback-warning-foreground" : "bg-feedback-success-foreground" : ""
        })))}></span>`);
      }
      $$renderer2.push(`<!--]--></div>`);
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  AudioMeter as default
};
