Histogram[$.FILENAME] = "kits/data/src/Histogram.svelte";
import * as $ from "svelte/internal/server";
import { Skeleton } from "@reddb-io/design-system/base";
import { tokenColor } from "@reddb-io/design-system/base/recipes";
import { histogramBins } from "./core/histogram.js";
import { onMount } from "svelte";
import {
  CATEGORY_AXIS_GUTTER_PX,
  CHART_ROWS,
  COMFORTABLE_CHART_RHYTHM,
  bandLabelCount,
  observeChartRhythm,
  valueAxisGutter
} from "./chart.js";
import { chartFigure } from "./chart.variants.js";
import { histogramEngine } from "./chart-engines.js";
import { lazyChart } from "./chart-loader.runes.js";
export * from "./core/histogram.js";
function Histogram($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        values,
        bins = 10,
        label = "Histogram",
        format,
        series = 1,
        color,
        width,
        height,
        size = "lg",
        loading = "lazy",
        class: className = ""
      } = $$props;
      const FALLBACK_WIDTH = 640;
      const ROWS = $.derived(() => CHART_ROWS[size]);
      const BAND_PADDING = 0.08;
      const COUNT_TICK_SPACING = 50;
      let box = void 0;
      let rhythm = COMFORTABLE_CHART_RHYTHM;
      let probe;
      let figure = void 0;
      const chart = lazyChart(histogramEngine, () => figure, () => loading);
      onMount(() => observeChartRhythm(probe, (next) => rhythm = next));
      const data = $.derived(() => histogramBins(values, bins, format));
      const largestCount = $.derived(() => data().reduce((largest, bin) => Math.max(largest, bin.count), 0));
      const drawingWidth = $.derived(() => width ?? (box && box.width > 0 ? Math.floor(box.width) : FALLBACK_WIDTH));
      const drawingHeight = $.derived(() => height ?? Math.round(rhythm.row * ROWS()));
      const padding = $.derived(() => ({
        top: rhythm.inset,
        right: rhythm.inset,
        bottom: CATEGORY_AXIS_GUTTER_PX,
        left: valueAxisGutter([String(largestCount())])
      }));
      const countTickCount = $.derived(() => Math.max(2, Math.round((drawingHeight() - padding().top - padding().bottom) / COUNT_TICK_SPACING)));
      const countTicks = (scale) => (scale.ticks?.(countTickCount()) ?? []).filter((tick) => typeof tick === "number" && Number.isInteger(tick));
      const binTicks = $.derived(() => bandLabelCount(data().map((bin) => bin.label), drawingWidth() - padding().left - padding().right));
      $$renderer2.push(`<figure data-ds-chart=""${$.attr("aria-busy", !chart.Engine || void 0)}${$.attr("data-chart-loaded", chart.Engine ? "" : void 0)} data-chart-kind="histogram"${$.attr("data-chart-series", series)}${$.attr("data-chart-width", width === void 0 ? "fluid" : "fixed")} role="img"${$.attr("aria-label", label)}${$.attr_class($.clsx(chartFigure({
        series,
        fluid: width === void 0,
        class: `w-full overflow-hidden rounded-lg ${className}`
      })))}${$.attr_style("", {
        "--color-primary": tokenColor(color, `var(--reddb-color-series-${series})`)
      })}>`);
      $.push_element($$renderer2, "figure", 89, 0);
      $$renderer2.push(`<span data-chart-rhythm-probe="" aria-hidden="true" class="pointer-events-none invisible absolute start-0 top-0 h-[var(--reddb-spatial-control-height-md)] w-[var(--reddb-spatial-inset-sm)]">`);
      $.push_element($$renderer2, "span", 103, 2);
      $$renderer2.push(`</span>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (chart.Engine) {
        $$renderer2.push("<!--[0-->");
        const Engine = chart.Engine;
        if (Engine) {
          $$renderer2.push("<!--[-->");
          Engine($$renderer2, {
            data: data(),
            width: drawingWidth(),
            height: drawingHeight(),
            padding: padding(),
            bandPadding: BAND_PADDING,
            countTicks,
            binTicks: binTicks()
          });
          $$renderer2.push("<!--]-->");
        } else {
          $$renderer2.push("<!--[!-->");
          $$renderer2.push("<!--]-->");
        }
      } else {
        $$renderer2.push(`<!--[-1--><div data-chart-placeholder="" aria-hidden="true" class="w-full"${$.attr_style("", {
          height: height === void 0 ? `calc(var(--reddb-spatial-control-height-md) * ${ROWS()})` : `${height}px`
        })}>`);
        $.push_element($$renderer2, "div", 124, 4);
        Skeleton($$renderer2, { shape: "column", class: "h-full max-w-none" });
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></figure>`);
      $.pop_element();
    },
    Histogram
  );
}
Histogram.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Histogram_default = Histogram;
export {
  Histogram_default as default
};
