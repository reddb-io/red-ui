HistogramChart[$.FILENAME] = "kits/data/src/internal/HistogramChart.svelte";
import * as $ from "svelte/internal/server";
import { Axis, Bars, ChartCore as Chart, Grid, Svg } from "layerchart/svg";
import { formatChartNumber } from "../chart.js";
function HistogramChart($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        data,
        width,
        height,
        padding,
        bandPadding,
        countTicks,
        binTicks
      } = $$props;
      const labelByEdge = $.derived(() => new Map(data.map((bin) => [bin.x0, bin.label])));
      const formatCount = (count) => formatChartNumber(count, 0);
      Chart($$renderer2, {
        ssr: true,
        data,
        x: "x0",
        y: "count",
        valueAxis: "y",
        bandPadding,
        yBaseline: 0,
        yNice: true,
        width,
        height,
        tooltipContext: false,
        padding,
        children: $.prevent_snippet_stringification(($$renderer3) => {
          Svg($$renderer3, {
            children: $.prevent_snippet_stringification(($$renderer4) => {
              Grid($$renderer4, { y: true, yTicks: countTicks });
              $$renderer4.push(`<!----> `);
              Bars($$renderer4, { fill: "var(--color-primary)" });
              $$renderer4.push(`<!----> `);
              Axis($$renderer4, { placement: "left", ticks: countTicks, format: formatCount });
              $$renderer4.push(`<!----> `);
              Axis($$renderer4, {
                placement: "bottom",
                ticks: binTicks,
                format: (edge) => labelByEdge().get(edge) ?? formatChartNumber(edge)
              });
              $$renderer4.push(`<!---->`);
            }),
            $$slots: { default: true }
          });
        }),
        $$slots: { default: true }
      });
    },
    HistogramChart
  );
}
HistogramChart.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var HistogramChart_default = HistogramChart;
export {
  HistogramChart_default as default
};
