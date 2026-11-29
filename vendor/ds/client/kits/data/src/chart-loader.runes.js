import * as $ from "svelte/internal/client";
function chartEngine(importer) {
  let current = $.state(null);
  let pending;
  return {
    get current() {
      return $.get(current);
    },
    load() {
      pending ??= importer().then((module) => {
        $.set(current, module.default);
      });
      return pending;
    }
  };
}
import { CHART_LOAD_MARGIN, whenNear } from "./chart-loading.js";
import { whenNear as whenNear2 } from "./chart-loading.js";
function lazyChart(engine, figure, loading) {
  let wanted = $.state(false);
  $.user_effect(() => {
    const element = figure();
    if (!element || $.get(wanted)) return;
    const start = () => {
      $.set(wanted, true);
      void engine.load();
    };
    if (loading() === "eager") {
      start();
      return;
    }
    return whenNear2(element, start);
  });
  return {
    /** The engine to render, once wanted and loaded; `null` renders the placeholder. */
    get Engine() {
      return $.get(wanted) ? engine.current : null;
    }
  };
}
export {
  CHART_LOAD_MARGIN,
  chartEngine,
  lazyChart,
  whenNear
};
