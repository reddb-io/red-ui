Progress[$.FILENAME] = "kits/base/src/Progress.svelte";
import * as $ from "svelte/internal/server";
import { formatPercent, isDeterminate, normalizeRange } from "./progress.behavior.js";
import { progress } from "./progress.variants.js";
import { segmentGeometry } from "./core/segments.js";
import { segments as segmentStyles } from "./segments.variants.js";
function Progress($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      $.push_element($$renderer2, "div", 71, 0);
      if (summary) {
        $$renderer2.push(`<!--[0--><div data-progress-summary=""${$.attr_class($.clsx(slots().summary()))} aria-hidden="true">`);
        $.push_element($$renderer2, "div", 84, 4);
        $$renderer2.push(`<span${$.attr_class($.clsx(slots().label()))}>`);
        $.push_element($$renderer2, "span", 85, 6);
        $$renderer2.push(`${$.escape(label)}</span>`);
        $.pop_element();
        $$renderer2.push(` <span${$.attr_class($.clsx(slots().value()))}>`);
        $.push_element($$renderer2, "span", 86, 6);
        $$renderer2.push(`${$.escape(valueText())}</span>`);
        $.pop_element();
        $$renderer2.push(`</div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (discrete() && determinate()) {
        $$renderer2.push(`<!--[0--><div data-progress-track="" data-segmented=""${$.attr("data-aggregated", discrete().aggregated || void 0)}${$.attr_class($.clsx(discreteSlots.track()))} aria-hidden="true"${$.attr_style("", {
          "grid-template-columns": `repeat(${discrete().columns}, minmax(0, 1fr))`
        })}>`);
        $.push_element($$renderer2, "div", 90, 4);
        $$renderer2.push(`<!--[-->`);
        const each_array = $.ensure_array_like(discrete().fills);
        for (let i = 0, $$length = each_array.length; i < $$length; i++) {
          let fill = each_array[i];
          $$renderer2.push(`<div${$.attr_class($.clsx(discreteSlots.cell()))}>`);
          $.push_element($$renderer2, "div", 98, 43);
          $$renderer2.push(`<div data-segment-fill=""${$.attr_class($.clsx(slots().indicator({ class: discreteSlots.fill() })))}${$.attr_style("", { width: `${fill}%` })}>`);
          $.push_element($$renderer2, "div", 99, 10);
          $$renderer2.push(`</div>`);
          $.pop_element();
          $$renderer2.push(`</div>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--></div>`);
        $.pop_element();
      } else {
        $$renderer2.push(`<!--[-1--><div data-progress-track=""${$.attr_class($.clsx(slots().track()))} aria-hidden="true">`);
        $.push_element($$renderer2, "div", 107, 4);
        $$renderer2.push(`<div data-progress-indicator=""${$.attr_class($.clsx(slots().indicator()))}${$.attr_style("", { width: determinate() ? `${range().percent}%` : void 0 })}>`);
        $.push_element($$renderer2, "div", 108, 6);
        $$renderer2.push(`</div>`);
        $.pop_element();
        $$renderer2.push(`</div>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
    },
    Progress
  );
}
Progress.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Progress_default = Progress;
export {
  Progress_default as default
};
