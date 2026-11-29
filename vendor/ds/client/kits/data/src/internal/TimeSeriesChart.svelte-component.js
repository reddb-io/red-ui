import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Area, Axis, ChartCore as Chart, Grid, Rect, Spline, Svg } from "layerchart/svg";
import { curveLinear, curveMonotoneX } from "d3-shape";
import { chartWindowPoints } from "../core/chart-time.js";
import { timeSeriesSamples } from "../time-series.js";
import {
  formatTimeTick,
  timeSeriesAreas,
  timeSeriesBars,
  timeSeriesDateTicks
} from "../time-series.js";
var root = $.from_svg(`<!><!>`, 1);
var root_1 = $.from_svg(`<g><!><!></g>`);
var root_2 = $.from_svg(`<line data-chart-cursor="" stroke="var(--reddb-color-ink-muted)" stroke-dasharray="3 3"></line>`);
var root_3 = $.from_svg(`<!><defs><clipPath><rect></rect></clipPath></defs><g><!><!></g><!>`, 1);
function TimeSeriesChart($$anchor, $$props) {
  const uid = $.props_id();
  $.push($$props, true);
  const strokeWidth = $.prop($$props, "strokeWidth", 3, 2);
  const clipId = `${uid}-plot`;
  const plotDatasets = $.derived(() => $$props.datasets.map((dataset) => ({
    ...dataset,
    data: chartWindowPoints(dataset.data, $$props.domain, (point) => +point.x)
  })));
  const plotSamples = $.derived(() => timeSeriesSamples($.get(plotDatasets)));
  const bars = $.derived(() => timeSeriesBars($.get(plotDatasets), $.get(plotSamples)));
  const areas = $.derived(() => timeSeriesAreas($.get(plotDatasets), $.get(plotSamples)));
  const interpolation = $.derived(() => $$props.curve === "smooth" ? curveMonotoneX : curveLinear);
  const dateTicks = $.derived(() => timeSeriesDateTicks($$props.samples, ($$props.width - $$props.padding.left - $$props.padding.right) / Math.max($$props.padding.left, 1)));
  const cursorPixel = $.derived(() => $$props.cursor === void 0 ? void 0 : (+$$props.cursor - $$props.domain[0]) / ($$props.domain[1] - $$props.domain[0]) * ($$props.width - $$props.padding.left - $$props.padding.right));
  {
    let $0 = $.derived(() => $$props.valueDomain ?? ($$props.variant === "bar" || $$props.variant === "stacked-area" ? $$props.barDomain : $$props.data.length === 0 ? [0, 1] : void 0));
    let $1 = $.derived(() => $$props.valueDomain === void 0);
    Chart($$anchor, {
      ssr: true,
      get data() {
        return $$props.data;
      },
      x: "x",
      y: "y",
      get yBaseline() {
        return $$props.baseline;
      },
      get xDomain() {
        return $$props.domain;
      },
      xNice: false,
      get yDomain() {
        return $.get($0);
      },
      get yNice() {
        return $.get($1);
      },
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
            var fragment_2 = root_3();
            var node = $.first_child(fragment_2);
            {
              var consequent = ($$anchor4) => {
                Grid($$anchor4, { y: true });
              };
              $.if(node, ($$render) => {
                if ($$props.presentation === "full") $$render(consequent);
              });
            }
            var defs = $.sibling(node);
            var clipPath = $.child(defs);
            var rect = $.only_child(clipPath);
            $.reset(defs);
            var g = $.sibling(defs);
            var node_1 = $.child(g);
            $.each(node_1, 17, () => $.get(plotDatasets), (dataset) => dataset.id, ($$anchor4, dataset) => {
              var g_1 = root_1();
              var node_2 = $.child(g_1);
              {
                var consequent_1 = ($$anchor5) => {
                  {
                    let $02 = $.derived(() => $.get(bars).find((series) => series.id === $.get(dataset).id)?.data ?? []);
                    Rect($$anchor5, {
                      get data() {
                        return $.get($02);
                      },
                      x0: "x",
                      x1: "x1",
                      y0: "y",
                      y1: "y1",
                      get fill() {
                        return $.get(dataset).paint;
                      },
                      "data-chart-column": true
                    });
                  }
                };
                var consequent_2 = ($$anchor5) => {
                  const band = $.derived(() => $.get(areas).find((series) => series.id === $.get(dataset).id)?.data ?? []);
                  var fragment_5 = root();
                  var node_3 = $.first_child(fragment_5);
                  Area(node_3, {
                    get data() {
                      return $.get(band);
                    },
                    x: "x",
                    y0: "y",
                    y1: "y1",
                    defined: (point) => point.defined,
                    get curve() {
                      return $.get(interpolation);
                    },
                    get fill() {
                      return $.get(dataset).paint;
                    },
                    fillOpacity: 0.7,
                    get "data-chart-area"() {
                      return $.get(dataset).id;
                    }
                  });
                  var node_4 = $.sibling(node_3);
                  Spline(node_4, {
                    get data() {
                      return $.get(band);
                    },
                    x: "x",
                    y: "y1",
                    defined: (point) => point.defined,
                    get curve() {
                      return $.get(interpolation);
                    },
                    get stroke() {
                      return $.get(dataset).paint;
                    },
                    get strokeWidth() {
                      return strokeWidth();
                    }
                  });
                  $.append($$anchor5, fragment_5);
                };
                var consequent_3 = ($$anchor5) => {
                  Area($$anchor5, {
                    get data() {
                      return $.get(dataset).data;
                    },
                    y0: () => 0,
                    get curve() {
                      return $.get(interpolation);
                    },
                    get fill() {
                      return $.get(dataset).paint;
                    },
                    fillOpacity: 0.3
                  });
                };
                $.if(node_2, ($$render) => {
                  if ($$props.variant === "bar") $$render(consequent_1);
                  else if ($$props.variant === "stacked-area") $$render(consequent_2, 1);
                  else if ($$props.variant === "area") $$render(consequent_3, 2);
                });
              }
              var node_5 = $.sibling(node_2);
              {
                var consequent_4 = ($$anchor5) => {
                  Spline($$anchor5, {
                    get data() {
                      return $.get(dataset).data;
                    },
                    get curve() {
                      return $.get(interpolation);
                    },
                    get stroke() {
                      return $.get(dataset).paint;
                    },
                    get strokeWidth() {
                      return strokeWidth();
                    }
                  });
                };
                $.if(node_5, ($$render) => {
                  if ($$props.variant !== "bar" && $$props.variant !== "stacked-area") $$render(consequent_4);
                });
              }
              $.reset(g_1);
              $.template_effect(() => $.set_attribute(g_1, "data-chart-line", $.get(dataset).id));
              $.append($$anchor4, g_1);
            });
            var node_6 = $.sibling(node_1);
            {
              var consequent_5 = ($$anchor4) => {
                var line = root_2();
                $.set_attribute(line, "y1", 0);
                $.template_effect(() => {
                  $.set_attribute(line, "x1", $.get(cursorPixel));
                  $.set_attribute(line, "x2", $.get(cursorPixel));
                  $.set_attribute(line, "y2", $$props.height - $$props.padding.top - $$props.padding.bottom);
                });
                $.append($$anchor4, line);
              };
              $.if(node_6, ($$render) => {
                if ($.get(cursorPixel) !== void 0) $$render(consequent_5);
              });
            }
            $.reset(g);
            var node_7 = $.sibling(g);
            {
              var consequent_6 = ($$anchor4) => {
                var fragment_8 = root();
                var node_8 = $.first_child(fragment_8);
                Axis(node_8, {
                  placement: "left",
                  get format() {
                    return $$props.format;
                  },
                  tickLength: 2,
                  tickMarks: false
                });
                var node_9 = $.sibling(node_8);
                {
                  let $02 = $.derived(() => $$props.formatX ?? ($.get(dateTicks) ? (value) => formatTimeTick(value, $.get(dateTicks)) : void 0));
                  Axis(node_9, {
                    placement: "bottom",
                    get ticks() {
                      return $.get(dateTicks);
                    },
                    tickOcclusion: true,
                    get format() {
                      return $.get($02);
                    }
                  });
                }
                $.append($$anchor4, fragment_8);
              };
              $.if(node_7, ($$render) => {
                if ($$props.presentation === "full") $$render(consequent_6);
              });
            }
            $.template_effect(
              ($02, $12) => {
                $.set_attribute(clipPath, "id", clipId);
                $.set_attribute(rect, "width", $02);
                $.set_attribute(rect, "height", $12);
                $.set_attribute(g, "clip-path", `url(#${clipId})`);
              },
              [
                () => Math.max(1, $$props.width - $$props.padding.left - $$props.padding.right),
                () => Math.max(1, $$props.height - $$props.padding.top - $$props.padding.bottom)
              ]
            );
            $.append($$anchor3, fragment_2);
          },
          $$slots: { default: true }
        });
      },
      $$slots: { default: true }
    });
  }
  $.pop();
}
export {
  TimeSeriesChart as default
};
