import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Calendar, ChartCore as Chart, Rect, Svg } from "layerchart/svg";
import { HEATMAP_FILLS } from "../chart.js";
function HeatmapChart($$anchor, $$props) {
  $.push($$props, true);
  Chart($$anchor, {
    ssr: true,
    get width() {
      return $$props.width;
    },
    get height() {
      return $$props.height;
    },
    axis: false,
    grid: false,
    rule: false,
    highlight: false,
    tooltipContext: false,
    padding: 2,
    children: ($$anchor2, $$slotProps) => {
      Svg($$anchor2, {
        children: ($$anchor3, $$slotProps2) => {
          {
            const children = ($$anchor4, $$arg0) => {
              let cells = () => ($$arg0?.()).cells;
              let cellSize = () => ($$arg0?.()).cellSize;
              var fragment_3 = $.comment();
              var node = $.first_child(fragment_3);
              $.each(node, 17, cells, (cell) => cell.data.date.valueOf(), ($$anchor5, cell) => {
                const step = $.derived(() => $$props.stepOf($.get(cell).data.date));
                Rect($$anchor5, {
                  get x() {
                    return $.get(cell).x;
                  },
                  get y() {
                    return $.get(cell).y;
                  },
                  get width() {
                    return cellSize()[0];
                  },
                  get height() {
                    return cellSize()[1];
                  },
                  get fill() {
                    return HEATMAP_FILLS[$.get(step)];
                  },
                  strokeWidth: 1,
                  class: "lc-calendar-cell",
                  get "data-heatmap-step"() {
                    return $.get(step);
                  }
                });
              });
              $.append($$anchor4, fragment_3);
            };
            Calendar($$anchor3, {
              get start() {
                return $$props.start;
              },
              get end() {
                return $$props.end;
              },
              monthLabel: false,
              monthPath: false,
              children,
              $$slots: { default: true }
            });
          }
        },
        $$slots: { default: true }
      });
    },
    $$slots: { default: true }
  });
  $.pop();
}
export {
  HeatmapChart as default
};
