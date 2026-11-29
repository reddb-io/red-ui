import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Skeleton } from "@reddb-io/design-system/base";
import { tokenColor } from "@reddb-io/design-system/base/recipes";
import { onMount } from "svelte";
import { COMFORTABLE_CHART_RHYTHM, heatmapStep, observeChartRhythm } from "./chart.js";
import { chartFigure } from "./chart.variants.js";
import { heatmapEngine } from "./chart-engines.js";
import { lazyChart } from "./chart-loader.runes.js";
export * from "./core/heatmap.js";
var root = $.from_html(`<div data-chart-placeholder="" aria-hidden="true" class="w-full"><!></div>`);
var root_1 = $.from_html(`<figure data-ds-chart="" data-chart-kind="heatmap" role="img"><span data-chart-rhythm-probe="" aria-hidden="true" class="pointer-events-none invisible absolute start-0 top-0 h-[var(--reddb-spatial-control-height-md)] w-[var(--reddb-spatial-inset-sm)]"></span> <!></figure>`);
function Heatmap($$anchor, $$props) {
  $.push($$props, true);
  let label = $.prop($$props, "label", 3, "Heatmap"), series = $.prop($$props, "series", 3, 1), loading = $.prop($$props, "loading", 3, "lazy"), className = $.prop($$props, "class", 3, "");
  const FALLBACK_WIDTH = 640;
  const ROWS = 5;
  let box = $.state(void 0);
  let rhythm = $.state($.proxy(COMFORTABLE_CHART_RHYTHM));
  let probe;
  let figure = $.state(void 0);
  const chart = lazyChart(heatmapEngine, () => $.get(figure), () => loading());
  onMount(() => observeChartRhythm(probe, (next) => $.set(rhythm, next, true)));
  const drawingWidth = $.derived(() => $$props.width ?? ($.get(box) && $.get(box).width > 0 ? Math.floor($.get(box).width) : FALLBACK_WIDTH));
  const drawingHeight = $.derived(() => $$props.height ?? Math.round($.get(rhythm).row * ROWS));
  const dayOf = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).valueOf();
  const valueByDay = $.derived(() => {
    const totals = /* @__PURE__ */ new Map();
    for (const point of $$props.data) {
      if (!Number.isFinite(point.value) || Number.isNaN(point.date.valueOf())) continue;
      const day = dayOf(point.date);
      totals.set(day, (totals.get(day) ?? 0) + point.value);
    }
    return totals;
  });
  const maximum = $.derived(() => {
    const [first, last] = [dayOf($$props.start), $$props.end.valueOf()];
    let largest = 0;
    for (const [day, value] of $.get(valueByDay)) {
      if (day >= first && day < last) largest = Math.max(largest, value);
    }
    return largest;
  });
  const stepOf = (date) => heatmapStep($.get(valueByDay).get(dayOf(date)), $.get(maximum));
  var figure_1 = root_1();
  let styles;
  var span = $.child(figure_1);
  $.bind_this(span, ($$value) => probe = $$value, () => probe);
  var node = $.sibling(span, 2);
  {
    var consequent = ($$anchor2) => {
      const Engine = $.derived(() => chart.Engine);
      var fragment = $.comment();
      var node_1 = $.first_child(fragment);
      $.component(node_1, () => $.get(Engine), ($$anchor3, Engine_1) => {
        Engine_1($$anchor3, {
          get start() {
            return $$props.start;
          },
          get end() {
            return $$props.end;
          },
          stepOf,
          get width() {
            return $.get(drawingWidth);
          },
          get height() {
            return $.get(drawingHeight);
          }
        });
      });
      $.append($$anchor2, fragment);
    };
    var alternate = ($$anchor2) => {
      var div = root();
      let styles_1;
      var node_2 = $.child(div);
      Skeleton(node_2, { shape: "heatmap", class: "h-full max-w-none" });
      $.reset(div);
      $.template_effect(() => styles_1 = $.set_style(div, "", styles_1, {
        height: $$props.height === void 0 ? `calc(var(--reddb-spatial-control-height-md) * ${ROWS})` : `${$$props.height}px`
      }));
      $.append($$anchor2, div);
    };
    $.if(node, ($$render) => {
      if (chart.Engine) $$render(consequent);
      else $$render(alternate, -1);
    });
  }
  $.reset(figure_1);
  $.bind_this(figure_1, ($$value) => $.set(figure, $$value), () => $.get(figure));
  $.template_effect(
    ($0, $1) => {
      $.set_attribute(figure_1, "aria-busy", !chart.Engine || void 0);
      $.set_attribute(figure_1, "data-chart-loaded", chart.Engine ? "" : void 0);
      $.set_attribute(figure_1, "data-chart-series", series());
      $.set_attribute(figure_1, "data-chart-width", $$props.width === void 0 ? "fluid" : "fixed");
      $.set_attribute(figure_1, "aria-label", label());
      $.set_class(figure_1, 1, $0);
      styles = $.set_style(figure_1, "", styles, { "--color-primary": $1 });
    },
    [
      () => $.clsx(chartFigure({
        series: series(),
        fluid: $$props.width === void 0,
        class: `w-full overflow-hidden rounded-lg ${className()}`
      })),
      () => tokenColor($$props.color, `var(--reddb-color-series-${series()})`)
    ]
  );
  $.bind_resize_observer(figure_1, "contentRect", ($$value) => $.set(box, $$value));
  $.append($$anchor, figure_1);
  $.pop();
}
export {
  Heatmap as default
};
