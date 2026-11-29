TimeSeriesChart[$.FILENAME] = "kits/data/src/internal/TimeSeriesChart.svelte";
import * as $ from "svelte/internal/server";
import { Area, Axis, ChartCore as Chart, Grid, Rect, Spline, Svg } from "layerchart/svg";
import { curveLinear, curveMonotoneX } from "d3-shape";
import { chartWindowPoints } from "../core/chart-time.js";
import { timeSeriesSamples } from "../time-series.js";
import {
  formatTimeTick,
  timeSeriesAreas,
  timeSeriesBars,
  timeSeriesDateTicks
} from "../time-series.js";
function TimeSeriesChart($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const uid = $.props_id($$renderer2);
      const {
        strokeWidth = 2,
        data,
        datasets,
        domain,
        samples,
        valueDomain,
        barDomain,
        cursor,
        formatX,
        variant,
        curve,
        presentation,
        format,
        baseline,
        width,
        height,
        padding
      } = $$props;
      const clipId = `${uid}-plot`;
      const plotDatasets = $.derived(() => datasets.map((dataset) => ({
        ...dataset,
        data: chartWindowPoints(dataset.data, domain, (point) => +point.x)
      })));
      const plotSamples = $.derived(() => timeSeriesSamples(plotDatasets()));
      const bars = $.derived(() => timeSeriesBars(plotDatasets(), plotSamples()));
      const areas = $.derived(() => timeSeriesAreas(plotDatasets(), plotSamples()));
      const interpolation = $.derived(() => curve === "smooth" ? curveMonotoneX : curveLinear);
      const dateTicks = $.derived(() => timeSeriesDateTicks(samples, (width - padding.left - padding.right) / Math.max(padding.left, 1)));
      const cursorPixel = $.derived(() => cursor === void 0 ? void 0 : (+cursor - domain[0]) / (domain[1] - domain[0]) * (width - padding.left - padding.right));
      Chart($$renderer2, {
        ssr: true,
        data,
        x: "x",
        y: "y",
        yBaseline: baseline,
        xDomain: domain,
        xNice: false,
        yDomain: valueDomain ?? (variant === "bar" || variant === "stacked-area" ? barDomain : data.length === 0 ? [0, 1] : void 0),
        yNice: valueDomain === void 0,
        width,
        height,
        tooltipContext: false,
        padding,
        children: $.prevent_snippet_stringification(($$renderer3) => {
          Svg($$renderer3, {
            children: $.prevent_snippet_stringification(($$renderer4) => {
              if (presentation === "full") {
                $$renderer4.push("<!--[0-->");
                Grid($$renderer4, { y: true });
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]--><defs>`);
              $.push_element($$renderer4, "defs", 67, 4);
              $$renderer4.push(`<clipPath${$.attr("id", clipId)}>`);
              $.push_element($$renderer4, "clipPath", 67, 10);
              $$renderer4.push(`<rect${$.attr("width", Math.max(1, width - padding.left - padding.right))}${$.attr("height", Math.max(1, height - padding.top - padding.bottom))}>`);
              $.push_element($$renderer4, "rect", 67, 32);
              $$renderer4.push(`</rect>`);
              $.pop_element();
              $$renderer4.push(`</clipPath>`);
              $.pop_element();
              $$renderer4.push(`</defs>`);
              $.pop_element();
              $$renderer4.push(`<g${$.attr("clip-path", `url(#${clipId})`)}>`);
              $.push_element($$renderer4, "g", 68, 4);
              $$renderer4.push(`<!--[-->`);
              const each_array = $.ensure_array_like(plotDatasets());
              for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
                let dataset = each_array[$$index];
                $$renderer4.push(`<g${$.attr("data-chart-line", dataset.id)}>`);
                $.push_element($$renderer4, "g", 70, 6);
                if (variant === "bar") {
                  $$renderer4.push("<!--[0-->");
                  Rect($$renderer4, {
                    data: bars().find((series) => series.id === dataset.id)?.data ?? [],
                    x0: "x",
                    x1: "x1",
                    y0: "y",
                    y1: "y1",
                    fill: dataset.paint,
                    "data-chart-column": true
                  });
                } else if (variant === "stacked-area") {
                  $$renderer4.push("<!--[1-->");
                  const band = areas().find((series) => series.id === dataset.id)?.data ?? [];
                  Area($$renderer4, {
                    data: band,
                    x: "x",
                    y0: "y",
                    y1: "y1",
                    defined: (point) => point.defined,
                    curve: interpolation(),
                    fill: dataset.paint,
                    fillOpacity: 0.7,
                    "data-chart-area": dataset.id
                  });
                  $$renderer4.push(`<!---->`);
                  Spline($$renderer4, {
                    data: band,
                    x: "x",
                    y: "y1",
                    defined: (point) => point.defined,
                    curve: interpolation(),
                    stroke: dataset.paint,
                    strokeWidth
                  });
                  $$renderer4.push(`<!---->`);
                } else if (variant === "area") {
                  $$renderer4.push("<!--[2-->");
                  Area($$renderer4, {
                    data: dataset.data,
                    y0: () => 0,
                    curve: interpolation(),
                    fill: dataset.paint,
                    fillOpacity: 0.3
                  });
                } else {
                  $$renderer4.push("<!--[-1-->");
                }
                $$renderer4.push(`<!--]-->`);
                if (variant !== "bar" && variant !== "stacked-area") {
                  $$renderer4.push("<!--[0-->");
                  Spline($$renderer4, {
                    data: dataset.data,
                    curve: interpolation(),
                    stroke: dataset.paint,
                    strokeWidth
                  });
                } else {
                  $$renderer4.push("<!--[-1-->");
                }
                $$renderer4.push(`<!--]--></g>`);
                $.pop_element();
              }
              $$renderer4.push(`<!--]-->`);
              if (cursorPixel() !== void 0) {
                $$renderer4.push(`<!--[0--><line data-chart-cursor=""${$.attr("x1", cursorPixel())}${$.attr("x2", cursorPixel())}${$.attr("y1", 0)}${$.attr("y2", height - padding.top - padding.bottom)} stroke="var(--reddb-color-ink-muted)" stroke-dasharray="3 3">`);
                $.push_element($$renderer4, "line", 84, 6);
                $$renderer4.push(`</line>`);
                $.pop_element();
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]--></g>`);
              $.pop_element();
              if (presentation === "full") {
                $$renderer4.push("<!--[0-->");
                Axis($$renderer4, { placement: "left", format, tickLength: 2, tickMarks: false });
                $$renderer4.push(`<!---->`);
                Axis($$renderer4, {
                  placement: "bottom",
                  ticks: dateTicks(),
                  tickOcclusion: true,
                  format: formatX ?? (dateTicks() ? (value) => formatTimeTick(value, dateTicks()) : void 0)
                });
                $$renderer4.push(`<!---->`);
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]-->`);
            }),
            $$slots: { default: true }
          });
        }),
        $$slots: { default: true }
      });
    },
    TimeSeriesChart
  );
}
TimeSeriesChart.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var TimeSeriesChart_default = TimeSeriesChart;
export {
  TimeSeriesChart_default as default
};
