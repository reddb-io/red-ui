import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import Frame from "./internal/VisualizationFrame.svelte-component.js";
import Mark from "./internal/VisualizationMark.svelte-component.js";
import {
  edge,
  mutedInk,
  seriesColor,
  tint,
  short
} from "./visualization.js";
import Canvas from "./internal/ChartCanvas.svelte-component.js";
import { radarData, radarPoint, radarFraction } from "./radar.js";
var root = $.from_svg(`<polygon fill="none"></polygon>`);
var root_1 = $.from_svg(`<line></line><text dominant-baseline="middle" class="text-xs"> </text>`, 1);
var root_2 = $.from_svg(`<circle></circle>`);
var root_3 = $.from_svg(`<path></path><!>`, 1);
var root_4 = $.from_svg(`<!><!><!>`, 1);
function Radar($$anchor, $$props) {
  $.push($$props, true);
  let label = $.prop($$props, "label", 3, "Radar"), size = $.prop($$props, "size", 3, "lg"), selected = $.prop($$props, "selected", 15, ""), interactive = $.prop($$props, "interactive", 3, true), className = $.prop($$props, "class", 3, "");
  function select(id) {
    selected(id);
    $$props.onselectedchange?.(id);
  }
  const series = $.derived(() => radarData($$props.axes, $$props.data));
  const rows = $.derived(() => $.get(series).map((s) => ({
    ...s,
    value: $$props.axes.map((a) => `${a.label}: ${s.values[a.id] ?? "unavailable"}`).join(" \xB7 ")
  })));
  {
    const children = ($$anchor2, $$arg0) => {
      let w = () => ($$arg0?.()).width;
      let h = () => ($$arg0?.()).height;
      const cx = $.derived(() => w() / 2);
      const cy = $.derived(() => h() / 2);
      const radius = $.derived(() => Math.max(20, Math.min(w() / 2 - 130, h() / 2 - 40)));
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
          var fragment_2 = root_4();
          var node = $.first_child(fragment_2);
          $.each(node, 16, () => [0.25, 0.5, 0.75, 1], $.index, ($$anchor4, fraction) => {
            var polygon = root();
            $.template_effect(
              ($02) => {
                $.set_attribute(polygon, "points", $02);
                $.set_attribute(polygon, "stroke", edge);
              },
              [
                () => $$props.axes.map((_, i) => {
                  const p = radarPoint(i, $$props.axes.length, fraction, $.get(cx), $.get(cy), $.get(radius));
                  return `${p.x},${p.y}`;
                }).join(" ")
              ]
            );
            $.append($$anchor4, polygon);
          });
          var node_1 = $.sibling(node);
          $.each(node_1, 17, () => $$props.axes, $.index, ($$anchor4, axis, i) => {
            const p = $.derived(() => radarPoint(i, $$props.axes.length, 1, $.get(cx), $.get(cy), $.get(radius)));
            const l = $.derived(() => radarPoint(i, $$props.axes.length, 1.15, $.get(cx), $.get(cy), $.get(radius)));
            var fragment_3 = root_1();
            var line = $.first_child(fragment_3);
            var text = $.sibling(line);
            var text_1 = $.only_child(text, true);
            $.template_effect(
              ($02, $1) => {
                $.set_attribute(line, "x1", $.get(cx));
                $.set_attribute(line, "y1", $.get(cy));
                $.set_attribute(line, "x2", $.get(p).x);
                $.set_attribute(line, "y2", $.get(p).y);
                $.set_attribute(line, "stroke", edge);
                $.set_attribute(text, "x", $.get(l).x);
                $.set_attribute(text, "y", $.get(l).y);
                $.set_attribute(text, "text-anchor", $02);
                $.set_attribute(text, "fill", mutedInk);
                $.set_text(text_1, $1);
              },
              [
                () => Math.abs($.get(l).x - $.get(cx)) < 1 ? "middle" : $.get(l).x > $.get(cx) ? "start" : "end",
                () => short($.get(axis).label, 22)
              ]
            );
            $.append($$anchor4, fragment_3);
          });
          var node_2 = $.sibling(node_1);
          $.each(node_2, 17, () => $.get(series), (s) => s.id, ($$anchor4, s) => {
            const complete = $.derived(() => $$props.axes.every((a) => $.get(s).values[a.id] != null));
            const path = $.derived(() => $$props.axes.map((a, i) => {
              const v = $.get(s).values[a.id];
              if (v == null) return "";
              const p = radarPoint(i, $$props.axes.length, radarFraction(v, a), $.get(cx), $.get(cy), $.get(radius));
              return `${i === 0 || $.get(s).values[$$props.axes[i - 1].id] == null ? "M" : "L"}${p.x},${p.y}`;
            }).join(" ") + ($.get(complete) ? " Z" : ""));
            {
              let $02 = $.derived(() => $.get(rows).find((r) => r.id === $.get(s).id).value);
              let $1 = $.derived(() => interactive() ? select : void 0);
              Mark($$anchor4, {
                get id() {
                  return $.get(s).id;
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
                  var fragment_5 = root_3();
                  var path_1 = $.first_child(fragment_5);
                  var node_3 = $.sibling(path_1);
                  $.each(node_3, 17, () => $$props.axes, $.index, ($$anchor6, a, i) => {
                    var fragment_6 = $.comment();
                    var node_4 = $.first_child(fragment_6);
                    {
                      var consequent = ($$anchor7) => {
                        const p = $.derived(() => radarPoint(i, $$props.axes.length, radarFraction($.get(s).values[$.get(a).id], $.get(a)), $.get(cx), $.get(cy), $.get(radius)));
                        var circle = root_2();
                        $.set_attribute(circle, "r", 3);
                        $.template_effect(
                          ($03) => {
                            $.set_attribute(circle, "cx", $.get(p).x);
                            $.set_attribute(circle, "cy", $.get(p).y);
                            $.set_attribute(circle, "fill", $03);
                          },
                          [() => seriesColor($.get(s).series, $.get(s).color)]
                        );
                        $.append($$anchor7, circle);
                      };
                      $.if(node_4, ($$render) => {
                        if ($.get(s).values[$.get(a).id] != null) $$render(consequent);
                      });
                    }
                    $.append($$anchor6, fragment_6);
                  });
                  $.template_effect(
                    ($03, $12) => {
                      $.set_attribute(path_1, "d", $.get(path));
                      $.set_attribute(path_1, "fill", $03);
                      $.set_attribute(path_1, "fill-opacity", $.get(complete) ? 0.5 : 0);
                      $.set_attribute(path_1, "stroke", $12);
                      $.set_attribute(path_1, "stroke-width", selected() === $.get(s).id ? 3 : 1.5);
                    },
                    [
                      () => $.get(complete) ? tint(seriesColor($.get(s).series, $.get(s).color), 12) : "none",
                      () => seriesColor($.get(s).series, $.get(s).color)
                    ]
                  );
                  $.append($$anchor5, fragment_5);
                },
                $$slots: { default: true }
              });
            }
          });
          $.append($$anchor3, fragment_2);
        },
        $$slots: { default: true }
      });
    };
    let $0 = $.derived(() => interactive() ? select : void 0);
    Frame($$anchor, {
      kind: "Radar",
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
      get legend() {
        return $.get(series);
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
  Radar as default
};
