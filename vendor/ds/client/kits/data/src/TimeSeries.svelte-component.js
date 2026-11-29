import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Skeleton } from "@reddb-io/design-system/base";
import { tokenColor } from "@reddb-io/design-system/base/recipes";
import { onMount } from "svelte";
import { quietControl } from "@reddb-io/design-system/base";
import {
  timeSeriesPadding,
  formatTimeSample,
  nearestTimeIndex,
  timeSeriesBars,
  timeSeriesDatasets,
  timeSeriesDomain,
  timeSeriesSamples,
  timeSeriesValueDomain
} from "./time-series.js";
import {
  COMFORTABLE_CHART_RHYTHM,
  formatChartNumber,
  observeChartRhythm
} from "./chart.js";
import { chartTimeRange, chartTimeIndex, chartCursor } from "./core/chart-time.js";
import {
  chartSurface,
  chartReadout,
  chartRows,
  chartHeightStyle,
  chartAdaptiveHeight
} from "./chart-layout.variants.js";
import { chartFigure } from "./chart.variants.js";
import { timeSeriesEngine } from "./chart-engines.js";
import { lazyChart } from "./chart-loader.runes.js";
var root = $.from_html(`<div data-chart-placeholder="" aria-hidden="true" class="h-full w-full"><!></div>`);
var root_1 = $.from_html(`<button type="button"><span aria-hidden="true"></span> <span class="text-caption"> </span></button>`);
var root_2 = $.from_html(`<span> <strong class="font-medium text-foreground"> </strong></span>`);
var root_3 = $.from_html(`<span>All series hidden. Use the legend to restore them.</span>`);
var root_4 = $.from_html(`<div data-chart-legend="" class="flex flex-wrap gap-[var(--reddb-spatial-gap-sm)]"></div> <div data-chart-tooltip=""><span data-chart-sample=""> </span> <!> <!></div>`, 1);
var root_5 = $.from_html(`<figure data-ds-chart="" data-chart-kind="time-series"><span data-chart-rhythm-probe="" aria-hidden="true" class="pointer-events-none invisible absolute start-0 top-0 h-[var(--reddb-spatial-control-height-md)] w-[var(--reddb-spatial-inset-sm)]"></span>  <div data-chart-explorer=""><!></div> <!></figure>`);
function TimeSeries($$anchor, $$props) {
  $.push($$props, true);
  let activeX = $.prop($$props, "activeX", 15, null), label = $.prop($$props, "label", 3, "Time series"), variant = $.prop($$props, "variant", 3, "line"), curve = $.prop($$props, "curve", 3, "smooth"), presentation = $.prop($$props, "presentation", 3, "full"), layout = $.prop($$props, "layout", 3, "roomy"), readout = $.prop($$props, "readout", 3, "auto"), hiddenSeries = $.prop($$props, "hiddenSeries", 31, () => $.proxy([])), format = $.prop($$props, "format", 3, (value) => formatChartNumber(value)), strokeWidth = $.prop($$props, "strokeWidth", 3, 2), series = $.prop($$props, "series", 3, 1), loading = $.prop($$props, "loading", 3, "lazy"), className = $.prop($$props, "class", 3, "");
  const FALLBACK_WIDTH = 640;
  let box = $.state(void 0);
  let plotBox = $.state(void 0);
  let rhythm = $.state($.proxy(COMFORTABLE_CHART_RHYTHM));
  let probe;
  let figure = $.state(void 0);
  const chart = lazyChart(timeSeriesEngine, () => $.get(figure), () => loading());
  onMount(() => observeChartRhythm(probe, (next) => $.set(rhythm, next, true)));
  const datasets = $.derived(() => timeSeriesDatasets($$props.data, label(), series(), $$props.palette));
  const explores = $.derived(() => $$props.interactive ?? ($$props.data.length > 0 && "data" in $$props.data[0]));
  const legacyRows = $.derived(() => $.get(explores) ? 6 : 10);
  const ROWS = $.derived(() => chartRows(layout(), $.get(legacyRows), $$props.size));
  let keyboard = $.state(false);
  const visible = $.derived(() => $.get(datasets).filter((dataset) => !hiddenSeries().includes(dataset.id)));
  const points = $.derived(() => $.get(datasets).flatMap((dataset) => dataset.data));
  const viewport = $.derived(() => chartTimeRange($$props.timeRange));
  const allSamples = $.derived(() => timeSeriesSamples($.get(datasets)));
  const samples = $.derived(() => $.get(viewport) ? $.get(allSamples).filter((sample2) => +sample2 >= $.get(viewport)[0] && +sample2 <= $.get(viewport)[1]) : $.get(allSamples));
  const bars = $.derived(() => timeSeriesBars($.get(datasets)));
  const domain = $.derived(() => {
    if ($.get(viewport)) return $.get(viewport);
    const domain2 = timeSeriesDomain($.get(allSamples));
    if (variant() !== "bar") return domain2;
    let low = Infinity, high = -Infinity;
    for (const series2 of $.get(bars)) for (const bar of series2.data) {
      low = Math.min(low, bar.x);
      high = Math.max(high, bar.x1);
    }
    return Number.isFinite(low) ? [low, high] : domain2;
  });
  const fixedValues = $.derived(() => timeSeriesValueDomain($$props.valueDomain, variant() !== "line"));
  const barDomain = $.derived(() => {
    let low = 0, high = 0;
    for (const series2 of $.get(bars)) for (const bar of series2.data) {
      low = Math.min(low, bar.y, bar.y1);
      high = Math.max(high, bar.y, bar.y1);
    }
    return [low, high === low ? low + 1 : high];
  });
  const index = $.derived(() => chartTimeIndex($.get(samples), activeX(), (sample2) => +sample2));
  const sample = $.derived(() => $.get(samples)[$.get(index)]);
  const sampleLabel = $.derived(() => $.get(sample) === void 0 ? "No samples" : ($$props.formatX ?? formatTimeSample)($.get(sample)));
  const readings = $.derived(() => $.get(visible).map((dataset) => ({
    ...dataset,
    value: dataset.samples.get(+($.get(sample) ?? NaN))
  })));
  const announcement = $.derived(() => `${$.get(sampleLabel)}. ${$.get(readings).map((reading) => `${reading.label}: ${reading.value === void 0 ? "No sample" : format()(reading.value)}`).join(", ")}`);
  function inspect(value) {
    activeX(value);
    $$props.onactivexchange?.(value);
  }
  function toggle(id) {
    hiddenSeries(hiddenSeries().includes(id) ? hiddenSeries().filter((value) => value !== id) : [...hiddenSeries(), id]);
    $$props.onhiddenserieschange?.(hiddenSeries());
  }
  function explorePointer(event, commit = false) {
    if (!$.get(explores) || $.get(samples).length === 0) return;
    $.set(keyboard, false);
    const box2 = event.currentTarget.getBoundingClientRect();
    const fraction = Math.max(0, Math.min(1, (event.clientX - box2.left - $.get(padding).left) / Math.max(1, $.get(drawingWidth) - $.get(padding).left - $.get(padding).right)));
    const value = +$.get(samples)[nearestTimeIndex($.get(samples), $.get(domain)[0] + fraction * ($.get(domain)[1] - $.get(domain)[0]))];
    inspect(value);
    if (commit) $$props.onselect?.(value);
  }
  function exploreKey(event) {
    if (!$.get(explores) || $.get(samples).length === 0) return;
    if (event.key === "Escape") {
      inspect(null);
      return;
    }
    if ($$props.onselect && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      $$props.onselect(+$.get(samples)[$.get(index)]);
      return;
    }
    const next = event.key === "Home" ? 0 : event.key === "End" ? $.get(samples).length - 1 : ["ArrowRight", "ArrowUp"].includes(event.key) ? $.get(index) + 1 : ["ArrowLeft", "ArrowDown"].includes(event.key) ? $.get(index) - 1 : void 0;
    if (next === void 0) return;
    event.preventDefault();
    $.set(keyboard, true);
    inspect(+$.get(samples)[Math.max(0, Math.min($.get(samples).length - 1, next))]);
  }
  const drawingWidth = $.derived(() => $$props.width ?? ($.get(box) && $.get(box).width > 0 ? Math.floor($.get(box).width) : FALLBACK_WIDTH));
  const drawingHeight = $.derived(() => Math.max(1, $.get(plotBox)?.height ? Math.floor($.get(plotBox).height) : typeof $$props.height === "number" ? $$props.height : Math.round($.get(rhythm).row * $.get(ROWS))));
  const baseline = $.derived(() => variant() !== "line" ? 0 : void 0);
  const extremes = $.derived(() => {
    let low = $.get(baseline) ?? Infinity;
    let high = $.get(baseline) ?? -Infinity;
    for (const point of $.get(points)) {
      if (!Number.isFinite(point.y)) continue;
      low = Math.min(low, point.y);
      high = Math.max(high, point.y);
    }
    return Number.isFinite(low) ? [low, high] : [];
  });
  const padding = $.derived(() => timeSeriesPadding($.get(samples), $.get(domain), ($.get(fixedValues) ?? (variant() === "bar" || variant() === "stacked-area" ? $.get(barDomain) : $.get(extremes))).map((value) => format()(value)), $$props.formatX, $.get(rhythm).inset, presentation() === "minimal"));
  var figure_1 = root_5();
  let styles;
  var span = $.child(figure_1);
  $.bind_this(span, ($$value) => probe = $$value, () => probe);
  var div = $.sibling(span, 2);
  let styles_1;
  var node = $.child(div);
  {
    var consequent = ($$anchor2) => {
      const Engine = $.derived(() => chart.Engine);
      var fragment = $.comment();
      var node_1 = $.first_child(fragment);
      {
        let $0 = $.derived(() => $.get(explores) ? chartCursor(activeX(), $.get(domain)) : void 0);
        $.component(node_1, () => $.get(Engine), ($$anchor3, Engine_1) => {
          Engine_1($$anchor3, {
            get strokeWidth() {
              return strokeWidth();
            },
            get data() {
              return $.get(points);
            },
            get datasets() {
              return $.get(visible);
            },
            get variant() {
              return variant();
            },
            get curve() {
              return curve();
            },
            get presentation() {
              return presentation();
            },
            get format() {
              return format();
            },
            get formatX() {
              return $$props.formatX;
            },
            get baseline() {
              return $.get(baseline);
            },
            get domain() {
              return $.get(domain);
            },
            get samples() {
              return $.get(samples);
            },
            get valueDomain() {
              return $.get(fixedValues);
            },
            get barDomain() {
              return $.get(barDomain);
            },
            get cursor() {
              return $.get($0);
            },
            get width() {
              return $.get(drawingWidth);
            },
            get height() {
              return $.get(drawingHeight);
            },
            get padding() {
              return $.get(padding);
            }
          });
        });
      }
      $.append($$anchor2, fragment);
    };
    var alternate = ($$anchor2) => {
      var div_1 = root();
      var node_2 = $.child(div_1);
      {
        let $0 = $.derived(() => variant() === "bar" ? "column" : variant() === "line" ? "line" : "area");
        Skeleton(node_2, {
          get shape() {
            return $.get($0);
          },
          class: "h-full max-w-none"
        });
      }
      $.reset(div_1);
      $.append($$anchor2, div_1);
    };
    $.if(node, ($$render) => {
      if (chart.Engine) $$render(consequent);
      else $$render(alternate, -1);
    });
  }
  $.reset(div);
  var node_3 = $.sibling(div, 2);
  {
    var consequent_2 = ($$anchor2) => {
      var fragment_1 = root_4();
      var div_2 = $.first_child(fragment_1);
      $.each(div_2, 21, () => $.get(datasets), (dataset) => dataset.id, ($$anchor3, dataset) => {
        var button = root_1();
        var span_1 = $.child(button);
        let styles_2;
        var span_2 = $.sibling(span_1, 2);
        var text = $.only_child(span_2, true);
        $.reset(button);
        $.template_effect(
          ($0, $1, $2) => {
            $.set_attribute(button, "aria-pressed", $0);
            $.set_attribute(button, "data-chart-legend-item", $.get(dataset).id);
            $.set_class(button, 1, $1);
            $.set_class(span_1, 1, $2);
            styles_2 = $.set_style(span_1, "", styles_2, { color: $.get(dataset).paint });
            $.set_text(text, $.get(dataset).label);
          },
          [
            () => !hiddenSeries().includes($.get(dataset).id),
            () => $.clsx(quietControl({
              ink: "foreground",
              class: "inline-flex min-h-[var(--reddb-spatial-control-height-sm)] items-center gap-[var(--reddb-spatial-gap-sm)] rounded-md px-[var(--reddb-spatial-gap-sm)] aria-[pressed=false]:text-ink-muted"
            })),
            () => `size-[var(--reddb-spatial-gap-md)] rounded-full border border-current ${hiddenSeries().includes($.get(dataset).id) ? "bg-transparent" : "bg-current"}`
          ]
        );
        $.delegated("click", button, () => toggle($.get(dataset).id));
        $.append($$anchor3, button);
      });
      $.reset(div_2);
      var div_3 = $.sibling(div_2, 2);
      var span_3 = $.child(div_3);
      var text_1 = $.only_child(span_3, true);
      var node_4 = $.sibling(span_3, 2);
      $.each(node_4, 17, () => $.get(readings), (reading) => reading.id, ($$anchor3, reading) => {
        var span_4 = root_2();
        var text_2 = $.child(span_4);
        var strong = $.sibling(text_2);
        var text_3 = $.only_child(strong, true);
        $.reset(span_4);
        $.template_effect(
          ($0) => {
            $.set_attribute(span_4, "data-chart-reading", $.get(reading).id);
            $.set_text(text_2, `${$.get(reading).label ?? ""} `);
            $.set_text(text_3, $0);
          },
          [
            () => $.get(reading).value === void 0 ? "No sample" : format()($.get(reading).value)
          ]
        );
        $.append($$anchor3, span_4);
      });
      var node_5 = $.sibling(node_4, 2);
      {
        var consequent_1 = ($$anchor3) => {
          var span_5 = root_3();
          $.append($$anchor3, span_5);
        };
        $.if(node_5, ($$render) => {
          if ($.get(visible).length === 0) $$render(consequent_1);
        });
      }
      $.reset(div_3);
      $.template_effect(
        ($0) => {
          $.set_attribute(div_2, "aria-label", `${label()} series`);
          $.set_attribute(div_3, "aria-live", $.get(keyboard) ? "polite" : "off");
          $.set_class(div_3, 1, $0);
          $.set_text(text_1, $.get(sampleLabel));
        },
        [
          () => $.clsx(readout() === "hidden" ? "sr-only" : `flex shrink-0 min-h-[var(--reddb-spatial-control-height-md)] flex-wrap items-center gap-x-[var(--reddb-spatial-layout-gap-sm)] gap-y-[var(--reddb-spatial-gap-sm)] text-caption text-ink-muted tabular-nums ${chartReadout(layout(), readout())}`)
        ]
      );
      $.append($$anchor2, fragment_1);
    };
    $.if(node_3, ($$render) => {
      if ($.get(explores)) $$render(consequent_2);
    });
  }
  $.reset(figure_1);
  $.bind_this(figure_1, ($$value) => $.set(figure, $$value), () => $.get(figure));
  $.template_effect(
    ($0, $1, $2, $3, $4, $5) => {
      $.set_attribute(figure_1, "aria-busy", !chart.Engine || void 0);
      $.set_attribute(figure_1, "data-chart-loaded", chart.Engine ? "" : void 0);
      $.set_attribute(figure_1, "data-chart-variant", variant());
      $.set_attribute(figure_1, "data-chart-inspecting", $0);
      $.set_attribute(figure_1, "data-chart-presentation", presentation());
      $.set_attribute(figure_1, "data-chart-layout", layout());
      $.set_attribute(figure_1, "data-chart-readout", readout());
      $.set_attribute(figure_1, "data-chart-series", series());
      $.set_attribute(figure_1, "data-chart-width", $$props.width === void 0 ? "fluid" : "fixed");
      $.set_attribute(figure_1, "role", $.get(explores) ? "group" : "img");
      $.set_attribute(figure_1, "aria-label", label());
      $.set_class(figure_1, 1, $1);
      styles = $.set_style(figure_1, "", styles, { "--color-primary": $2 });
      $.set_attribute(div, "role", $.get(explores) ? "slider" : void 0);
      $.set_attribute(div, "tabindex", $.get(explores) && $.get(samples).length > 0 ? 0 : void 0);
      $.set_attribute(div, "aria-label", $.get(explores) ? `Explore ${label()}` : void 0);
      $.set_attribute(div, "aria-orientation", $.get(explores) ? "horizontal" : void 0);
      $.set_attribute(div, "aria-valuemin", $.get(explores) ? 0 : void 0);
      $.set_attribute(div, "aria-valuemax", $3);
      $.set_attribute(div, "aria-valuenow", $.get(explores) ? $.get(index) : void 0);
      $.set_attribute(div, "aria-valuetext", $.get(explores) ? $.get(announcement) : void 0);
      $.set_class(div, 1, $4);
      styles_1 = $.set_style(div, "", styles_1, { height: $5 });
    },
    [
      () => chartCursor(activeX(), $.get(domain)) !== void 0 ? "" : void 0,
      () => $.clsx(chartFigure({
        series: series(),
        fluid: $$props.width === void 0,
        class: `w-full overflow-hidden rounded-lg ${chartSurface({ fill: $$props.height === "fill" })} ${className()}`
      })),
      () => tokenColor($$props.color, `var(--reddb-color-series-${series()})`),
      () => $.get(explores) ? Math.max(0, $.get(samples).length - 1) : void 0,
      () => `relative min-h-0 shrink-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus ${$$props.height === "fill" ? "flex-1" : chartAdaptiveHeight(layout(), $.get(legacyRows), $$props.size, $$props.height)}`,
      () => chartHeightStyle(layout(), $.get(legacyRows), $$props.size, $$props.height)
    ]
  );
  $.delegated("pointermove", div, (event) => explorePointer(event));
  $.delegated("pointerdown", div, (event) => explorePointer(event, true));
  $.delegated("keydown", div, exploreKey);
  $.event("blur", div, () => $.set(keyboard, false));
  $.bind_resize_observer(div, "contentRect", ($$value) => $.set(plotBox, $$value));
  $.bind_resize_observer(figure_1, "contentRect", ($$value) => $.set(box, $$value));
  $.append($$anchor, figure_1);
  $.pop();
}
$.delegate(["pointermove", "pointerdown", "keydown", "click"]);
export {
  TimeSeries as default
};
