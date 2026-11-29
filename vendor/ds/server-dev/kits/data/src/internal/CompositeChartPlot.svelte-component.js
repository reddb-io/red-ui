CompositeChartPlot[$.FILENAME] = "kits/data/src/internal/CompositeChartPlot.svelte";
import * as $ from "svelte/internal/server";
import { formatChartNumber } from "../chart.js";
import { ChartCore as Chart, Svg } from "layerchart/svg";
import { compositeGeometry, compositeColumnLabel } from "../core/composite-geometry.js";
function CompositeChartPlot($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const uid = $.props_id($$renderer2);
      const { model, layout, hiddenSeries, cursor, presentation } = $$props;
      const geometry = $.derived(() => compositeGeometry(model, layout, hiddenSeries));
      const clipId = `${uid}-plot`;
      Chart($$renderer2, {
        ssr: true,
        width: layout.width,
        height: layout.height,
        padding: layout.padding,
        xDomain: layout.horizontal ? model.primaryDomain : model.sampleDomain,
        yDomain: layout.horizontal ? model.sampleDomain : model.primaryDomain,
        xNice: false,
        yNice: false,
        tooltipContext: false,
        children: $.prevent_snippet_stringification(($$renderer3) => {
          Svg($$renderer3, {
            "aria-hidden": "true",
            children: $.prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<defs>`);
              $.push_element($$renderer4, "defs", 24, 4);
              $$renderer4.push(`<clipPath${$.attr("id", clipId)}>`);
              $.push_element($$renderer4, "clipPath", 24, 10);
              $$renderer4.push(`<rect${$.attr("width", layout.plotWidth)}${$.attr("height", layout.plotHeight)}>`);
              $.push_element($$renderer4, "rect", 24, 32);
              $$renderer4.push(`</rect>`);
              $.pop_element();
              $$renderer4.push(`</clipPath>`);
              $.pop_element();
              $$renderer4.push(`<!--[-->`);
              const each_array = $.ensure_array_like(geometry().layers);
              for (let index = 0, $$length = each_array.length; index < $$length; index++) {
                let layer = each_array[index];
                if (layer.gradient) {
                  $$renderer4.push(`<!--[0--><linearGradient${$.attr("id", `${uid}-area-${index}`)} x1="0" y1="0" x2="0" y2="1">`);
                  $.push_element($$renderer4, "linearGradient", 25, 76);
                  $$renderer4.push(`<stop offset="0%"${$.attr("stop-color", layer.paint)} stop-opacity="0.24">`);
                  $.push_element($$renderer4, "stop", 25, 148);
                  $$renderer4.push(`</stop>`);
                  $.pop_element();
                  $$renderer4.push(`<stop offset="100%"${$.attr("stop-color", layer.paint)} stop-opacity="0">`);
                  $.push_element($$renderer4, "stop", 25, 213);
                  $$renderer4.push(`</stop>`);
                  $.pop_element();
                  $$renderer4.push(`</linearGradient>`);
                  $.pop_element();
                } else {
                  $$renderer4.push("<!--[-1-->");
                }
                $$renderer4.push(`<!--]-->`);
              }
              $$renderer4.push(`<!--]--></defs>`);
              $.pop_element();
              if (presentation === "full") {
                $$renderer4.push(`<!--[0--><g data-chart-grid="" stroke="var(--reddb-color-muted)">`);
                $.push_element($$renderer4, "g", 28, 6);
                $$renderer4.push(`<!--[-->`);
                const each_array_1 = $.ensure_array_like(layout.primaryTicks);
                for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
                  let tick = each_array_1[$$index_1];
                  $$renderer4.push(`<line${$.attr("x1", layout.horizontal ? tick.position : 0)}${$.attr("x2", layout.horizontal ? tick.position : layout.plotWidth)}${$.attr("y1", layout.horizontal ? 0 : tick.position)}${$.attr("y2", layout.horizontal ? layout.plotHeight : tick.position)}>`);
                  $.push_element($$renderer4, "line", 30, 10);
                  $$renderer4.push(`</line>`);
                  $.pop_element();
                }
                $$renderer4.push(`<!--]--></g>`);
                $.pop_element();
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]--><g${$.attr("clip-path", `url(#${clipId})`)}>`);
              $.push_element($$renderer4, "g", 35, 4);
              $$renderer4.push(`<!--[-->`);
              const each_array_2 = $.ensure_array_like(geometry().layers);
              for (let index = 0, $$length = each_array_2.length; index < $$length; index++) {
                let layer = each_array_2[index];
                $$renderer4.push(`<g${$.attr("data-composite-layer", layer.id)}${$.attr("data-composite-kind", layer.kind)}${$.attr("data-composite-axis", layer.axis)}>`);
                $.push_element($$renderer4, "g", 37, 8);
                if (layer.fill) {
                  $$renderer4.push(`<!--[0--><path${$.attr("d", layer.fill)}${$.attr("fill", layer.gradient ? `url(#${uid}-area-${index})` : layer.paint)}${$.attr("fill-opacity", layer.gradient ? 1 : 0.2)}>`);
                  $.push_element($$renderer4, "path", 38, 26);
                  $$renderer4.push(`</path>`);
                  $.pop_element();
                } else {
                  $$renderer4.push("<!--[-1-->");
                }
                $$renderer4.push(`<!--]--><!--[-->`);
                const each_array_3 = $.ensure_array_like(layer.rects);
                for (let $$index_2 = 0, $$length2 = each_array_3.length; $$index_2 < $$length2; $$index_2++) {
                  let rect = each_array_3[$$index_2];
                  $$renderer4.push(`<rect${$.attributes(
                    {
                      ...rect,
                      fill: rect.paint ?? layer.paint,
                      "data-composite-column": true
                    },
                    void 0,
                    void 0,
                    void 0,
                    3
                  )}>`);
                  $.push_element($$renderer4, "rect", 39, 37);
                  $$renderer4.push(`</rect>`);
                  $.pop_element();
                }
                $$renderer4.push(`<!--]-->`);
                if (model.options?.dataLabels === "value") {
                  $$renderer4.push(`<!--[0--><!--[-->`);
                  const each_array_4 = $.ensure_array_like(layer.rects);
                  for (let $$index_3 = 0, $$length2 = each_array_4.length; $$index_3 < $$length2; $$index_3++) {
                    let rect = each_array_4[$$index_3];
                    const reading = compositeColumnLabel(rect, layout, model.options.columnMode === "stacked", layer.format ?? formatChartNumber);
                    if (reading.visible) {
                      $$renderer4.push(`<!--[0--><text data-column-label=""${$.attr("x", reading.x)}${$.attr("y", reading.y)} text-anchor="middle" dominant-baseline="middle" fill="var(--reddb-color-foreground)" stroke="var(--reddb-color-background)" stroke-width="3" paint-order="stroke" class="text-xs">`);
                      $.push_element($$renderer4, "text", 43, 35);
                      $$renderer4.push(`${$.escape(reading.text)}</text>`);
                      $.pop_element();
                    } else {
                      $$renderer4.push("<!--[-1-->");
                    }
                    $$renderer4.push(`<!--]-->`);
                  }
                  $$renderer4.push(`<!--]-->`);
                } else {
                  $$renderer4.push("<!--[-1-->");
                }
                $$renderer4.push(`<!--]--><!--[-->`);
                const each_array_5 = $.ensure_array_like(layer.candles);
                for (let $$index_4 = 0, $$length2 = each_array_5.length; $$index_4 < $$length2; $$index_4++) {
                  let candle = each_array_5[$$index_4];
                  $$renderer4.push(`<g${$.attr("data-candle", candle.direction)}${$.attr("stroke-width", model.options?.strokeWidth ?? 1)}>`);
                  $.push_element($$renderer4, "g", 47, 12);
                  $$renderer4.push(`<line${$.attr("x1", candle.center)}${$.attr("x2", candle.center)}${$.attr("y1", candle.high)}${$.attr("y2", candle.low)}${$.attr("stroke", layer.paint)}>`);
                  $.push_element($$renderer4, "line", 48, 14);
                  $$renderer4.push(`</line>`);
                  $.pop_element();
                  if (candle.direction === "flat") {
                    $$renderer4.push(`<!--[0--><line${$.attr("x1", candle.x)}${$.attr("x2", candle.x + candle.width)}${$.attr("y1", candle.y)}${$.attr("y2", candle.y)}${$.attr("stroke", layer.paint)}>`);
                    $.push_element($$renderer4, "line", 50, 16);
                    $$renderer4.push(`</line>`);
                    $.pop_element();
                  } else {
                    $$renderer4.push(`<!--[-1--><rect${$.attr("x", candle.x)}${$.attr("y", candle.y)}${$.attr("width", candle.width)}${$.attr("height", candle.height)}${$.attr("stroke", layer.paint)}${$.attr("fill", candle.direction === "up" ? "var(--reddb-color-background)" : layer.paint)}>`);
                    $.push_element($$renderer4, "rect", 52, 16);
                    $$renderer4.push(`</rect>`);
                    $.pop_element();
                  }
                  $$renderer4.push(`<!--]--></g>`);
                  $.pop_element();
                }
                $$renderer4.push(`<!--]-->`);
                if (layer.path) {
                  $$renderer4.push(`<!--[0--><path${$.attr("d", layer.path)} fill="none"${$.attr("stroke", layer.paint)}${$.attr("stroke-width", model.options?.strokeWidth ?? 1.5)}${$.attr("stroke-dasharray", layer.dash)}>`);
                  $.push_element($$renderer4, "path", 57, 26);
                  $$renderer4.push(`</path>`);
                  $.pop_element();
                } else {
                  $$renderer4.push("<!--[-1-->");
                }
                $$renderer4.push(`<!--]--></g>`);
                $.pop_element();
              }
              $$renderer4.push(`<!--]--><!--[-->`);
              const each_array_6 = $.ensure_array_like(geometry().references);
              for (let $$index_6 = 0, $$length = each_array_6.length; $$index_6 < $$length; $$index_6++) {
                let reference = each_array_6[$$index_6];
                $$renderer4.push(`<line${$.attr("data-composite-reference", reference.id)}${$.attr("x1", reference.x1)}${$.attr("x2", reference.x2)}${$.attr("y1", reference.y1)}${$.attr("y2", reference.y2)}${$.attr("stroke", reference.paint)} stroke-dasharray="4 3">`);
                $.push_element($$renderer4, "line", 61, 8);
                $$renderer4.push(`<title>`);
                $.push_element($$renderer4, "title", 62, 58);
                $$renderer4.push(`${$.escape(reference.label)}</title>`);
                $.pop_element();
                $$renderer4.push(`</line>`);
                $.pop_element();
                if (reference.showLabel && reference.kind === "sample" && !layout.horizontal) {
                  $$renderer4.push(`<!--[0--><text${$.attr("data-reference-label", reference.id)}${$.attr("x", reference.x1)}${$.attr("y", 12)}${$.attr("text-anchor", reference.x1 > layout.plotWidth / 2 ? "end" : "start")} fill="var(--reddb-color-ink-muted)" class="text-xs">`);
                  $.push_element($$renderer4, "text", 64, 10);
                  $$renderer4.push(`${$.escape(reference.label)}</text>`);
                  $.pop_element();
                } else {
                  $$renderer4.push("<!--[-1-->");
                }
                $$renderer4.push(`<!--]-->`);
              }
              $$renderer4.push(`<!--]-->`);
              if (cursor !== void 0) {
                $$renderer4.push("<!--[0-->");
                const position = geometry().cursor(cursor);
                $$renderer4.push(`<line data-chart-cursor=""${$.attr("x1", layout.horizontal ? 0 : position)}${$.attr("x2", layout.horizontal ? layout.plotWidth : position)}${$.attr("y1", layout.horizontal ? position : 0)}${$.attr("y2", layout.horizontal ? position : layout.plotHeight)} stroke="var(--reddb-color-ink-muted)" stroke-dasharray="3 3">`);
                $.push_element($$renderer4, "line", 69, 8);
                $$renderer4.push(`</line>`);
                $.pop_element();
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]--></g>`);
              $.pop_element();
              if (model.options?.showTotals) {
                $$renderer4.push(`<!--[0--><!--[-->`);
                const each_array_7 = $.ensure_array_like(geometry().totals.filter((total) => layout.horizontal || layout.plotWidth * model.interval / (model.sampleDomain[1] - model.sampleDomain[0]) > (total.format ?? formatChartNumber)(total.value).length * 7 + 4));
                for (let $$index_7 = 0, $$length = each_array_7.length; $$index_7 < $$length; $$index_7++) {
                  let total = each_array_7[$$index_7];
                  $$renderer4.push(`<text data-stack-total="" stroke="var(--reddb-color-background)" stroke-width="3" paint-order="stroke"${$.attr("x", total.x)}${$.attr("y", Math.min(layout.plotHeight - 8, Math.max(-14, total.y + (total.value >= 0 ? -6 : 14))))} text-anchor="middle" fill="var(--reddb-color-foreground)" class="text-xs">`);
                  $.push_element($$renderer4, "text", 74, 255);
                  $$renderer4.push(`${$.escape((total.format ?? formatChartNumber)(total.value))}</text>`);
                  $.pop_element();
                }
                $$renderer4.push(`<!--]-->`);
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]-->`);
              if (presentation === "full") {
                $$renderer4.push(`<!--[0--><g data-composite-axis="sample" fill="var(--reddb-color-ink-muted)" class="text-xs font-regular">`);
                $.push_element($$renderer4, "g", 76, 6);
                $$renderer4.push(`<!--[-->`);
                const each_array_8 = $.ensure_array_like(layout.sampleTicks);
                for (let $$index_8 = 0, $$length = each_array_8.length; $$index_8 < $$length; $$index_8++) {
                  let tick = each_array_8[$$index_8];
                  $$renderer4.push(`<text${$.attr("x", layout.horizontal ? -6 : tick.position)}${$.attr("y", layout.horizontal ? tick.position : layout.plotHeight + 17)}${$.attr("transform", !layout.horizontal && model.options?.categoryLabelAngle ? `rotate(${model.options.categoryLabelAngle},${tick.position},${layout.plotHeight + 17})` : void 0)}${$.attr("text-anchor", layout.horizontal || model.options?.categoryLabelAngle ? "end" : "middle")}${$.attr("dominant-baseline", layout.horizontal ? "middle" : "auto")}>`);
                  $.push_element($$renderer4, "text", 78, 10);
                  $$renderer4.push(`${$.escape(tick.label)}</text>`);
                  $.pop_element();
                }
                $$renderer4.push(`<!--]--></g>`);
                $.pop_element();
                $$renderer4.push(`<g data-composite-axis="primary" fill="var(--reddb-color-ink-muted)" class="text-xs font-regular">`);
                $.push_element($$renderer4, "g", 82, 6);
                $$renderer4.push(`<!--[-->`);
                const each_array_9 = $.ensure_array_like(layout.primaryTicks);
                for (let $$index_9 = 0, $$length = each_array_9.length; $$index_9 < $$length; $$index_9++) {
                  let tick = each_array_9[$$index_9];
                  $$renderer4.push(`<text${$.attr("x", layout.horizontal ? tick.position : -6)}${$.attr("y", layout.horizontal ? layout.plotHeight + 17 : tick.position)}${$.attr("text-anchor", layout.horizontal ? "middle" : "end")}${$.attr("dominant-baseline", layout.horizontal ? "auto" : "middle")}>`);
                  $.push_element($$renderer4, "text", 84, 10);
                  $$renderer4.push(`${$.escape(tick.label)}</text>`);
                  $.pop_element();
                }
                $$renderer4.push(`<!--]--></g>`);
                $.pop_element();
                $$renderer4.push(`<g data-composite-axis="secondary" fill="var(--reddb-color-ink-muted)" class="text-xs font-regular">`);
                $.push_element($$renderer4, "g", 88, 6);
                $$renderer4.push(`<!--[-->`);
                const each_array_10 = $.ensure_array_like(layout.secondaryTicks);
                for (let $$index_10 = 0, $$length = each_array_10.length; $$index_10 < $$length; $$index_10++) {
                  let tick = each_array_10[$$index_10];
                  $$renderer4.push(`<text${$.attr("x", layout.horizontal ? tick.position : layout.plotWidth + 6)}${$.attr("y", layout.horizontal ? -8 : tick.position)}${$.attr("text-anchor", layout.horizontal ? "middle" : "start")}${$.attr("dominant-baseline", layout.horizontal ? "auto" : "middle")}>`);
                  $.push_element($$renderer4, "text", 90, 10);
                  $$renderer4.push(`${$.escape(tick.label)}</text>`);
                  $.pop_element();
                }
                $$renderer4.push(`<!--]--></g>`);
                $.pop_element();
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
    CompositeChartPlot
  );
}
CompositeChartPlot.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var CompositeChartPlot_default = CompositeChartPlot;
export {
  CompositeChartPlot_default as default
};
