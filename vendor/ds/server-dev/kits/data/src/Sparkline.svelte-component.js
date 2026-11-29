Sparkline[$.FILENAME] = "kits/data/src/Sparkline.svelte";
import * as $ from "svelte/internal/server";
import { Skeleton } from "@reddb-io/design-system/base";
import { tokenColor } from "@reddb-io/design-system/base/recipes";
import { onMount } from "svelte";
import { COMFORTABLE_CHART_RHYTHM, observeChartRhythm } from "./chart.js";
import { chartFigure } from "./chart.variants.js";
import { sparklineEngine } from "./chart-engines.js";
import { lazyChart } from "./chart-loader.runes.js";
function Sparkline($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        values,
        label = "Trend",
        strokeWidth = 2,
        series = 1,
        color,
        variant = "line",
        curve = "smooth",
        width,
        height,
        loading = "lazy",
        class: className = ""
      } = $$props;
      const ROWS = 1.5;
      let box = void 0;
      let rhythm = COMFORTABLE_CHART_RHYTHM;
      let probe;
      let figure = void 0;
      const chart = lazyChart(sparklineEngine, () => figure, () => loading);
      onMount(() => observeChartRhythm(probe, (next) => rhythm = next));
      const data = $.derived(() => values.map((y, x) => ({ x, y })));
      const drawingWidth = $.derived(() => width ?? (box && box.width > 0 ? Math.floor(box.width) : 160));
      const drawingHeight = $.derived(() => height ?? Math.round(rhythm.row * ROWS));
      $$renderer2.push(`<figure data-ds-chart=""${$.attr("aria-busy", !chart.Engine || void 0)}${$.attr("data-chart-loaded", chart.Engine ? "" : void 0)} data-chart-kind="sparkline"${$.attr("data-chart-variant", variant)}${$.attr("data-chart-series", series)}${$.attr("data-chart-width", width === void 0 ? "fluid" : "fixed")} role="img"${$.attr("aria-label", label)}${$.attr_class($.clsx(chartFigure({
        series,
        fluid: width === void 0,
        class: `${width === void 0 ? "block w-full" : "inline-block max-w-full"} ${className}`
      })))}${$.attr_style("", {
        "--color-primary": tokenColor(color, `var(--reddb-color-series-${series})`)
      })}>`);
      $.push_element($$renderer2, "figure", 50, 0);
      $$renderer2.push(`<span data-chart-rhythm-probe="" aria-hidden="true" class="pointer-events-none invisible absolute start-0 top-0 h-[var(--reddb-spatial-control-height-md)] w-[var(--reddb-spatial-inset-sm)]">`);
      $.push_element($$renderer2, "span", 65, 2);
      $$renderer2.push(`</span>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (chart.Engine) {
        $$renderer2.push("<!--[0-->");
        const Engine = chart.Engine;
        if (Engine) {
          $$renderer2.push("<!--[-->");
          Engine($$renderer2, {
            strokeWidth,
            data: data(),
            curve,
            variant,
            width: drawingWidth(),
            height: drawingHeight()
          });
          $$renderer2.push("<!--]-->");
        } else {
          $$renderer2.push("<!--[!-->");
          $$renderer2.push("<!--]-->");
        }
      } else {
        $$renderer2.push(`<!--[-1--><div data-chart-placeholder="" aria-hidden="true" class="max-w-full"${$.attr_style("", {
          height: height === void 0 ? `calc(var(--reddb-spatial-control-height-md) * ${ROWS})` : `${height}px`,
          width: width === void 0 ? "100%" : `${width}px`
        })}>`);
        $.push_element($$renderer2, "div", 78, 4);
        Skeleton($$renderer2, {
          shape: variant === "bar" ? "column" : variant,
          class: "h-full max-w-none"
        });
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></figure>`);
      $.pop_element();
    },
    Sparkline
  );
}
Sparkline.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Sparkline_default = Sparkline;
export {
  Sparkline_default as default
};
