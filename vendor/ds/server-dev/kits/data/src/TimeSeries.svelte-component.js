TimeSeries[$.FILENAME] = "kits/data/src/TimeSeries.svelte";
import * as $ from "svelte/internal/server";
import { Skeleton } from "@reddb-io/design-system/base";
import { tokenColor } from "@reddb-io/design-system/base/recipes";
import { onMount } from "svelte";
import { quietControl } from "@reddb-io/design-system/base";
import {
  timeSeriesPadding,
  formatTimeSample,
  nearestTimeIndex,
  timeSeriesBars,
  timeSeriesDatasets,
  timeSeriesDomain,
  timeSeriesSamples,
  timeSeriesValueDomain
} from "./time-series.js";
import {
  COMFORTABLE_CHART_RHYTHM,
  formatChartNumber,
  observeChartRhythm
} from "./chart.js";
import { chartTimeRange, chartTimeIndex, chartCursor } from "./core/chart-time.js";
import {
  chartSurface,
  chartReadout,
  chartRows,
  chartHeightStyle,
  chartAdaptiveHeight
} from "./chart-layout.variants.js";
import { chartFigure } from "./chart.variants.js";
import { timeSeriesEngine } from "./chart-engines.js";
import { lazyChart } from "./chart-loader.runes.js";
function TimeSeries($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        data,
        timeRange,
        activeX = null,
        onactivexchange,
        onselect,
        label = "Time series",
        variant = "line",
        curve = "smooth",
        presentation = "full",
        layout = "roomy",
        readout = "auto",
        size,
        hiddenSeries = [],
        onhiddenserieschange,
        format = (value) => formatChartNumber(value),
        formatX,
        valueDomain,
        interactive,
        strokeWidth = 2,
        series = 1,
        color,
        palette,
        width,
        height,
        loading = "lazy",
        class: className = ""
      } = $$props;
      const FALLBACK_WIDTH = 640;
      let box = void 0;
      let plotBox = void 0;
      let rhythm = COMFORTABLE_CHART_RHYTHM;
      let probe;
      let figure = void 0;
      const chart = lazyChart(timeSeriesEngine, () => figure, () => loading);
      onMount(() => observeChartRhythm(probe, (next) => rhythm = next));
      const datasets = $.derived(() => timeSeriesDatasets(data, label, series, palette));
      const explores = $.derived(() => interactive ?? (data.length > 0 && "data" in data[0]));
      const legacyRows = $.derived(() => explores() ? 6 : 10);
      const ROWS = $.derived(() => chartRows(layout, legacyRows(), size));
      let keyboard = false;
      const visible = $.derived(() => datasets().filter((dataset) => !hiddenSeries.includes(dataset.id)));
      const points = $.derived(() => datasets().flatMap((dataset) => dataset.data));
      const viewport = $.derived(() => chartTimeRange(timeRange));
      const allSamples = $.derived(() => timeSeriesSamples(datasets()));
      const samples = $.derived(() => viewport() ? allSamples().filter((sample2) => +sample2 >= viewport()[0] && +sample2 <= viewport()[1]) : allSamples());
      const bars = $.derived(() => timeSeriesBars(datasets()));
      const domain = $.derived(() => {
        if (viewport()) return viewport();
        const domain2 = timeSeriesDomain(allSamples());
        if (variant !== "bar") return domain2;
        let low = Infinity, high = -Infinity;
        for (const series2 of bars()) for (const bar of series2.data) {
          low = Math.min(low, bar.x);
          high = Math.max(high, bar.x1);
        }
        return Number.isFinite(low) ? [low, high] : domain2;
      });
      const fixedValues = $.derived(() => timeSeriesValueDomain(valueDomain, variant !== "line"));
      const barDomain = $.derived(() => {
        let low = 0, high = 0;
        for (const series2 of bars()) for (const bar of series2.data) {
          low = Math.min(low, bar.y, bar.y1);
          high = Math.max(high, bar.y, bar.y1);
        }
        return [low, high === low ? low + 1 : high];
      });
      const index = $.derived(() => chartTimeIndex(samples(), activeX, (sample2) => +sample2));
      const sample = $.derived(() => samples()[index()]);
      const sampleLabel = $.derived(() => sample() === void 0 ? "No samples" : (formatX ?? formatTimeSample)(sample()));
      const readings = $.derived(() => visible().map((dataset) => ({ ...dataset, value: dataset.samples.get(+(sample() ?? NaN)) })));
      const announcement = $.derived(() => `${sampleLabel()}. ${readings().map((reading) => `${reading.label}: ${reading.value === void 0 ? "No sample" : format(reading.value)}`).join(", ")}`);
      function inspect(value) {
        activeX = value;
        onactivexchange?.(value);
      }
      function toggle(id) {
        hiddenSeries = hiddenSeries.includes(id) ? hiddenSeries.filter((value) => value !== id) : [...hiddenSeries, id];
        onhiddenserieschange?.(hiddenSeries);
      }
      function explorePointer(event, commit = false) {
        if (!explores() || samples().length === 0) return;
        keyboard = false;
        const box2 = event.currentTarget.getBoundingClientRect();
        const fraction = Math.max(0, Math.min(1, (event.clientX - box2.left - padding().left) / Math.max(1, drawingWidth() - padding().left - padding().right)));
        const value = +samples()[nearestTimeIndex(samples(), domain()[0] + fraction * (domain()[1] - domain()[0]))];
        inspect(value);
        if (commit) onselect?.(value);
      }
      function exploreKey(event) {
        if (!explores() || samples().length === 0) return;
        if (event.key === "Escape") {
          inspect(null);
          return;
        }
        if (onselect && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onselect(+samples()[index()]);
          return;
        }
        const next = event.key === "Home" ? 0 : event.key === "End" ? samples().length - 1 : ["ArrowRight", "ArrowUp"].includes(event.key) ? index() + 1 : ["ArrowLeft", "ArrowDown"].includes(event.key) ? index() - 1 : void 0;
        if (next === void 0) return;
        event.preventDefault();
        keyboard = true;
        inspect(+samples()[Math.max(0, Math.min(samples().length - 1, next))]);
      }
      const drawingWidth = $.derived(() => width ?? (box && box.width > 0 ? Math.floor(box.width) : FALLBACK_WIDTH));
      const drawingHeight = $.derived(() => Math.max(1, plotBox?.height ? Math.floor(plotBox.height) : typeof height === "number" ? height : Math.round(rhythm.row * ROWS())));
      const baseline = $.derived(() => variant !== "line" ? 0 : void 0);
      const extremes = $.derived(() => {
        let low = baseline() ?? Infinity;
        let high = baseline() ?? -Infinity;
        for (const point of points()) {
          if (!Number.isFinite(point.y)) continue;
          low = Math.min(low, point.y);
          high = Math.max(high, point.y);
        }
        return Number.isFinite(low) ? [low, high] : [];
      });
      const padding = $.derived(() => timeSeriesPadding(samples(), domain(), (fixedValues() ?? (variant === "bar" || variant === "stacked-area" ? barDomain() : extremes())).map((value) => format(value)), formatX, rhythm.inset, presentation === "minimal"));
      $$renderer2.push(`<figure data-ds-chart=""${$.attr("aria-busy", !chart.Engine || void 0)}${$.attr("data-chart-loaded", chart.Engine ? "" : void 0)} data-chart-kind="time-series"${$.attr("data-chart-variant", variant)}${$.attr("data-chart-inspecting", chartCursor(activeX, domain()) !== void 0 ? "" : void 0)}${$.attr("data-chart-presentation", presentation)}${$.attr("data-chart-layout", layout)}${$.attr("data-chart-readout", readout)}${$.attr("data-chart-series", series)}${$.attr("data-chart-width", width === void 0 ? "fluid" : "fixed")}${$.attr("role", explores() ? "group" : "img")}${$.attr("aria-label", label)}${$.attr_class($.clsx(chartFigure({
        series,
        fluid: width === void 0,
        class: `w-full overflow-hidden rounded-lg ${chartSurface({ fill: height === "fill" })} ${className}`
      })))}${$.attr_style("", {
        "--color-primary": tokenColor(color, `var(--reddb-color-series-${series})`)
      })}>`);
      $.push_element($$renderer2, "figure", 164, 0);
      $$renderer2.push(`<span data-chart-rhythm-probe="" aria-hidden="true" class="pointer-events-none invisible absolute start-0 top-0 h-[var(--reddb-spatial-control-height-md)] w-[var(--reddb-spatial-inset-sm)]">`);
      $.push_element($$renderer2, "span", 183, 2);
      $$renderer2.push(`</span>`);
      $.pop_element();
      $$renderer2.push(`  <div data-chart-explorer=""${$.attr("role", explores() ? "slider" : void 0)}${$.attr("tabindex", explores() && samples().length > 0 ? 0 : void 0)}${$.attr("aria-label", explores() ? `Explore ${label}` : void 0)}${$.attr("aria-orientation", explores() ? "horizontal" : void 0)}${$.attr("aria-valuemin", explores() ? 0 : void 0)}${$.attr("aria-valuemax", explores() ? Math.max(0, samples().length - 1) : void 0)}${$.attr("aria-valuenow", explores() ? index() : void 0)}${$.attr("aria-valuetext", explores() ? announcement() : void 0)}${$.attr_class(`relative min-h-0 shrink-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus ${height === "fill" ? "flex-1" : chartAdaptiveHeight(layout, legacyRows(), size, height)}`)}${$.attr_style("", { height: chartHeightStyle(layout, legacyRows(), size, height) })}>`);
      $.push_element($$renderer2, "div", 191, 2);
      if (chart.Engine) {
        $$renderer2.push("<!--[0-->");
        const Engine = chart.Engine;
        if (Engine) {
          $$renderer2.push("<!--[-->");
          Engine($$renderer2, {
            strokeWidth,
            data: points(),
            datasets: visible(),
            variant,
            curve,
            presentation,
            format,
            formatX,
            baseline: baseline(),
            domain: domain(),
            samples: samples(),
            valueDomain: fixedValues(),
            barDomain: barDomain(),
            cursor: explores() ? chartCursor(activeX, domain()) : void 0,
            width: drawingWidth(),
            height: drawingHeight(),
            padding: padding()
          });
          $$renderer2.push("<!--]-->");
        } else {
          $$renderer2.push("<!--[!-->");
          $$renderer2.push("<!--]-->");
        }
      } else {
        $$renderer2.push(`<!--[-1--><div data-chart-placeholder="" aria-hidden="true" class="h-full w-full">`);
        $.push_element($$renderer2, "div", 216, 4);
        Skeleton($$renderer2, {
          shape: variant === "bar" ? "column" : variant === "line" ? "line" : "area",
          class: "h-full max-w-none"
        });
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (explores()) {
        $$renderer2.push(`<!--[0--><div data-chart-legend=""${$.attr("aria-label", `${label} series`)} class="flex flex-wrap gap-[var(--reddb-spatial-gap-sm)]">`);
        $.push_element($$renderer2, "div", 224, 4);
        $$renderer2.push(`<!--[-->`);
        const each_array = $.ensure_array_like(datasets());
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let dataset = each_array[$$index];
          $$renderer2.push(`<button type="button"${$.attr("aria-pressed", !hiddenSeries.includes(dataset.id))}${$.attr("data-chart-legend-item", dataset.id)}${$.attr_class($.clsx(quietControl({
            ink: "foreground",
            class: "inline-flex min-h-[var(--reddb-spatial-control-height-sm)] items-center gap-[var(--reddb-spatial-gap-sm)] rounded-md px-[var(--reddb-spatial-gap-sm)] aria-[pressed=false]:text-ink-muted"
          })))}>`);
          $.push_element($$renderer2, "button", 226, 8);
          $$renderer2.push(`<span aria-hidden="true"${$.attr_class(`size-[var(--reddb-spatial-gap-md)] rounded-full border border-current ${hiddenSeries.includes(dataset.id) ? "bg-transparent" : "bg-current"}`)}${$.attr_style("", { color: dataset.paint })}>`);
          $.push_element($$renderer2, "span", 229, 10);
          $$renderer2.push(`</span>`);
          $.pop_element();
          $$renderer2.push(` <span class="text-caption">`);
          $.push_element($$renderer2, "span", 230, 10);
          $$renderer2.push(`${$.escape(dataset.label)}</span>`);
          $.pop_element();
          $$renderer2.push(`</button>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--></div>`);
        $.pop_element();
        $$renderer2.push(` <div data-chart-tooltip=""${$.attr("aria-live", keyboard ? "polite" : "off")}${$.attr_class($.clsx(readout === "hidden" ? "sr-only" : `flex shrink-0 min-h-[var(--reddb-spatial-control-height-md)] flex-wrap items-center gap-x-[var(--reddb-spatial-layout-gap-sm)] gap-y-[var(--reddb-spatial-gap-sm)] text-caption text-ink-muted tabular-nums ${chartReadout(layout, readout)}`))}>`);
        $.push_element($$renderer2, "div", 234, 4);
        $$renderer2.push(`<span data-chart-sample="">`);
        $.push_element($$renderer2, "span", 235, 6);
        $$renderer2.push(`${$.escape(sampleLabel())}</span>`);
        $.pop_element();
        $$renderer2.push(` <!--[-->`);
        const each_array_1 = $.ensure_array_like(readings());
        for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
          let reading = each_array_1[$$index_1];
          $$renderer2.push(`<span${$.attr("data-chart-reading", reading.id)}>`);
          $.push_element($$renderer2, "span", 237, 8);
          $$renderer2.push(`${$.escape(reading.label)} <strong class="font-medium text-foreground">`);
          $.push_element($$renderer2, "strong", 237, 62);
          $$renderer2.push(`${$.escape(reading.value === void 0 ? "No sample" : format(reading.value))}</strong>`);
          $.pop_element();
          $$renderer2.push(`</span>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--> `);
        if (visible().length === 0) {
          $$renderer2.push(`<!--[0--><span>`);
          $.push_element($$renderer2, "span", 239, 32);
          $$renderer2.push(`All series hidden. Use the legend to restore them.</span>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></figure>`);
      $.pop_element();
      $.bind_props($$props, { activeX, hiddenSeries });
    },
    TimeSeries
  );
}
TimeSeries.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var TimeSeries_default = TimeSeries;
export {
  TimeSeries_default as default
};
