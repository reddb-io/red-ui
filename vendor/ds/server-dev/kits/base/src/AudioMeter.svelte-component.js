AudioMeter[$.FILENAME] = "kits/base/src/AudioMeter.svelte";
import * as $ from "svelte/internal/server";
import { audioLevel, audioWaveform } from "./core/audio.js";
import { audioMeter } from "./audio-meter.variants.js";
function AudioMeter($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      $.push_element($$renderer2, "div", 24, 0);
      if (!compact) {
        $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(slots().summary()))} aria-hidden="true">`);
        $.push_element($$renderer2, "div", 25, 16);
        $$renderer2.push(`<span>`);
        $.push_element($$renderer2, "span", 25, 64);
        $$renderer2.push(`${$.escape(label)}</span>`);
        $.pop_element();
        $$renderer2.push(`<span${$.attr_class($.clsx(slots().value()))}>`);
        $.push_element($$renderer2, "span", 25, 84);
        $$renderer2.push(`${$.escape(Math.round(level() * 100))}%</span>`);
        $.pop_element();
        $$renderer2.push(`</div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (mode === "waveform") {
        $$renderer2.push(`<!--[0--><svg${$.attr_class($.clsx(slots().waveform()))} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">`);
        $.push_element($$renderer2, "svg", 27, 4);
        $$renderer2.push(`<path d="M0 50 H100" fill="none" stroke="currentColor" opacity="0.25" vector-effect="non-scaling-stroke">`);
        $.push_element($$renderer2, "path", 27, 102);
        $$renderer2.push(`</path>`);
        $.pop_element();
        $$renderer2.push(`<polyline${$.attr("points", points())} fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke">`);
        $.push_element($$renderer2, "polyline", 27, 208);
        $$renderer2.push(`</polyline>`);
        $.pop_element();
        $$renderer2.push(`</svg>`);
        $.pop_element();
      } else {
        $$renderer2.push(`<!--[-1--><div${$.attr_class($.clsx(slots().track()))} aria-hidden="true">`);
        $.push_element($$renderer2, "div", 29, 4);
        $$renderer2.push(`<!--[-->`);
        const each_array = $.ensure_array_like(Array(compact ? 6 : 20));
        for (let i = 0, $$length = each_array.length; i < $$length; i++) {
          let _ = each_array[i];
          $$renderer2.push(`<span data-audio-segment=""${$.attr_class($.clsx(slots().segment({
            class: level() * (compact ? 6 : 20) > i ? i >= (compact ? 5 : 18) ? "bg-feedback-danger-foreground" : i >= (compact ? 4 : 15) ? "bg-feedback-warning-foreground" : "bg-feedback-success-foreground" : ""
          })))}>`);
          $.push_element($$renderer2, "span", 29, 93);
          $$renderer2.push(`</span>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--></div>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
    },
    AudioMeter
  );
}
AudioMeter.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var AudioMeter_default = AudioMeter;
export {
  AudioMeter_default as default
};
