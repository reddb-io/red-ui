import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { formatChartNumber } from "../chart.js";
import { ChartCore as Chart, Svg } from "layerchart/svg";
import { compositeGeometry, compositeColumnLabel } from "../core/composite-geometry.js";
var root = $.from_svg(`<linearGradient x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-opacity="0.24"></stop><stop offset="100%" stop-opacity="0"></stop></linearGradient>`);
var root_1 = $.from_svg(`<line></line>`);
var root_2 = $.from_svg(`<g data-chart-grid="" stroke="var(--reddb-color-muted)"></g>`);
var root_3 = $.from_svg(`<path></path>`);
var root_4 = $.from_svg(`<rect></rect>`);
var root_5 = $.from_svg(`<text data-column-label="" text-anchor="middle" dominant-baseline="middle" fill="var(--reddb-color-foreground)" stroke="var(--reddb-color-background)" stroke-width="3" paint-order="stroke" class="text-xs"> </text>`);
var root_6 = $.from_svg(`<g><line></line><!></g>`);
var root_7 = $.from_svg(`<path fill="none"></path>`);
var root_8 = $.from_svg(`<g><!><!><!><!><!></g>`);
var root_9 = $.from_svg(`<text fill="var(--reddb-color-ink-muted)" class="text-xs"> </text>`);
var root_10 = $.from_svg(`<line stroke-dasharray="4 3"><title> </title></line><!>`, 1);
var root_11 = $.from_svg(`<line data-chart-cursor="" stroke="var(--reddb-color-ink-muted)" stroke-dasharray="3 3"></line>`);
var root_12 = $.from_svg(`<text data-stack-total="" stroke="var(--reddb-color-background)" stroke-width="3" paint-order="stroke" text-anchor="middle" fill="var(--reddb-color-foreground)" class="text-xs"> </text>`);
var root_13 = $.from_svg(`<text> </text>`);
var root_14 = $.from_svg(`<g data-composite-axis="sample" fill="var(--reddb-color-ink-muted)" class="text-xs font-regular"></g><g data-composite-axis="primary" fill="var(--reddb-color-ink-muted)" class="text-xs font-regular"></g><g data-composite-axis="secondary" fill="var(--reddb-color-ink-muted)" class="text-xs font-regular"></g>`, 1);
var root_15 = $.from_svg(`<defs><clipPath><rect></rect></clipPath><!></defs><!><g><!><!><!></g><!><!>`, 1);
function CompositeChartPlot($$anchor, $$props) {
  const uid = $.props_id();
  $.push($$props, true);
  const geometry = $.derived(() => compositeGeometry($$props.model, $$props.layout, $$props.hiddenSeries));
  const clipId = `${uid}-plot`;
  {
    let $0 = $.derived(() => $$props.layout.horizontal ? $$props.model.primaryDomain : $$props.model.sampleDomain);
    let $1 = $.derived(() => $$props.layout.horizontal ? $$props.model.sampleDomain : $$props.model.primaryDomain);
    Chart($$anchor, {
      ssr: true,
      get width() {
        return $$props.layout.width;
      },
      get height() {
        return $$props.layout.height;
      },
      get padding() {
        return $$props.layout.padding;
      },
      get xDomain() {
        return $.get($0);
      },
      get yDomain() {
        return $.get($1);
      },
      xNice: false,
      yNice: false,
      tooltipContext: false,
      children: ($$anchor2, $$slotProps) => {
        Svg($$anchor2, {
          "aria-hidden": "true",
          children: ($$anchor3, $$slotProps2) => {
            var fragment_2 = root_15();
            var defs = $.first_child(fragment_2);
            var clipPath = $.child(defs);
            var rect_1 = $.only_child(clipPath);
            var node = $.sibling(clipPath);
            $.each(node, 19, () => $.get(geometry).layers, (layer) => layer.id, ($$anchor4, layer, index) => {
              var fragment_3 = $.comment();
              var node_1 = $.first_child(fragment_3);
              {
                var consequent = ($$anchor5) => {
                  var linearGradient = root();
                  var stop = $.child(linearGradient);
                  var stop_1 = $.sibling(stop);
                  $.reset(linearGradient);
                  $.template_effect(() => {
                    $.set_attribute(linearGradient, "id", `${uid}-area-${$.get(index)}`);
                    $.set_attribute(stop, "stop-color", $.get(layer).paint);
                    $.set_attribute(stop_1, "stop-color", $.get(layer).paint);
                  });
                  $.append($$anchor5, linearGradient);
                };
                $.if(node_1, ($$render) => {
                  if ($.get(layer).gradient) $$render(consequent);
                });
              }
              $.append($$anchor4, fragment_3);
            });
            $.reset(defs);
            var node_2 = $.sibling(defs);
            {
              var consequent_1 = ($$anchor4) => {
                var g = root_2();
                $.each(g, 21, () => $$props.layout.primaryTicks, $.index, ($$anchor5, tick) => {
                  var line = root_1();
                  $.template_effect(() => {
                    $.set_attribute(line, "x1", $$props.layout.horizontal ? $.get(tick).position : 0);
                    $.set_attribute(line, "x2", $$props.layout.horizontal ? $.get(tick).position : $$props.layout.plotWidth);
                    $.set_attribute(line, "y1", $$props.layout.horizontal ? 0 : $.get(tick).position);
                    $.set_attribute(line, "y2", $$props.layout.horizontal ? $$props.layout.plotHeight : $.get(tick).position);
                  });
                  $.append($$anchor5, line);
                });
                $.reset(g);
                $.append($$anchor4, g);
              };
              $.if(node_2, ($$render) => {
                if ($$props.presentation === "full") $$render(consequent_1);
              });
            }
            var g_1 = $.sibling(node_2);
            var node_3 = $.child(g_1);
            $.each(node_3, 19, () => $.get(geometry).layers, (layer) => layer.id, ($$anchor4, layer, index) => {
              var g_2 = root_8();
              var node_4 = $.child(g_2);
              {
                var consequent_2 = ($$anchor5) => {
                  var path = root_3();
                  $.template_effect(() => {
                    $.set_attribute(path, "d", $.get(layer).fill);
                    $.set_attribute(path, "fill", $.get(layer).gradient ? `url(#${uid}-area-${$.get(index)})` : $.get(layer).paint);
                    $.set_attribute(path, "fill-opacity", $.get(layer).gradient ? 1 : 0.2);
                  });
                  $.append($$anchor5, path);
                };
                $.if(node_4, ($$render) => {
                  if ($.get(layer).fill) $$render(consequent_2);
                });
              }
              var node_5 = $.sibling(node_4);
              $.each(node_5, 17, () => $.get(layer).rects, $.index, ($$anchor5, rect) => {
                var rect_2 = root_4();
                $.attribute_effect(rect_2, () => ({
                  ...$.get(rect),
                  fill: $.get(rect).paint ?? $.get(layer).paint,
                  "data-composite-column": true
                }));
                $.append($$anchor5, rect_2);
              });
              var node_6 = $.sibling(node_5);
              {
                var consequent_4 = ($$anchor5) => {
                  var fragment_4 = $.comment();
                  var node_7 = $.first_child(fragment_4);
                  $.each(node_7, 17, () => $.get(layer).rects, $.index, ($$anchor6, rect) => {
                    const reading = $.derived(() => compositeColumnLabel($.get(rect), $$props.layout, $$props.model.options.columnMode === "stacked", $.get(layer).format ?? formatChartNumber));
                    var fragment_5 = $.comment();
                    var node_8 = $.first_child(fragment_5);
                    {
                      var consequent_3 = ($$anchor7) => {
                        var text = root_5();
                        var text_1 = $.only_child(text, true);
                        $.template_effect(() => {
                          $.set_attribute(text, "x", $.get(reading).x);
                          $.set_attribute(text, "y", $.get(reading).y);
                          $.set_text(text_1, $.get(reading).text);
                        });
                        $.append($$anchor7, text);
                      };
                      $.if(node_8, ($$render) => {
                        if ($.get(reading).visible) $$render(consequent_3);
                      });
                    }
                    $.append($$anchor6, fragment_5);
                  });
                  $.append($$anchor5, fragment_4);
                };
                $.if(node_6, ($$render) => {
                  if ($$props.model.options?.dataLabels === "value") $$render(consequent_4);
                });
              }
              var node_9 = $.sibling(node_6);
              $.each(node_9, 17, () => $.get(layer).candles, (candle) => candle.key, ($$anchor5, candle) => {
                var g_3 = root_6();
                var line_1 = $.child(g_3);
                var node_10 = $.sibling(line_1);
                {
                  var consequent_5 = ($$anchor6) => {
                    var line_2 = root_1();
                    $.template_effect(() => {
                      $.set_attribute(line_2, "x1", $.get(candle).x);
                      $.set_attribute(line_2, "x2", $.get(candle).x + $.get(candle).width);
                      $.set_attribute(line_2, "y1", $.get(candle).y);
                      $.set_attribute(line_2, "y2", $.get(candle).y);
                      $.set_attribute(line_2, "stroke", $.get(layer).paint);
                    });
                    $.append($$anchor6, line_2);
                  };
                  var alternate = ($$anchor6) => {
                    var rect_3 = root_4();
                    $.template_effect(() => {
                      $.set_attribute(rect_3, "x", $.get(candle).x);
                      $.set_attribute(rect_3, "y", $.get(candle).y);
                      $.set_attribute(rect_3, "width", $.get(candle).width);
                      $.set_attribute(rect_3, "height", $.get(candle).height);
                      $.set_attribute(rect_3, "stroke", $.get(layer).paint);
                      $.set_attribute(rect_3, "fill", $.get(candle).direction === "up" ? "var(--reddb-color-background)" : $.get(layer).paint);
                    });
                    $.append($$anchor6, rect_3);
                  };
                  $.if(node_10, ($$render) => {
                    if ($.get(candle).direction === "flat") $$render(consequent_5);
                    else $$render(alternate, -1);
                  });
                }
                $.reset(g_3);
                $.template_effect(() => {
                  $.set_attribute(g_3, "data-candle", $.get(candle).direction);
                  $.set_attribute(g_3, "stroke-width", $$props.model.options?.strokeWidth ?? 1);
                  $.set_attribute(line_1, "x1", $.get(candle).center);
                  $.set_attribute(line_1, "x2", $.get(candle).center);
                  $.set_attribute(line_1, "y1", $.get(candle).high);
                  $.set_attribute(line_1, "y2", $.get(candle).low);
                  $.set_attribute(line_1, "stroke", $.get(layer).paint);
                });
                $.append($$anchor5, g_3);
              });
              var node_11 = $.sibling(node_9);
              {
                var consequent_6 = ($$anchor5) => {
                  var path_1 = root_7();
                  $.template_effect(() => {
                    $.set_attribute(path_1, "d", $.get(layer).path);
                    $.set_attribute(path_1, "stroke", $.get(layer).paint);
                    $.set_attribute(path_1, "stroke-width", $$props.model.options?.strokeWidth ?? 1.5);
                    $.set_attribute(path_1, "stroke-dasharray", $.get(layer).dash);
                  });
                  $.append($$anchor5, path_1);
                };
                $.if(node_11, ($$render) => {
                  if ($.get(layer).path) $$render(consequent_6);
                });
              }
              $.reset(g_2);
              $.template_effect(() => {
                $.set_attribute(g_2, "data-composite-layer", $.get(layer).id);
                $.set_attribute(g_2, "data-composite-kind", $.get(layer).kind);
                $.set_attribute(g_2, "data-composite-axis", $.get(layer).axis);
              });
              $.append($$anchor4, g_2);
            });
            var node_12 = $.sibling(node_3);
            $.each(node_12, 17, () => $.get(geometry).references, (reference) => reference.id, ($$anchor4, reference) => {
              var fragment_6 = root_10();
              var line_3 = $.first_child(fragment_6);
              var title = $.child(line_3);
              var text_2 = $.only_child(title, true);
              $.reset(line_3);
              var node_13 = $.sibling(line_3);
              {
                var consequent_7 = ($$anchor5) => {
                  var text_3 = root_9();
                  $.set_attribute(text_3, "y", 12);
                  var text_4 = $.only_child(text_3, true);
                  $.template_effect(() => {
                    $.set_attribute(text_3, "data-reference-label", $.get(reference).id);
                    $.set_attribute(text_3, "x", $.get(reference).x1);
                    $.set_attribute(text_3, "text-anchor", $.get(reference).x1 > $$props.layout.plotWidth / 2 ? "end" : "start");
                    $.set_text(text_4, $.get(reference).label);
                  });
                  $.append($$anchor5, text_3);
                };
                $.if(node_13, ($$render) => {
                  if ($.get(reference).showLabel && $.get(reference).kind === "sample" && !$$props.layout.horizontal) $$render(consequent_7);
                });
              }
              $.template_effect(() => {
                $.set_attribute(line_3, "data-composite-reference", $.get(reference).id);
                $.set_attribute(line_3, "x1", $.get(reference).x1);
                $.set_attribute(line_3, "x2", $.get(reference).x2);
                $.set_attribute(line_3, "y1", $.get(reference).y1);
                $.set_attribute(line_3, "y2", $.get(reference).y2);
                $.set_attribute(line_3, "stroke", $.get(reference).paint);
                $.set_text(text_2, $.get(reference).label);
              });
              $.append($$anchor4, fragment_6);
            });
            var node_14 = $.sibling(node_12);
            {
              var consequent_8 = ($$anchor4) => {
                const position = $.derived(() => $.get(geometry).cursor($$props.cursor));
                var line_4 = root_11();
                $.template_effect(() => {
                  $.set_attribute(line_4, "x1", $$props.layout.horizontal ? 0 : $.get(position));
                  $.set_attribute(line_4, "x2", $$props.layout.horizontal ? $$props.layout.plotWidth : $.get(position));
                  $.set_attribute(line_4, "y1", $$props.layout.horizontal ? $.get(position) : 0);
                  $.set_attribute(line_4, "y2", $$props.layout.horizontal ? $.get(position) : $$props.layout.plotHeight);
                });
                $.append($$anchor4, line_4);
              };
              $.if(node_14, ($$render) => {
                if ($$props.cursor !== void 0) $$render(consequent_8);
              });
            }
            $.reset(g_1);
            var node_15 = $.sibling(g_1);
            {
              var consequent_9 = ($$anchor4) => {
                var fragment_7 = $.comment();
                var node_16 = $.first_child(fragment_7);
                $.each(node_16, 17, () => $.get(geometry).totals.filter((total) => $$props.layout.horizontal || $$props.layout.plotWidth * $$props.model.interval / ($$props.model.sampleDomain[1] - $$props.model.sampleDomain[0]) > (total.format ?? formatChartNumber)(total.value).length * 7 + 4), $.index, ($$anchor5, total) => {
                  var text_5 = root_12();
                  var text_6 = $.only_child(text_5, true);
                  $.template_effect(
                    ($02, $12) => {
                      $.set_attribute(text_5, "x", $.get(total).x);
                      $.set_attribute(text_5, "y", $02);
                      $.set_text(text_6, $12);
                    },
                    [
                      () => Math.min($$props.layout.plotHeight - 8, Math.max(-14, $.get(total).y + ($.get(total).value >= 0 ? -6 : 14))),
                      () => ($.get(total).format ?? formatChartNumber)($.get(total).value)
                    ]
                  );
                  $.append($$anchor5, text_5);
                });
                $.append($$anchor4, fragment_7);
              };
              $.if(node_15, ($$render) => {
                if ($$props.model.options?.showTotals) $$render(consequent_9);
              });
            }
            var node_17 = $.sibling(node_15);
            {
              var consequent_10 = ($$anchor4) => {
                var fragment_8 = root_14();
                var g_4 = $.first_child(fragment_8);
                $.each(g_4, 21, () => $$props.layout.sampleTicks, $.index, ($$anchor5, tick) => {
                  var text_7 = root_13();
                  var text_8 = $.only_child(text_7, true);
                  $.template_effect(() => {
                    $.set_attribute(text_7, "x", $$props.layout.horizontal ? -6 : $.get(tick).position);
                    $.set_attribute(text_7, "y", $$props.layout.horizontal ? $.get(tick).position : $$props.layout.plotHeight + 17);
                    $.set_attribute(text_7, "transform", !$$props.layout.horizontal && $$props.model.options?.categoryLabelAngle ? `rotate(${$$props.model.options.categoryLabelAngle},${$.get(tick).position},${$$props.layout.plotHeight + 17})` : void 0);
                    $.set_attribute(text_7, "text-anchor", $$props.layout.horizontal || $$props.model.options?.categoryLabelAngle ? "end" : "middle");
                    $.set_attribute(text_7, "dominant-baseline", $$props.layout.horizontal ? "middle" : "auto");
                    $.set_text(text_8, $.get(tick).label);
                  });
                  $.append($$anchor5, text_7);
                });
                $.reset(g_4);
                var g_5 = $.sibling(g_4);
                $.each(g_5, 21, () => $$props.layout.primaryTicks, $.index, ($$anchor5, tick) => {
                  var text_9 = root_13();
                  var text_10 = $.only_child(text_9, true);
                  $.template_effect(() => {
                    $.set_attribute(text_9, "x", $$props.layout.horizontal ? $.get(tick).position : -6);
                    $.set_attribute(text_9, "y", $$props.layout.horizontal ? $$props.layout.plotHeight + 17 : $.get(tick).position);
                    $.set_attribute(text_9, "text-anchor", $$props.layout.horizontal ? "middle" : "end");
                    $.set_attribute(text_9, "dominant-baseline", $$props.layout.horizontal ? "auto" : "middle");
                    $.set_text(text_10, $.get(tick).label);
                  });
                  $.append($$anchor5, text_9);
                });
                $.reset(g_5);
                var g_6 = $.sibling(g_5);
                $.each(g_6, 21, () => $$props.layout.secondaryTicks, $.index, ($$anchor5, tick) => {
                  var text_11 = root_13();
                  var text_12 = $.only_child(text_11, true);
                  $.template_effect(() => {
                    $.set_attribute(text_11, "x", $$props.layout.horizontal ? $.get(tick).position : $$props.layout.plotWidth + 6);
                    $.set_attribute(text_11, "y", $$props.layout.horizontal ? -8 : $.get(tick).position);
                    $.set_attribute(text_11, "text-anchor", $$props.layout.horizontal ? "middle" : "start");
                    $.set_attribute(text_11, "dominant-baseline", $$props.layout.horizontal ? "auto" : "middle");
                    $.set_text(text_12, $.get(tick).label);
                  });
                  $.append($$anchor5, text_11);
                });
                $.reset(g_6);
                $.append($$anchor4, fragment_8);
              };
              $.if(node_17, ($$render) => {
                if ($$props.presentation === "full") $$render(consequent_10);
              });
            }
            $.template_effect(() => {
              $.set_attribute(clipPath, "id", clipId);
              $.set_attribute(rect_1, "width", $$props.layout.plotWidth);
              $.set_attribute(rect_1, "height", $$props.layout.plotHeight);
              $.set_attribute(g_1, "clip-path", `url(#${clipId})`);
            });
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
  CompositeChartPlot as default
};
