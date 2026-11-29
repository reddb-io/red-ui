import * as $ from "svelte/internal/server";
import { formatPercent, isDeterminate, normalizeRange } from "./progress.behavior.js";
import { progress } from "./progress.variants.js";
import { segmentGeometry } from "./core/segments.js";
import { segments as segmentStyles } from "./segments.variants.js";
function Progress($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      value,
      min = 0,
      max = 100,
      label = "Progress",
      summary = false,
      formatValue,
      tone = "neutral",
      segments,
      segmentColumns,
      class: className,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    const determinate = $.derived(() => isDeterminate(value));
    const range = $.derived(() => normalizeRange(isDeterminate(value) ? value : min, min, max));
    const valueText = $.derived(() => determinate() ? formatValue?.(range().value) ?? formatPercent(range()) : "In progress");
    const slots = $.derived(() => progress({ tone, indeterminate: !determinate() }));
    const discrete = $.derived(() => segments === void 0 ? void 0 : segmentGeometry(segments, range().percent, segmentColumns));
    const discreteSlots = segmentStyles();
    $$renderer2.push(`<div${$.attributes({
      ...rest,
      "data-progress": true,
      "data-state": determinate() ? "determinate" : "indeterminate",
      class: $.clsx(slots().root({ class: className })),
      role: "progressbar",
      "aria-label": label,
      "aria-valuemin": range().min,
      "aria-valuemax": range().max,
      "aria-valuenow": determinate() ? range().value : void 0,
      "aria-valuetext": valueText()
    })}>`);
    if (summary) {
      $$renderer2.push(`<!--[0--><div data-progress-summary=""${$.attr_class($.clsx(slots().summary()))} aria-hidden="true"><span${$.attr_class($.clsx(slots().label()))}>${$.escape(label)}</span> <span${$.attr_class($.clsx(slots().value()))}>${$.escape(valueText())}</span></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (discrete() && determinate()) {
      $$renderer2.push(`<!--[0--><div data-progress-track="" data-segmented=""${$.attr("data-aggregated", discrete().aggregated || void 0)}${$.attr_class($.clsx(discreteSlots.track()))} aria-hidden="true"${$.attr_style("", {
        "grid-template-columns": `repeat(${discrete().columns}, minmax(0, 1fr))`
      })}><!--[-->`);
      const each_array = $.ensure_array_like(discrete().fills);
      for (let i = 0, $$length = each_array.length; i < $$length; i++) {
        let fill = each_array[i];
        $$renderer2.push(`<div${$.attr_class($.clsx(discreteSlots.cell()))}><div data-segment-fill=""${$.attr_class($.clsx(slots().indicator({ class: discreteSlots.fill() })))}${$.attr_style("", { width: `${fill}%` })}></div></div>`);
      }
      $$renderer2.push(`<!--]--></div>`);
    } else {
      $$renderer2.push(`<!--[-1--><div data-progress-track=""${$.attr_class($.clsx(slots().track()))} aria-hidden="true"><div data-progress-indicator=""${$.attr_class($.clsx(slots().indicator()))}${$.attr_style("", { width: determinate() ? `${range().percent}%` : void 0 })}></div></div>`);
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  Progress as default
};
