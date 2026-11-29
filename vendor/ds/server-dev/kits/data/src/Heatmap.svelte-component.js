Heatmap[$.FILENAME] = "kits/data/src/Heatmap.svelte";
import * as $ from "svelte/internal/server";
import { Skeleton } from "@reddb-io/design-system/base";
import { tokenColor } from "@reddb-io/design-system/base/recipes";
import { onMount } from "svelte";
import { COMFORTABLE_CHART_RHYTHM, heatmapStep, observeChartRhythm } from "./chart.js";
import { chartFigure } from "./chart.variants.js";
import { heatmapEngine } from "./chart-engines.js";
import { lazyChart } from "./chart-loader.runes.js";
export * from "./core/heatmap.js";
function Heatmap($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        data,
        start,
        end,
        label = "Heatmap",
        series = 1,
        color,
        width,
        height,
        loading = "lazy",
        class: className = ""
      } = $$props;
      const FALLBACK_WIDTH = 640;
      const ROWS = 5;
      let box = void 0;
      let rhythm = COMFORTABLE_CHART_RHYTHM;
      let probe;
      let figure = void 0;
      const chart = lazyChart(heatmapEngine, () => figure, () => loading);
      onMount(() => observeChartRhythm(probe, (next) => rhythm = next));
      const drawingWidth = $.derived(() => width ?? (box && box.width > 0 ? Math.floor(box.width) : FALLBACK_WIDTH));
      const drawingHeight = $.derived(() => height ?? Math.round(rhythm.row * ROWS));
      const dayOf = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).valueOf();
      const valueByDay = $.derived(() => {
        const totals = /* @__PURE__ */ new Map();
        for (const point of data) {
          if (!Number.isFinite(point.value) || Number.isNaN(point.date.valueOf())) continue;
          const day = dayOf(point.date);
          totals.set(day, (totals.get(day) ?? 0) + point.value);
        }
        return totals;
      });
      const maximum = $.derived(() => {
        const [first, last] = [dayOf(start), end.valueOf()];
        let largest = 0;
        for (const [day, value] of valueByDay()) {
          if (day >= first && day < last) largest = Math.max(largest, value);
        }
        return largest;
      });
      const stepOf = (date) => heatmapStep(valueByDay().get(dayOf(date)), maximum());
      $$renderer2.push(`<figure data-ds-chart=""${$.attr("aria-busy", !chart.Engine || void 0)}${$.attr("data-chart-loaded", chart.Engine ? "" : void 0)} data-chart-kind="heatmap"${$.attr("data-chart-series", series)}${$.attr("data-chart-width", width === void 0 ? "fluid" : "fixed")} role="img"${$.attr("aria-label", label)}${$.attr_class($.clsx(chartFigure({
        series,
        fluid: width === void 0,
        class: `w-full overflow-hidden rounded-lg ${className}`
      })))}${$.attr_style("", {
        "--color-primary": tokenColor(color, `var(--reddb-color-series-${series})`)
      })}>`);
      $.push_element($$renderer2, "figure", 80, 0);
      $$renderer2.push(`<span data-chart-rhythm-probe="" aria-hidden="true" class="pointer-events-none invisible absolute start-0 top-0 h-[var(--reddb-spatial-control-height-md)] w-[var(--reddb-spatial-inset-sm)]">`);
      $.push_element($$renderer2, "span", 94, 2);
      $$renderer2.push(`</span>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (chart.Engine) {
        $$renderer2.push("<!--[0-->");
        const Engine = chart.Engine;
        if (Engine) {
          $$renderer2.push("<!--[-->");
          Engine($$renderer2, {
            start,
            end,
            stepOf,
            width: drawingWidth(),
            height: drawingHeight()
          });
          $$renderer2.push("<!--]-->");
        } else {
          $$renderer2.push("<!--[!-->");
          $$renderer2.push("<!--]-->");
        }
      } else {
        $$renderer2.push(`<!--[-1--><div data-chart-placeholder="" aria-hidden="true" class="w-full"${$.attr_style("", {
          height: height === void 0 ? `calc(var(--reddb-spatial-control-height-md) * ${ROWS})` : `${height}px`
        })}>`);
        $.push_element($$renderer2, "div", 107, 4);
        Skeleton($$renderer2, { shape: "heatmap", class: "h-full max-w-none" });
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></figure>`);
      $.pop_element();
    },
    Heatmap
  );
}
Heatmap.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Heatmap_default = Heatmap;
export {
  Heatmap_default as default
};
