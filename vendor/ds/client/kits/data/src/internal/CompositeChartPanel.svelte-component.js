import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { onMount } from "svelte";
import { Skeleton, quietControl } from "@reddb-io/design-system/base";
import { COMFORTABLE_CHART_RHYTHM, observeChartRhythm } from "../chart.js";
import {
  chartSurface,
  chartReadout,
  chartRows,
  chartHeightStyle,
  chartAdaptiveHeight
} from "../chart-layout.variants.js";
import { chartTimeIndex, chartCursor } from "../core/chart-time.js";
import { compositeChart } from "../composite-chart.variants.js";
import {
  compositeLayout,
  compositeNearest,
  compositeKey,
  compositeInspection
} from "../core/composite-chart.js";
import { compositeChartEngine } from "../chart-engines.js";
import { lazyChart } from "../chart-loader.runes.js";
import { compositeSkeletonShape } from "../core/chart-skeleton.js";
var root = $.from_svg(`<path d="M8 0V12M4 3H12V9H4Z" fill="none"></path>`);
var root_1 = $.from_svg(`<rect x="3" y="2" width="10" height="8"></rect>`);
var root_2 = $.from_svg(`<line x1="0" x2="16" y1="6" y2="6" stroke-width="2"></line>`);
var root_3 = $.from_html(`<button type="button"><svg aria-hidden="true" viewBox="0 0 16 12"><!></svg> <span> </span></button>`);
var root_4 = $.from_html(`<div data-chart-legend=""></div>`);
var root_5 = $.from_html(`<div><!> <div data-chart-axis-key=""><!> <!></div> <!></div>`);
var root_6 = $.from_html(`<div data-chart-placeholder="" aria-hidden="true" class="h-full w-full"><!></div>`);
var root_7 = $.from_html(`<div data-composite-empty=""> </div>`);
var root_8 = $.from_html(`<span> <strong class="font-medium text-foreground"> </strong></span>`);
var root_9 = $.from_html(`<div data-chart-tooltip=""><span data-chart-sample=""> </span> <!></div>`);
var root_10 = $.from_html(`<figure data-ds-chart="" data-chart-kind="composite-chart" role="group"><span class="sr-only"> </span> <span class="sr-only">Use arrow keys to inspect samples. Home and End select the first and last sample.</span> <span aria-hidden="true" class="pointer-events-none invisible absolute start-0 top-0 h-[var(--reddb-spatial-control-height-md)] w-[var(--reddb-spatial-inset-sm)]"></span> <!> <div data-chart-explorer=""><!> <!></div> <!></figure>`);
function CompositeChartPanel($$anchor, $$props) {
  const uid = $.props_id();
  $.push($$props, true);
  const fill = $.prop($$props, "fill", 3, false);
  const styles = compositeChart();
  let figure = $.state(void 0);
  let box = $.state(void 0);
  let probe;
  let rhythm = $.state($.proxy(COMFORTABLE_CHART_RHYTHM));
  let keyboard = $.state(false);
  const chart = lazyChart(compositeChartEngine, () => $.get(figure), () => $$props.loading);
  onMount(() => observeChartRhythm(probe, (next) => $.set(rhythm, next, true)));
  const fills = $.derived(() => fill() || $$props.height === "fill");
  const drawingWidth = $.derived(() => Math.max(1, $.get(box)?.width ? Math.floor($.get(box).width) : 640));
  const drawingHeight = $.derived(() => Math.max(1, $.get(box)?.height ? Math.floor($.get(box).height) : typeof $$props.height === "number" ? $$props.height : $.get(rhythm).row * chartRows($$props.layoutMode, 10, $$props.size)));
  const layout = $.derived(() => compositeLayout($$props.model, $.get(drawingWidth), $.get(drawingHeight), $$props.orientation === "horizontal", $$props.presentation, $$props.primaryAxis, $$props.secondaryAxis, $$props.formatX));
  const inspection = $.derived(() => compositeInspection($$props.model, $$props.hiddenSeries, chartTimeIndex($$props.model.samples, $$props.activeX, (sample) => sample.key), $$props.primaryAxis, $$props.secondaryAxis, $$props.formatX, $$props.legend === "compact"));
  function pointer(event) {
    if (!$$props.interactive || !$$props.model.samples.length) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const horizontal = $$props.orientation === "horizontal";
    const position = horizontal ? event.clientY - rect.top - $.get(layout).padding.top : event.clientX - rect.left - $.get(layout).padding.left;
    const fraction = Math.max(0, Math.min(1, position / (horizontal ? $.get(layout).plotHeight : $.get(layout).plotWidth)));
    $.set(keyboard, false);
    $$props.onactivechange($$props.model.samples[compositeNearest($$props.model.samples, $$props.model.sampleDomain[0] + fraction * ($$props.model.sampleDomain[1] - $$props.model.sampleDomain[0]))].key);
  }
  function key(event) {
    if (!$$props.interactive) return;
    if (event.key === "Escape") {
      $$props.onactivechange(null);
      return;
    }
    const next = compositeKey(event.key, $.get(inspection).index, $$props.model.samples.length);
    if (next === void 0) return;
    event.preventDefault();
    $.set(keyboard, true);
    $$props.onactivechange($$props.model.samples[next].key);
  }
  var figure_1 = root_10();
  var span = $.child(figure_1);
  var text = $.only_child(span);
  var span_1 = $.sibling(span, 2);
  var span_2 = $.sibling(span_1, 2);
  $.bind_this(span_2, ($$value) => probe = $$value, () => probe);
  var node = $.sibling(span_2, 2);
  {
    var consequent_6 = ($$anchor2) => {
      var div = root_5();
      var node_1 = $.child(div);
      {
        var consequent_2 = ($$anchor3) => {
          var div_1 = root_4();
          $.each(div_1, 21, () => $$props.model.series, (series) => series.id, ($$anchor4, series) => {
            var button = root_3();
            var svg = $.child(button);
            var node_2 = $.child(svg);
            {
              var consequent = ($$anchor5) => {
                var path = root();
                $.template_effect(() => $.set_attribute(path, "stroke", $.get(series).paint));
                $.append($$anchor5, path);
              };
              var consequent_1 = ($$anchor5) => {
                var rect_1 = root_1();
                $.template_effect(() => $.set_attribute(rect_1, "fill", $.get(series).paint));
                $.append($$anchor5, rect_1);
              };
              var alternate = ($$anchor5) => {
                var line = root_2();
                $.template_effect(() => {
                  $.set_attribute(line, "stroke", $.get(series).paint);
                  $.set_attribute(line, "stroke-dasharray", $.get(series).dash);
                });
                $.append($$anchor5, line);
              };
              $.if(node_2, ($$render) => {
                if ($.get(series).kind === "candlestick") $$render(consequent);
                else if ($.get(series).kind === "column") $$render(consequent_1, 1);
                else $$render(alternate, -1);
              });
            }
            $.reset(svg);
            var span_3 = $.sibling(svg, 2);
            var text_1 = $.only_child(span_3, true);
            $.reset(button);
            $.template_effect(
              ($0, $1, $2) => {
                $.set_attribute(button, "data-chart-legend-item", $.get(series).id);
                $.set_attribute(button, "aria-pressed", $0);
                $.set_class(button, 1, $1);
                $.set_class(svg, 0, $2);
                $.set_text(text_1, $.get(series).label);
              },
              [
                () => !$$props.hiddenSeries.includes($.get(series).id),
                () => $.clsx(quietControl({ ink: "foreground", class: styles.legendItem() })),
                () => `${styles.swatch()} h-[1em]`
              ]
            );
            $.delegated("click", button, () => $$props.ontoggle($.get(series).id));
            $.append($$anchor4, button);
          });
          $.reset(div_1);
          $.template_effect(
            ($0) => {
              $.set_attribute(div_1, "aria-label", `${$$props.label} series`);
              $.set_class(div_1, 1, $0);
            },
            [() => $.clsx(styles.legend())]
          );
          $.append($$anchor3, div_1);
        };
        $.if(node_1, ($$render) => {
          if ($$props.legend === "compact") $$render(consequent_2);
        });
      }
      var div_2 = $.sibling(node_1, 2);
      var node_3 = $.child(div_2);
      {
        var consequent_3 = ($$anchor3) => {
          var text_2 = $.text();
          $.template_effect(() => $.set_text(text_2, `${$$props.primaryAxis.label ?? ""} (${$$props.orientation === "vertical" ? "left" : "bottom"})`));
          $.append($$anchor3, text_2);
        };
        $.if(node_3, ($$render) => {
          if ($$props.primaryAxis) $$render(consequent_3);
        });
      }
      var node_4 = $.sibling(node_3, 2);
      {
        var consequent_4 = ($$anchor3) => {
          var text_3 = $.text();
          $.template_effect(() => $.set_text(text_3, `${$$props.primaryAxis ? " \xB7 " : ""}${$$props.secondaryAxis.label ?? ""} (${$$props.orientation === "vertical" ? "right" : "top"})`));
          $.append($$anchor3, text_3);
        };
        $.if(node_4, ($$render) => {
          if ($$props.secondaryAxis) $$render(consequent_4);
        });
      }
      $.reset(div_2);
      var node_5 = $.sibling(div_2, 2);
      {
        var consequent_5 = ($$anchor3) => {
          var fragment_2 = $.comment();
          var node_6 = $.first_child(fragment_2);
          $.snippet(node_6, () => $$props.actions);
          $.append($$anchor3, fragment_2);
        };
        $.if(node_5, ($$render) => {
          if ($$props.actions) $$render(consequent_5);
        });
      }
      $.reset(div);
      $.template_effect(
        ($0, $1) => {
          $.set_class(div, 1, $0);
          $.set_class(div_2, 1, $1);
        },
        [() => $.clsx(styles.toolbar()), () => $.clsx(styles.axes())]
      );
      $.append($$anchor2, div);
    };
    $.if(node, ($$render) => {
      if ($$props.legend === "compact" || $$props.actions || $$props.primaryAxis || $$props.secondaryAxis) $$render(consequent_6);
    });
  }
  var div_3 = $.sibling(node, 2);
  let styles_1;
  var node_7 = $.child(div_3);
  {
    var consequent_7 = ($$anchor2) => {
      const Engine = $.derived(() => chart.Engine);
      var fragment_3 = $.comment();
      var node_8 = $.first_child(fragment_3);
      {
        let $0 = $.derived(() => $$props.interactive ? chartCursor($$props.activeX, $$props.model.sampleDomain) : void 0);
        $.component(node_8, () => $.get(Engine), ($$anchor3, Engine_1) => {
          Engine_1($$anchor3, {
            get model() {
              return $$props.model;
            },
            get layout() {
              return $.get(layout);
            },
            get hiddenSeries() {
              return $$props.hiddenSeries;
            },
            get presentation() {
              return $$props.presentation;
            },
            get cursor() {
              return $.get($0);
            }
          });
        });
      }
      $.append($$anchor2, fragment_3);
    };
    var alternate_1 = ($$anchor2) => {
      var div_4 = root_6();
      var node_9 = $.child(div_4);
      {
        let $0 = $.derived(() => compositeSkeletonShape($$props.model, $$props.orientation));
        Skeleton(node_9, {
          get shape() {
            return $.get($0);
          },
          class: "h-full max-w-none"
        });
      }
      $.reset(div_4);
      $.append($$anchor2, div_4);
    };
    $.if(node_7, ($$render) => {
      if (chart.Engine) $$render(consequent_7);
      else $$render(alternate_1, -1);
    });
  }
  var node_10 = $.sibling(node_7, 2);
  {
    var consequent_8 = ($$anchor2) => {
      var div_5 = root_7();
      var text_4 = $.only_child(div_5, true);
      $.template_effect(
        ($0) => {
          $.set_class(div_5, 1, $0);
          $.set_text(text_4, $.get(inspection).empty);
        },
        [() => $.clsx(styles.empty())]
      );
      $.append($$anchor2, div_5);
    };
    $.if(node_10, ($$render) => {
      if ($.get(inspection).empty) $$render(consequent_8);
    });
  }
  $.reset(div_3);
  var node_11 = $.sibling(div_3, 2);
  {
    var consequent_9 = ($$anchor2) => {
      var div_6 = root_9();
      var span_4 = $.child(div_6);
      var text_5 = $.only_child(span_4, true);
      var node_12 = $.sibling(span_4, 2);
      $.each(node_12, 17, () => $.get(inspection).readings, (reading) => reading.id, ($$anchor3, reading) => {
        var span_5 = root_8();
        var text_6 = $.child(span_5);
        var strong = $.sibling(text_6);
        var text_7 = $.only_child(strong, true);
        $.reset(span_5);
        $.template_effect(() => {
          $.set_attribute(span_5, "data-chart-reading", $.get(reading).id);
          $.set_text(text_6, `${$.get(reading).label ?? ""} `);
          $.set_text(text_7, $.get(reading).value);
        });
        $.append($$anchor3, span_5);
      });
      $.reset(div_6);
      $.template_effect(
        ($0) => {
          $.set_attribute(div_6, "aria-live", $.get(keyboard) ? "polite" : "off");
          $.set_class(div_6, 1, $0);
          $.set_text(text_5, $.get(inspection).sampleLabel);
        },
        [
          () => $.clsx($$props.readoutMode === "hidden" ? "sr-only" : `${styles.readout()} ${chartReadout($$props.layoutMode, $$props.readoutMode)}`)
        ]
      );
      $.append($$anchor2, div_6);
    };
    $.if(node_11, ($$render) => {
      if ($$props.interactive) $$render(consequent_9);
    });
  }
  $.reset(figure_1);
  $.bind_this(figure_1, ($$value) => $.set(figure, $$value), () => $.get(figure));
  $.template_effect(
    ($0, $1, $2, $3, $4, $5) => {
      $.set_attribute(figure_1, "data-chart-orientation", $$props.orientation);
      $.set_attribute(figure_1, "data-chart-inspecting", $0);
      $.set_attribute(figure_1, "data-chart-presentation", $$props.presentation);
      $.set_attribute(figure_1, "data-chart-layout", $$props.layoutMode);
      $.set_attribute(figure_1, "data-chart-readout", $$props.readoutMode);
      $.set_attribute(figure_1, "aria-busy", !chart.Engine || void 0);
      $.set_attribute(figure_1, "data-chart-loaded", chart.Engine ? "" : void 0);
      $.set_attribute(figure_1, "aria-label", $$props.label);
      $.set_attribute(figure_1, "aria-describedby", $$props.model.references.length ? `${uid}-references` : void 0);
      $.set_class(figure_1, 1, $1);
      $.set_attribute(span, "id", `${uid}-references`);
      $.set_text(text, `References: ${$2 ?? ""}`);
      $.set_attribute(span_1, "id", `${uid}-help`);
      $.set_class(div_3, 1, $3);
      $.set_attribute(div_3, "role", $$props.interactive ? "slider" : void 0);
      $.set_attribute(div_3, "tabindex", $$props.interactive && $$props.model.samples.length ? 0 : void 0);
      $.set_attribute(div_3, "aria-label", $$props.interactive ? `Explore ${$$props.label}` : void 0);
      $.set_attribute(div_3, "aria-orientation", $$props.interactive ? $$props.orientation === "horizontal" ? "vertical" : "horizontal" : void 0);
      $.set_attribute(div_3, "aria-describedby", $$props.interactive ? `${uid}-help` : void 0);
      $.set_attribute(div_3, "aria-valuemin", $$props.interactive ? 0 : void 0);
      $.set_attribute(div_3, "aria-valuemax", $4);
      $.set_attribute(div_3, "aria-valuenow", $$props.interactive ? $.get(inspection).index : void 0);
      $.set_attribute(div_3, "aria-valuetext", $$props.interactive ? $.get(inspection).announcement : void 0);
      styles_1 = $.set_style(div_3, "", styles_1, { height: $5 });
    },
    [
      () => chartCursor($$props.activeX, $$props.model.sampleDomain) !== void 0 ? "" : void 0,
      () => `${styles.panel()} ${chartSurface({ fill: $.get(fills) })}`,
      () => $$props.model.references.map((reference) => reference.label).join(", "),
      () => `${styles.plot()} ${$.get(fills) ? "flex-1" : chartAdaptiveHeight($$props.layoutMode, 10, $$props.size, $$props.height)}`,
      () => $$props.interactive ? Math.max(0, $$props.model.samples.length - 1) : void 0,
      () => $.get(fills) ? void 0 : chartHeightStyle($$props.layoutMode, 10, $$props.size, $$props.height)
    ]
  );
  $.delegated("pointermove", div_3, pointer);
  $.delegated("pointerdown", div_3, pointer);
  $.delegated("keydown", div_3, key);
  $.event("blur", div_3, () => $.set(keyboard, false));
  $.bind_resize_observer(div_3, "contentRect", ($$value) => $.set(box, $$value));
  $.append($$anchor, figure_1);
  $.pop();
}
$.delegate(["click", "pointermove", "pointerdown", "keydown"]);
export {
  CompositeChartPanel as default
};
