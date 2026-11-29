Meter[$.FILENAME] = "kits/base/src/Meter.svelte";
import * as $ from "svelte/internal/server";
import { meter } from "./meter.variants.js";
import { formatPercent, normalizeRange } from "./progress.behavior.js";
import { segmentGeometry } from "./core/segments.js";
import { segments as segmentStyles } from "./segments.variants.js";
function Meter($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        value,
        min = 0,
        max = 100,
        label = "Meter",
        formatValue,
        tone = "neutral",
        layout = "stacked",
        labelHidden = false,
        segments,
        segmentColumns,
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const range = $.derived(() => normalizeRange(value, min, max));
      const valueText = $.derived(() => formatValue?.(range().value) ?? formatPercent(range()));
      const slots = $.derived(() => meter({ tone, layout, labelHidden }));
      const discrete = $.derived(() => segments === void 0 ? void 0 : segmentGeometry(segments, range().percent, segmentColumns));
      const discreteSlots = segmentStyles();
      $$renderer2.push(`<div${$.attributes({
        ...rest,
        "data-meter": true,
        "data-tone": tone,
        class: $.clsx(slots().root({ class: className })),
        role: "meter",
        "aria-label": label,
        "aria-valuemin": range().min,
        "aria-valuemax": range().max,
        "aria-valuenow": range().value,
        "aria-valuetext": valueText()
      })}>`);
      $.push_element($$renderer2, "div", 88, 0);
      $$renderer2.push(`<div data-meter-summary=""${$.attr_class($.clsx(slots().summary()))} aria-hidden="true">`);
      $.push_element($$renderer2, "div", 100, 2);
      $$renderer2.push(`<span${$.attr_class($.clsx(slots().label()))}>`);
      $.push_element($$renderer2, "span", 101, 4);
      $$renderer2.push(`${$.escape(label)}</span>`);
      $.pop_element();
      $$renderer2.push(` <span${$.attr_class($.clsx(slots().value()))}>`);
      $.push_element($$renderer2, "span", 102, 4);
      $$renderer2.push(`${$.escape(valueText())}</span>`);
      $.pop_element();
      $$renderer2.push(`</div>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (discrete()) {
        $$renderer2.push(`<!--[0--><div data-meter-track="" data-segmented=""${$.attr("data-aggregated", discrete().aggregated || void 0)}${$.attr_class($.clsx(discreteSlots.track()))} aria-hidden="true"${$.attr_style("", {
          "grid-template-columns": `repeat(${discrete().columns}, minmax(0, 1fr))`
        })}>`);
        $.push_element($$renderer2, "div", 105, 4);
        $$renderer2.push(`<!--[-->`);
        const each_array = $.ensure_array_like(discrete().fills);
        for (let i = 0, $$length = each_array.length; i < $$length; i++) {
          let fill = each_array[i];
          $$renderer2.push(`<div${$.attr_class($.clsx(discreteSlots.cell()))}>`);
          $.push_element($$renderer2, "div", 113, 43);
          $$renderer2.push(`<div data-segment-fill=""${$.attr_class($.clsx(slots().indicator({ class: discreteSlots.fill() })))}${$.attr_style("", { width: `${fill}%` })}>`);
          $.push_element($$renderer2, "div", 114, 10);
          $$renderer2.push(`</div>`);
          $.pop_element();
          $$renderer2.push(`</div>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--></div>`);
        $.pop_element();
      } else {
        $$renderer2.push(`<!--[-1--><div data-meter-track=""${$.attr_class($.clsx(slots().track()))} aria-hidden="true">`);
        $.push_element($$renderer2, "div", 122, 4);
        $$renderer2.push(`<div data-meter-indicator=""${$.attr_class($.clsx(slots().indicator()))}${$.attr_style("", { width: `${range().percent}%` })}>`);
        $.push_element($$renderer2, "div", 123, 6);
        $$renderer2.push(`</div>`);
        $.pop_element();
        $$renderer2.push(`</div>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
    },
    Meter
  );
}
Meter.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Meter_default = Meter;
export {
  Meter_default as default
};
