import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Skeleton } from "@reddb-io/design-system/base";
import { tokenColor } from "@reddb-io/design-system/base/recipes";
import { histogramBins } from "./core/histogram.js";
import { onMount } from "svelte";
import {
  CATEGORY_AXIS_GUTTER_PX,
  CHART_ROWS,
  COMFORTABLE_CHART_RHYTHM,
  bandLabelCount,
  observeChartRhythm,
  valueAxisGutter
} from "./chart.js";
import { chartFigure } from "./chart.variants.js";
import { histogramEngine } from "./chart-engines.js";
import { lazyChart } from "./chart-loader.runes.js";
export * from "./core/histogram.js";
var root = $.from_html(`<div data-chart-placeholder="" aria-hidden="true" class="w-full"><!></div>`);
var root_1 = $.from_html(`<figure data-ds-chart="" data-chart-kind="histogram" role="img"><span data-chart-rhythm-probe="" aria-hidden="true" class="pointer-events-none invisible absolute start-0 top-0 h-[var(--reddb-spatial-control-height-md)] w-[var(--reddb-spatial-inset-sm)]"></span> <!></figure>`);
function Histogram($$anchor, $$props) {
  $.push($$props, true);
  let bins = $.prop($$props, "bins", 3, 10), label = $.prop($$props, "label", 3, "Histogram"), series = $.prop($$props, "series", 3, 1), size = $.prop($$props, "size", 3, "lg"), loading = $.prop($$props, "loading", 3, "lazy"), className = $.prop($$props, "class", 3, "");
  const FALLBACK_WIDTH = 640;
  const ROWS = $.derived(() => CHART_ROWS[size()]);
  const BAND_PADDING = 0.08;
  const COUNT_TICK_SPACING = 50;
  let box = $.state(void 0);
  let rhythm = $.state($.proxy(COMFORTABLE_CHART_RHYTHM));
  let probe;
  let figure = $.state(void 0);
  const chart = lazyChart(histogramEngine, () => $.get(figure), () => loading());
  onMount(() => observeChartRhythm(probe, (next) => $.set(rhythm, next, true)));
  const data = $.derived(() => histogramBins($$props.values, bins(), $$props.format));
  const largestCount = $.derived(() => $.get(data).reduce((largest, bin) => Math.max(largest, bin.count), 0));
  const drawingWidth = $.derived(() => $$props.width ?? ($.get(box) && $.get(box).width > 0 ? Math.floor($.get(box).width) : FALLBACK_WIDTH));
  const drawingHeight = $.derived(() => $$props.height ?? Math.round($.get(rhythm).row * $.get(ROWS)));
  const padding = $.derived(() => ({
    top: $.get(rhythm).inset,
    right: $.get(rhythm).inset,
    bottom: CATEGORY_AXIS_GUTTER_PX,
    left: valueAxisGutter([String($.get(largestCount))])
  }));
  const countTickCount = $.derived(() => Math.max(2, Math.round(($.get(drawingHeight) - $.get(padding).top - $.get(padding).bottom) / COUNT_TICK_SPACING)));
  const countTicks = (scale) => (scale.ticks?.($.get(countTickCount)) ?? []).filter((tick) => typeof tick === "number" && Number.isInteger(tick));
  const binTicks = $.derived(() => bandLabelCount($.get(data).map((bin) => bin.label), $.get(drawingWidth) - $.get(padding).left - $.get(padding).right));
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
          get data() {
            return $.get(data);
          },
          get width() {
            return $.get(drawingWidth);
          },
          get height() {
            return $.get(drawingHeight);
          },
          get padding() {
            return $.get(padding);
          },
          bandPadding: BAND_PADDING,
          countTicks,
          get binTicks() {
            return $.get(binTicks);
          }
        });
      });
      $.append($$anchor2, fragment);
    };
    var alternate = ($$anchor2) => {
      var div = root();
      let styles_1;
      var node_2 = $.child(div);
      Skeleton(node_2, { shape: "column", class: "h-full max-w-none" });
      $.reset(div);
      $.template_effect(() => styles_1 = $.set_style(div, "", styles_1, {
        height: $$props.height === void 0 ? `calc(var(--reddb-spatial-control-height-md) * ${$.get(ROWS)})` : `${$$props.height}px`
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
  Histogram as default
};
