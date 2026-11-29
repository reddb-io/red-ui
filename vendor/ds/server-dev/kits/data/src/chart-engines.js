import { chartEngine } from "./chart-loader.runes.js";
const compositeChartEngine = chartEngine(() => import("./internal/CompositeChartPlot.svelte-component.js"));
const timeSeriesEngine = chartEngine(() => import("./internal/TimeSeriesChart.svelte-component.js"));
const histogramEngine = chartEngine(() => import("./internal/HistogramChart.svelte-component.js"));
const heatmapEngine = chartEngine(() => import("./internal/HeatmapChart.svelte-component.js"));
const sparklineEngine = chartEngine(() => import("./internal/SparklineChart.svelte-component.js"));
function preloadChartEngines() {
  return Promise.all(
    [timeSeriesEngine, histogramEngine, heatmapEngine, sparklineEngine, compositeChartEngine].map((engine) => engine.load())
  ).then(() => void 0);
}
export {
  compositeChartEngine,
  heatmapEngine,
  histogramEngine,
  preloadChartEngines,
  sparklineEngine,
  timeSeriesEngine
};
