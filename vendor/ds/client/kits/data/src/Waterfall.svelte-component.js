import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import Frame from "./internal/VisualizationFrame.svelte-component.js";
import Mark from "./internal/VisualizationMark.svelte-component.js";
import {
  edge,
  ink,
  mutedInk,
  seriesColor,
  tint,
  number,
  short
} from "./visualization.js";
import Canvas from "./internal/ChartCanvas.svelte-component.js";
import { waterfallSteps } from "./waterfall.js";
import { domain, project, ticks } from "./visualization.js";
var root = $.from_svg(`<line></line><text text-anchor="end" dominant-baseline="middle" class="font-mono text-xs"> </text>`, 1);
var root_1 = $.from_svg(`<rect></rect><text text-anchor="middle" class="font-mono text-xs"> </text><text text-anchor="middle" class="text-xs"> </text>`, 1);
var root_2 = $.from_svg(`<line></line>`);
var root_3 = $.from_svg(`<!><!>`, 1);
function Waterfall($$anchor, $$props) {
  $.push($$props, true);
  let format = $.prop($$props, "format", 3, number), label = $.prop($$props, "label", 3, "Waterfall"), size = $.prop($$props, "size", 3, "lg"), selected = $.prop($$props, "selected", 15, ""), interactive = $.prop($$props, "interactive", 3, true), className = $.prop($$props, "class", 3, "");
  function select(id) {
    selected(id);
    $$props.onselectedchange?.(id);
  }
  const steps = $.derived(() => waterfallSteps($$props.data));
  const yd = $.derived(() => domain([0, ...$.get(steps).flatMap((s) => [s.start, s.end])]));
  const rows = $.derived(() => $.get(steps).map((s) => ({
    ...s,
    value: format()(s.amount),
    description: `${s.kind} \xB7 balance ${format()(s.end)}`
  })));
  {
    const children = ($$anchor2, $$arg0) => {
      let w = () => ($$arg0?.()).width;
      let h = () => ($$arg0?.()).height;
      const left = $.derived(() => Math.min(w() * 0.2, Math.max(44, ...ticks($.get(yd)).map((v) => format()(v).length * 7 + 12))));
      const bottom = $.derived(() => h() - 50);
      const band = $.derived(() => (w() - $.get(left) - 12) / Math.max(1, $.get(steps).length));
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
          var fragment_2 = root_3();
          var node = $.first_child(fragment_2);
          $.each(node, 17, () => ticks($.get(yd)), $.index, ($$anchor4, tick) => {
            const y = $.derived(() => project($.get(tick), $.get(yd), $.get(bottom), 28));
            var fragment_3 = root();
            var line = $.first_child(fragment_3);
            var text = $.sibling(line);
            var text_1 = $.only_child(text, true);
            $.template_effect(
              ($02) => {
                $.set_attribute(line, "x1", $.get(left));
                $.set_attribute(line, "x2", w() - 12);
                $.set_attribute(line, "y1", $.get(y));
                $.set_attribute(line, "y2", $.get(y));
                $.set_attribute(line, "stroke", edge);
                $.set_attribute(text, "x", $.get(left) - 8);
                $.set_attribute(text, "y", $.get(y));
                $.set_attribute(text, "fill", mutedInk);
                $.set_text(text_1, $02);
              },
              [() => format()($.get(tick))]
            );
            $.append($$anchor4, fragment_3);
          });
          var node_1 = $.sibling(node);
          $.each(node_1, 17, () => $.get(steps), $.index, ($$anchor4, step, i) => {
            const x = $.derived(() => $.get(left) + i * $.get(band) + $.get(band) * 0.13);
            const y1 = $.derived(() => project($.get(step).start, $.get(yd), $.get(bottom), 28));
            const y2 = $.derived(() => project($.get(step).end, $.get(yd), $.get(bottom), 28));
            var fragment_4 = root_3();
            var node_2 = $.first_child(fragment_4);
            {
              let $02 = $.derived(() => `${$.get(step).label}: ${format()($.get(step).amount)}, balance ${format()($.get(step).end)}`);
              let $1 = $.derived(() => interactive() ? select : void 0);
              Mark(node_2, {
                get id() {
                  return $.get(step).id;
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
                  var fragment_5 = root_1();
                  var rect = $.first_child(fragment_5);
                  var text_2 = $.sibling(rect);
                  var text_3 = $.only_child(text_2);
                  var text_4 = $.sibling(text_2);
                  var text_5 = $.only_child(text_4, true);
                  $.template_effect(
                    ($03, $12, $2, $3, $4, $5, $6) => {
                      $.set_attribute(rect, "x", $.get(x));
                      $.set_attribute(rect, "y", $03);
                      $.set_attribute(rect, "width", $.get(band) * 0.74);
                      $.set_attribute(rect, "height", $12);
                      $.set_attribute(rect, "fill", $2);
                      $.set_attribute(rect, "stroke", $3);
                      $.set_attribute(rect, "stroke-width", selected() === $.get(step).id ? 2.5 : 1.5);
                      $.set_attribute(text_2, "x", $.get(x) + $.get(band) * 0.37);
                      $.set_attribute(text_2, "y", $4);
                      $.set_attribute(text_2, "fill", ink);
                      $.set_text(text_3, `${$.get(step).kind === "delta" && $.get(step).amount > 0 ? "+" : ""}${$5 ?? ""}`);
                      $.set_attribute(text_4, "x", $.get(x) + $.get(band) * 0.37);
                      $.set_attribute(text_4, "y", $.get(bottom) + 20);
                      $.set_attribute(text_4, "fill", mutedInk);
                      $.set_text(text_5, $6);
                    },
                    [
                      () => Math.min($.get(y1), $.get(y2)),
                      () => Math.max(1, Math.abs($.get(y2) - $.get(y1))),
                      () => $.get(step).kind !== "delta" ? tint(seriesColor($.get(step).series, $.get(step).color), 30) : $.get(step).amount < 0 ? "var(--reddb-color-background)" : tint(seriesColor($.get(step).series, $.get(step).color), 14),
                      () => selected() === $.get(step).id ? ink : seriesColor($.get(step).series, $.get(step).color),
                      () => Math.min($.get(y1), $.get(y2)) - 8,
                      () => format()($.get(step).amount),
                      () => short($.get(step).label, Math.max(5, Math.floor($.get(band) / 7)))
                    ]
                  );
                  $.append($$anchor5, fragment_5);
                },
                $$slots: { default: true }
              });
            }
            var node_3 = $.sibling(node_2);
            {
              var consequent = ($$anchor5) => {
                var line_1 = root_2();
                $.template_effect(() => {
                  $.set_attribute(line_1, "x1", $.get(x) + $.get(band) * 0.74);
                  $.set_attribute(line_1, "x2", $.get(x) + $.get(band));
                  $.set_attribute(line_1, "y1", $.get(y2));
                  $.set_attribute(line_1, "y2", $.get(y2));
                  $.set_attribute(line_1, "stroke", mutedInk);
                });
                $.append($$anchor5, line_1);
              };
              $.if(node_3, ($$render) => {
                if (i < $.get(steps).length - 1) $$render(consequent);
              });
            }
            $.append($$anchor4, fragment_4);
          });
          $.append($$anchor3, fragment_2);
        },
        $$slots: { default: true }
      });
    };
    let $0 = $.derived(() => interactive() ? select : void 0);
    Frame($$anchor, {
      kind: "Waterfall",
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
  Waterfall as default
};
