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
import { matrixData } from "./matrix-heatmap.js";
import { domain, project } from "./visualization.js";
var root = $.from_svg(`<text text-anchor="middle" class="font-mono text-xs"> </text>`);
var root_1 = $.from_svg(`<rect></rect><text text-anchor="middle" dominant-baseline="middle" class="font-mono text-xs"> </text>`, 1);
var root_2 = $.from_svg(`<text text-anchor="end" dominant-baseline="middle" class="font-mono text-xs"> </text><!>`, 1);
var root_3 = $.from_svg(`<!><!><text class="text-xs"> </text>`, 1);
function MatrixHeatmap($$anchor, $$props) {
  $.push($$props, true);
  let format = $.prop($$props, "format", 3, number), label = $.prop($$props, "label", 3, "MatrixHeatmap"), size = $.prop($$props, "size", 3, "lg"), selected = $.prop($$props, "selected", 15, ""), interactive = $.prop($$props, "interactive", 3, true), className = $.prop($$props, "class", 3, "");
  function select(id) {
    selected(id);
    $$props.onselectedchange?.(id);
  }
  const cells = $.derived(() => matrixData($$props.rowAxis, $$props.columnAxis, $$props.data));
  const scale = $.derived(() => domain(
    [
      0,
      ...$.get(cells).flatMap((c) => c.value === null ? [] : [c.value])
    ],
    $$props.valueDomain
  ));
  const rows = $.derived(() => $.get(cells).map((c) => ({
    ...c,
    value: c.value === null ? "Unavailable" : format()(c.value)
  })));
  {
    const children = ($$anchor2, $$arg0) => {
      let w = () => ($$arg0?.()).width;
      let h = () => ($$arg0?.()).height;
      const left = $.derived(() => Math.min(w() * 0.24, Math.max(64, ...$$props.rowAxis.map((r) => r.label.length * 7 + 12))));
      const cw = $.derived(() => (w() - $.get(left) - 8) / Math.max(1, $$props.columnAxis.length));
      const ch = $.derived(() => (h() - 54) / Math.max(1, $$props.rowAxis.length));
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
          $.each(node, 17, () => $$props.columnAxis, $.index, ($$anchor4, column, i) => {
            var text = root();
            $.set_attribute(text, "y", 18);
            var text_1 = $.only_child(text, true);
            $.template_effect(
              ($02) => {
                $.set_attribute(text, "x", $.get(left) + (i + 0.5) * $.get(cw));
                $.set_attribute(text, "fill", mutedInk);
                $.set_text(text_1, $02);
              },
              [
                () => short($.get(column).label, Math.max(4, Math.floor($.get(cw) / 7)))
              ]
            );
            $.append($$anchor4, text);
          });
          var node_1 = $.sibling(node);
          $.each(node_1, 17, () => $$props.rowAxis, $.index, ($$anchor4, row, i) => {
            var fragment_3 = root_2();
            var text_2 = $.first_child(fragment_3);
            var text_3 = $.only_child(text_2, true);
            var node_2 = $.sibling(text_2);
            $.each(node_2, 17, () => $$props.columnAxis, $.index, ($$anchor5, column, j) => {
              const cell = $.derived(() => $.get(cells).find((c) => c.row === $.get(row).id && c.column === $.get(column).id));
              const intensity = $.derived(() => $.get(cell)?.value == null ? 0 : Math.max(0, Math.min(1, project($.get(cell).value, $.get(scale), 0, 1))));
              {
                let $02 = $.derived(() => $.get(cell)?.id ?? JSON.stringify([$.get(row).id, $.get(column).id]));
                let $1 = $.derived(() => `${$.get(row).label} / ${$.get(column).label}: ${$.get(cell)?.value == null ? "Unavailable" : format()($.get(cell).value)}`);
                let $2 = $.derived(() => interactive() && $.get(cell) ? select : void 0);
                Mark($$anchor5, {
                  get id() {
                    return $.get($02);
                  },
                  get label() {
                    return $.get($1);
                  },
                  get selected() {
                    return selected();
                  },
                  get onselect() {
                    return $.get($2);
                  },
                  children: ($$anchor6, $$slotProps2) => {
                    var fragment_5 = root_1();
                    var rect = $.first_child(fragment_5);
                    var text_4 = $.sibling(rect);
                    var text_5 = $.only_child(text_4, true);
                    $.template_effect(
                      ($03, $12, $22, $3) => {
                        $.set_attribute(rect, "x", $.get(left) + j * $.get(cw) + 2);
                        $.set_attribute(rect, "y", 32 + i * $.get(ch) + 2);
                        $.set_attribute(rect, "width", $03);
                        $.set_attribute(rect, "height", $12);
                        $.set_attribute(rect, "fill", $22);
                        $.set_attribute(rect, "stroke", selected() === $.get(cell)?.id ? ink : edge);
                        $.set_attribute(rect, "stroke-dasharray", $.get(cell)?.value == null ? "3 3" : void 0);
                        $.set_attribute(text_4, "x", $.get(left) + (j + 0.5) * $.get(cw));
                        $.set_attribute(text_4, "y", 32 + (i + 0.5) * $.get(ch));
                        $.set_attribute(text_4, "fill", ink);
                        $.set_text(text_5, $3);
                      },
                      [
                        () => Math.max(0, $.get(cw) - 4),
                        () => Math.max(0, $.get(ch) - 4),
                        () => $.get(cell)?.value == null ? "none" : tint(seriesColor($.get(cell).series, $.get(cell).color), 8 + $.get(intensity) * 48),
                        () => $.get(cell)?.value == null ? "\u2014" : format()($.get(cell).value)
                      ]
                    );
                    $.append($$anchor6, fragment_5);
                  },
                  $$slots: { default: true }
                });
              }
            });
            $.template_effect(
              ($02) => {
                $.set_attribute(text_2, "x", $.get(left) - 12);
                $.set_attribute(text_2, "y", 32 + (i + 0.5) * $.get(ch));
                $.set_attribute(text_2, "fill", mutedInk);
                $.set_text(text_3, $02);
              },
              [() => short($.get(row).label, 24)]
            );
            $.append($$anchor4, fragment_3);
          });
          var text_6 = $.sibling(node_1);
          var text_7 = $.only_child(text_6);
          $.template_effect(
            ($02, $1) => {
              $.set_attribute(text_6, "x", $.get(left));
              $.set_attribute(text_6, "y", h() - 4);
              $.set_attribute(text_6, "fill", mutedInk);
              $.set_text(text_7, `${$02 ?? ""} \u2192 ${$1 ?? ""} \xB7 intensity`);
            },
            [
              () => format()($.get(scale)[0]),
              () => format()($.get(scale)[1])
            ]
          );
          $.append($$anchor3, fragment_2);
        },
        $$slots: { default: true }
      });
    };
    let $0 = $.derived(() => interactive() ? select : void 0);
    Frame($$anchor, {
      kind: "MatrixHeatmap",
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
  MatrixHeatmap as default
};
