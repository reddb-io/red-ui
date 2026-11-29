import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Axis, Bars, ChartCore as Chart, Grid, Svg } from "layerchart/svg";
import { formatChartNumber } from "../chart.js";
var root = $.from_html(`<!> <!> <!> <!>`, 1);
function HistogramChart($$anchor, $$props) {
  $.push($$props, true);
  const labelByEdge = $.derived(() => new Map($$props.data.map((bin) => [bin.x0, bin.label])));
  const formatCount = (count) => formatChartNumber(count, 0);
  Chart($$anchor, {
    ssr: true,
    get data() {
      return $$props.data;
    },
    x: "x0",
    y: "count",
    valueAxis: "y",
    get bandPadding() {
      return $$props.bandPadding;
    },
    yBaseline: 0,
    yNice: true,
    get width() {
      return $$props.width;
    },
    get height() {
      return $$props.height;
    },
    tooltipContext: false,
    get padding() {
      return $$props.padding;
    },
    children: ($$anchor2, $$slotProps) => {
      Svg($$anchor2, {
        children: ($$anchor3, $$slotProps2) => {
          var fragment_2 = root();
          var node = $.first_child(fragment_2);
          Grid(node, {
            y: true,
            get yTicks() {
              return $$props.countTicks;
            }
          });
          var node_1 = $.sibling(node, 2);
          Bars(node_1, { fill: "var(--color-primary)" });
          var node_2 = $.sibling(node_1, 2);
          Axis(node_2, {
            placement: "left",
            get ticks() {
              return $$props.countTicks;
            },
            format: formatCount
          });
          var node_3 = $.sibling(node_2, 2);
          Axis(node_3, {
            placement: "bottom",
            get ticks() {
              return $$props.binTicks;
            },
            format: (edge) => $.get(labelByEdge).get(edge) ?? formatChartNumber(edge)
          });
          $.append($$anchor3, fragment_2);
        },
        $$slots: { default: true }
      });
    },
    $$slots: { default: true }
  });
  $.pop();
}
export {
  HistogramChart as default
};
