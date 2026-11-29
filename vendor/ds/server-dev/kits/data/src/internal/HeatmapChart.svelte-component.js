HeatmapChart[$.FILENAME] = "kits/data/src/internal/HeatmapChart.svelte";
import * as $ from "svelte/internal/server";
import { Calendar, ChartCore as Chart, Rect, Svg } from "layerchart/svg";
import { HEATMAP_FILLS } from "../chart.js";
function HeatmapChart($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const { start, end, stepOf, width, height } = $$props;
      Chart($$renderer2, {
        ssr: true,
        width,
        height,
        axis: false,
        grid: false,
        rule: false,
        highlight: false,
        tooltipContext: false,
        padding: 2,
        children: $.prevent_snippet_stringification(($$renderer3) => {
          Svg($$renderer3, {
            children: $.prevent_snippet_stringification(($$renderer4) => {
              {
                let children = function($$renderer5, { cells, cellSize }) {
                  $.validate_snippet_args($$renderer5);
                  $$renderer5.push(`<!--[-->`);
                  const each_array = $.ensure_array_like(cells);
                  for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
                    let cell = each_array[$$index];
                    const step = stepOf(cell.data.date);
                    Rect($$renderer5, {
                      x: cell.x,
                      y: cell.y,
                      width: cellSize[0],
                      height: cellSize[1],
                      fill: HEATMAP_FILLS[step],
                      strokeWidth: 1,
                      class: "lc-calendar-cell",
                      "data-heatmap-step": step
                    });
                  }
                  $$renderer5.push(`<!--]-->`);
                };
                $.prevent_snippet_stringification(children);
                Calendar($$renderer4, {
                  start,
                  end,
                  monthLabel: false,
                  monthPath: false,
                  children,
                  $$slots: { default: true }
                });
              }
            }),
            $$slots: { default: true }
          });
        }),
        $$slots: { default: true }
      });
    },
    HeatmapChart
  );
}
HeatmapChart.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var HeatmapChart_default = HeatmapChart;
export {
  HeatmapChart_default as default
};
