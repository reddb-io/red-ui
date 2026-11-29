import * as $ from "svelte/internal/server";
import { ringThickness } from "./core/radial.js";
import { tokenColor } from "./core/color-token.js";
import { formatPercent, isDeterminate, normalizeRange } from "./progress.behavior.js";
import { radialProgress } from "./radial-progress.variants.js";
function RadialProgress($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      value,
      min = 0,
      max = 100,
      label = "Progress",
      size = "md",
      formatValue,
      tone = "neutral",
      thickness = 3 / 17,
      color,
      diameter,
      center,
      class: className,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    const stroke = $.derived(() => ringThickness(thickness) * 17);
    const paint = $.derived(() => tokenColor(color, "currentColor"));
    const determinate = $.derived(() => isDeterminate(value));
    const range = $.derived(() => normalizeRange(isDeterminate(value) ? value : min, min, max));
    const reading = $.derived(() => ({
      value: range().value,
      percent: range().percent,
      determinate: determinate()
    }));
    const valueText = $.derived(() => determinate() ? formatValue?.(range().value) ?? formatPercent(range()) : "In progress");
    const slots = $.derived(() => radialProgress({ size, tone, indeterminate: !determinate() }));
    $$renderer2.push(`<div${$.attributes(
      {
        ...rest,
        "data-radial-progress": true,
        "data-state": determinate() ? "determinate" : "indeterminate",
        class: $.clsx(slots().root({ class: className })),
        role: "progressbar",
        "aria-label": label,
        "aria-valuemin": range().min,
        "aria-valuemax": range().max,
        "aria-valuenow": determinate() ? range().value : void 0,
        "aria-valuetext": valueText()
      },
      void 0,
      void 0,
      {
        width: diameter === void 0 ? void 0 : `${diameter}px`,
        height: diameter === void 0 ? void 0 : `${diameter}px`
      }
    )}><svg${$.attr_class($.clsx(slots().svg()))} viewBox="0 0 36 36" aria-hidden="true"><circle${$.attr_class($.clsx(slots().track()))} cx="18" cy="18"${$.attr("r", 17 - stroke() / 2)}${$.attr("stroke-width", stroke())}></circle><circle${$.attr_class($.clsx(slots().indicator()))} cx="18" cy="18"${$.attr("r", 17 - stroke() / 2)} pathLength="100"${$.attr("stroke-width", stroke())} stroke-linecap="round"${$.attr("stroke-dasharray", determinate() ? 100 : 25)}${$.attr("stroke-dashoffset", determinate() ? 100 - range().percent : 0)}${$.attr_style("", { stroke: color ? paint() : void 0 })}></circle></svg> `);
    if (center) {
      $$renderer2.push(`<!--[0--><div data-radial-center="" class="absolute grid place-items-center overflow-hidden"${$.attr_style("", {
        width: `${(1 - thickness) * 94}%`,
        height: `${(1 - thickness) * 94}%`
      })}>`);
      center($$renderer2, reading());
      $$renderer2.push(`<!----></div>`);
    } else {
      $$renderer2.push(`<!--[-1--><span${$.attr_class($.clsx(slots().value()))}>${$.escape(valueText())}</span>`);
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  RadialProgress as default
};
