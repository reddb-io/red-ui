function chartEngine(importer) {
  let current = null;
  let pending;
  return {
    get current() {
      return current;
    },
    load() {
      pending ??= importer().then((module) => {
        current = module.default;
      });
      return pending;
    }
  };
}
import { CHART_LOAD_MARGIN, whenNear } from "./chart-loading.js";
function lazyChart(engine, figure, loading) {
  let wanted = false;
  return {
    /** The engine to render, once wanted and loaded; `null` renders the placeholder. */
    get Engine() {
      return wanted ? engine.current : null;
    }
  };
}
export {
  CHART_LOAD_MARGIN,
  chartEngine,
  lazyChart,
  whenNear
};
