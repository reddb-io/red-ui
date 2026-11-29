import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { scatterAnalysis, scatterDrawing, scaleProject } from "./core/scatter-analysis.js";
import Frame from "./internal/VisualizationFrame.svelte-component.js";
import Mark from "./internal/VisualizationMark.svelte-component.js";
import Canvas from "./internal/ChartCanvas.svelte-component.js";
import { edge, ink, mutedInk, number } from "./visualization.js";
import { tokenColor } from "@reddb-io/design-system/base/recipes";
var root = $.from_svg(`<rect><title> </title></rect>`);
var root_1 = $.from_svg(`<line></line><text text-anchor="end" dominant-baseline="middle" class="text-xs"> </text>`, 1);
var root_2 = $.from_svg(`<text text-anchor="middle" class="text-xs"> </text>`);
var root_3 = $.from_svg(`<text class="text-xs"> </text>`);
var root_4 = $.from_svg(`<path data-regression="" fill="none" stroke-dasharray="5 5"></path>`);
var root_5 = $.from_svg(`<path data-pareto="" fill="none" stroke-dasharray="2 4"><title>Pareto frontier</title></path>`);
var root_6 = $.from_svg(`<circle></circle><!>`, 1);
var root_7 = $.from_svg(`<!><!><!><text class="text-xs"> </text><text text-anchor="end" class="text-xs"> </text><line></line><line></line><!><!><!><!>`, 1);
function Quadrant($$anchor, $$props) {
  $.push($$props, true);
  let xDomain = $.prop($$props, "xDomain", 19, () => [0, 100]), yDomain = $.prop($$props, "yDomain", 19, () => [0, 100]), regions = $.prop($$props, "regions", 19, () => ["High / Low", "High / High", "Low / Low", "Low / High"]), xScale = $.prop($$props, "xScale", 3, "linear"), yScale = $.prop($$props, "yScale", 3, "linear"), pointLabels = $.prop($$props, "pointLabels", 3, true), highlights = $.prop($$props, "highlights", 19, () => []), strokeWidth = $.prop($$props, "strokeWidth", 3, 1.5), xLabel = $.prop($$props, "xLabel", 3, ""), yLabel = $.prop($$props, "yLabel", 3, ""), label = $.prop($$props, "label", 3, "Quadrant"), size = $.prop($$props, "size", 3, "lg"), selected = $.prop($$props, "selected", 15, ""), interactive = $.prop($$props, "interactive", 3, true), className = $.prop($$props, "class", 3, "");
  const formatX = number;
  const formatY = number;
  const trend = false;
  const options = $.derived(() => ({
    xScale: xScale(),
    yScale: yScale(),
    pareto: $$props.pareto,
    pointLabels: pointLabels(),
    highlights: highlights(),
    palette: $$props.palette,
    strokeWidth: strokeWidth()
  }));
  const model = $.derived(() => scatterAnalysis($$props.data, $.get(options), xDomain(), yDomain(), trend));
  const rows = $.derived(() => $.get(model).points.map((p) => ({ ...p, value: `${formatX(p.x)} / ${formatY(p.y)}` })));
  function select(id) {
    selected(id);
    $$props.onselectedchange?.(id);
  }
  {
    const children = ($$anchor2, $$arg0) => {
      let w = () => ($$arg0?.()).width;
      let h = () => ($$arg0?.()).height;
      const drawing = $.derived(() => scatterDrawing($.get(model), $.get(options), w(), h(), formatX, formatY));
      Canvas($$anchor2, {
        get width() {
          return w();
        },
        get height() {
          return h();
        },
        get label() {
          return label();
        },
        children: ($$anchor3, $$slotProps) => {
          const split = $.derived(() => $$props.thresholds ?? [
            ($.get(model).xd[0] + $.get(model).xd[1]) / 2,
            ($.get(model).yd[0] + $.get(model).yd[1]) / 2
          ]);
          const sx = $.derived(() => scaleProject($.get(split)[0], $.get(model).xd, $.get(drawing).left, $.get(drawing).right, xScale()));
          const sy = $.derived(() => scaleProject($.get(split)[1], $.get(model).yd, $.get(drawing).bottom, $.get(drawing).top, yScale()));
          var fragment_2 = root_7();
          var node = $.first_child(fragment_2);
          $.each(node, 17, () => $.get(drawing).regions, (region) => region.id, ($$anchor4, region) => {
            var rect = root();
            var title = $.child(rect);
            var text = $.only_child(title, true);
            $.reset(rect);
            $.template_effect(
              ($02) => {
                $.set_attribute(rect, "data-scatter-region", $.get(region).id);
                $.set_attribute(rect, "x", $.get(region).x);
                $.set_attribute(rect, "y", $.get(region).y);
                $.set_attribute(rect, "width", $.get(region).width);
                $.set_attribute(rect, "height", $.get(region).height);
                $.set_attribute(rect, "fill", $02);
                $.set_text(text, $.get(region).label);
              },
              [() => tokenColor($.get(region).color, edge)]
            );
            $.append($$anchor4, rect);
          });
          var node_1 = $.sibling(node);
          $.each(node_1, 17, () => $.get(drawing).yTicks, $.index, ($$anchor4, tick) => {
            var fragment_3 = root_1();
            var line = $.first_child(fragment_3);
            var text_1 = $.sibling(line);
            var text_2 = $.only_child(text_1, true);
            $.template_effect(() => {
              $.set_attribute(line, "x1", $.get(drawing).left);
              $.set_attribute(line, "x2", $.get(drawing).right);
              $.set_attribute(line, "y1", $.get(tick).position);
              $.set_attribute(line, "y2", $.get(tick).position);
              $.set_attribute(line, "stroke", edge);
              $.set_attribute(text_1, "x", $.get(drawing).left - 8);
              $.set_attribute(text_1, "y", $.get(tick).position);
              $.set_attribute(text_1, "fill", mutedInk);
              $.set_text(text_2, $.get(tick).label);
            });
            $.append($$anchor4, fragment_3);
          });
          var node_2 = $.sibling(node_1);
          $.each(node_2, 17, () => $.get(drawing).xTicks, $.index, ($$anchor4, tick) => {
            var text_3 = root_2();
            var text_4 = $.only_child(text_3, true);
            $.template_effect(() => {
              $.set_attribute(text_3, "x", $.get(tick).position);
              $.set_attribute(text_3, "y", h() - 24);
              $.set_attribute(text_3, "fill", mutedInk);
              $.set_text(text_4, $.get(tick).label);
            });
            $.append($$anchor4, text_3);
          });
          var text_5 = $.sibling(node_2);
          $.set_attribute(text_5, "y", 16);
          var text_6 = $.only_child(text_5, true);
          var text_7 = $.sibling(text_5);
          var text_8 = $.only_child(text_7, true);
          var line_1 = $.sibling(text_7);
          var line_2 = $.sibling(line_1);
          var node_3 = $.sibling(line_2);
          $.each(node_3, 17, regions, $.index, ($$anchor4, region, i) => {
            var text_9 = root_3();
            $.set_attribute(text_9, "text-anchor", i % 2 === 0 ? "start" : "end");
            var text_10 = $.only_child(text_9, true);
            $.template_effect(() => {
              $.set_attribute(text_9, "x", i % 2 === 0 ? $.get(drawing).left + 8 : $.get(drawing).right - 8);
              $.set_attribute(text_9, "y", i < 2 ? $.get(drawing).top + 12 : $.get(drawing).bottom - 10);
              $.set_attribute(text_9, "fill", mutedInk);
              $.set_text(text_10, $.get(region));
            });
            $.append($$anchor4, text_9);
          });
          var node_4 = $.sibling(node_3);
          {
            var consequent = ($$anchor4) => {
              var path = root_4();
              $.template_effect(
                ($02) => {
                  $.set_attribute(path, "d", $02);
                  $.set_attribute(path, "stroke", mutedInk);
                  $.set_attribute(path, "stroke-width", strokeWidth());
                },
                [() => $.get(drawing).path($.get(model).line)]
              );
              $.append($$anchor4, path);
            };
            $.if(node_4, ($$render) => {
              if ($.get(model).line) $$render(consequent);
            });
          }
          var node_5 = $.sibling(node_4);
          {
            var consequent_1 = ($$anchor4) => {
              var path_1 = root_5();
              $.template_effect(
                ($02) => {
                  $.set_attribute(path_1, "d", $02);
                  $.set_attribute(path_1, "stroke", ink);
                  $.set_attribute(path_1, "stroke-width", strokeWidth());
                },
                [() => $.get(drawing).path($.get(model).frontier)]
              );
              $.append($$anchor4, path_1);
            };
            $.if(node_5, ($$render) => {
              if ($.get(model).frontier.length) $$render(consequent_1);
            });
          }
          var node_6 = $.sibling(node_5);
          $.each(node_6, 17, () => $.get(drawing).points, (p) => p.id, ($$anchor4, p) => {
            {
              let $02 = $.derived(() => `${$.get(p).label}: ${formatX($$props.data.find((item) => item.id === $.get(p).id).x)}, ${formatY($$props.data.find((item) => item.id === $.get(p).id).y)}`);
              let $1 = $.derived(() => interactive() ? select : void 0);
              Mark($$anchor4, {
                get id() {
                  return $.get(p).id;
                },
                get label() {
                  return $.get($02);
                },
                get selected() {
                  return selected();
                },
                get onselect() {
                  return $.get($1);
                },
                children: ($$anchor5, $$slotProps2) => {
                  var fragment_5 = root_6();
                  var circle = $.first_child(fragment_5);
                  var node_7 = $.sibling(circle);
                  {
                    var consequent_2 = ($$anchor6) => {
                      var text_11 = root_3();
                      var text_12 = $.only_child(text_11, true);
                      $.template_effect(() => {
                        $.set_attribute(text_11, "data-point-label", $.get(p).id);
                        $.set_attribute(text_11, "x", $.get(p).caption.x);
                        $.set_attribute(text_11, "y", $.get(p).caption.y);
                        $.set_attribute(text_11, "text-anchor", $.get(p).caption.anchor);
                        $.set_attribute(text_11, "fill", ink);
                        $.set_text(text_12, $.get(p).caption.text);
                      });
                      $.append($$anchor6, text_11);
                    };
                    $.if(node_7, ($$render) => {
                      if ($.get(p).caption) $$render(consequent_2);
                    });
                  }
                  $.template_effect(() => {
                    $.set_attribute(circle, "cx", $.get(p).x);
                    $.set_attribute(circle, "cy", $.get(p).y);
                    $.set_attribute(circle, "r", $.get(p).radius ?? 5);
                    $.set_attribute(circle, "fill", $.get(p).paint);
                    $.set_attribute(circle, "stroke", selected() === $.get(p).id ? ink : $.get(p).paint);
                    $.set_attribute(circle, "stroke-width", selected() === $.get(p).id ? 3 : strokeWidth());
                  });
                  $.append($$anchor5, fragment_5);
                },
                $$slots: { default: true }
              });
            }
          });
          $.template_effect(() => {
            $.set_attribute(text_5, "x", $.get(drawing).left);
            $.set_attribute(text_5, "fill", mutedInk);
            $.set_text(text_6, yLabel());
            $.set_attribute(text_7, "x", $.get(drawing).right);
            $.set_attribute(text_7, "y", h() - 5);
            $.set_attribute(text_7, "fill", mutedInk);
            $.set_text(text_8, xLabel());
            $.set_attribute(line_1, "x1", $.get(sx));
            $.set_attribute(line_1, "x2", $.get(sx));
            $.set_attribute(line_1, "y1", $.get(drawing).top);
            $.set_attribute(line_1, "y2", $.get(drawing).bottom);
            $.set_attribute(line_1, "stroke", edge);
            $.set_attribute(line_2, "x1", $.get(drawing).left);
            $.set_attribute(line_2, "x2", $.get(drawing).right);
            $.set_attribute(line_2, "y1", $.get(sy));
            $.set_attribute(line_2, "y2", $.get(sy));
            $.set_attribute(line_2, "stroke", edge);
          });
          $.append($$anchor3, fragment_2);
        },
        $$slots: { default: true }
      });
    };
    let $0 = $.derived(() => interactive() ? select : void 0);
    Frame($$anchor, {
      kind: "Quadrant",
      get label() {
        return label();
      },
      get description() {
        return $$props.description;
      },
      get width() {
        return $$props.width;
      },
      get height() {
        return $$props.height;
      },
      get size() {
        return size();
      },
      get selected() {
        return selected();
      },
      get detailHref() {
        return $$props.detailHref;
      },
      get rows() {
        return $.get(rows);
      },
      get onselect() {
        return $.get($0);
      },
      get class() {
        return className();
      },
      children,
      $$slots: { default: true }
    });
  }
  $.pop();
}
export {
  Quadrant as default
};
