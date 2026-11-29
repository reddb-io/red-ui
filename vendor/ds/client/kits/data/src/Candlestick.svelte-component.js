import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import CompositeChart from "./CompositeChart.svelte-component.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "data",
  "label",
  "overlays",
  "candleLabel",
  "series",
  "hiddenSeries",
  "expanded",
  "activeX"
]);
function Candlestick($$anchor, $$props) {
  $.push($$props, true);
  let overlays = $.prop($$props, "overlays", 19, () => []), candleLabel = $.prop($$props, "candleLabel", 3, "OHLC"), series = $.prop($$props, "series", 3, 1), hiddenSeries = $.prop($$props, "hiddenSeries", 31, () => $.proxy([])), expanded = $.prop($$props, "expanded", 15, false), activeX = $.prop($$props, "activeX", 15, null), rest = $.rest_props($$props, rest_excludes);
  const layers = $.derived(() => [
    {
      id: "candles",
      label: candleLabel(),
      kind: "candlestick",
      data: $$props.data,
      series: series()
    },
    ...overlays()
  ]);
  CompositeChart($$anchor, $.spread_props(() => rest, {
    get label() {
      return $$props.label;
    },
    get data() {
      return $.get(layers);
    },
    get hiddenSeries() {
      return hiddenSeries();
    },
    set hiddenSeries($$value) {
      hiddenSeries($$value);
    },
    get expanded() {
      return expanded();
    },
    set expanded($$value) {
      expanded($$value);
    },
    get activeX() {
      return activeX();
    },
    set activeX($$value) {
      activeX($$value);
    }
  }));
  $.pop();
}
export {
  Candlestick as default
};
