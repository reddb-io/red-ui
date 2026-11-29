import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import Frame from "./internal/VisualizationFrame.svelte-component.js";
import Mark from "./internal/VisualizationMark.svelte-component.js";
import {
  edge,
  ink,
  mutedInk,
  surface,
  seriesColor,
  short
} from "./visualization.js";
import { sequenceData } from "./sequence-diagram.js";
var root = $.from_svg(`<rect></rect><text text-anchor="middle" class="text-xs font-medium"> </text><line stroke-dasharray="4 4"></line>`, 1);
var root_1 = $.from_svg(`<path fill="none"></path>`);
var root_2 = $.from_svg(`<line></line>`);
var root_3 = $.from_svg(`<!><path></path><text class="text-xs"> </text>`, 1);
var root_4 = $.from_svg(`<svg xmlns="http://www.w3.org/2000/svg" role="group"><title> </title><!><!></svg>`);
function SequenceDiagram($$anchor, $$props) {
  $.push($$props, true);
  let label = $.prop($$props, "label", 3, "SequenceDiagram"), size = $.prop($$props, "size", 3, "lg"), selected = $.prop($$props, "selected", 15, ""), interactive = $.prop($$props, "interactive", 3, true), className = $.prop($$props, "class", 3, "");
  function select(id) {
    selected(id);
    $$props.onselectedchange?.(id);
  }
  const sequence = $.derived(() => sequenceData($$props.data));
  const rows = $.derived(() => $.get(sequence).messages.map((m) => ({
    ...m,
    value: `${m.source} \u2192 ${m.target}`,
    description: m.kind ?? "call"
  })));
  {
    const children = ($$anchor2, $$arg0) => {
      let w = () => ($$arg0?.()).width;
      let h = () => ($$arg0?.()).height;
      const band = $.derived(() => w() / Math.max(1, $.get(sequence).participants.length));
      const step = $.derived(() => (h() - 90) / Math.max(1, $.get(sequence).messages.length));
      var svg = root_4();
      var title = $.child(svg);
      var text = $.only_child(title, true);
      var node = $.sibling(title);
      $.each(node, 17, () => $.get(sequence).participants, $.index, ($$anchor3, p, i) => {
        const x = $.derived(() => (i + 0.5) * $.get(band));
        var fragment_1 = root();
        var rect = $.first_child(fragment_1);
        $.set_attribute(rect, "y", 8);
        $.set_attribute(rect, "height", 34);
        $.set_attribute(rect, "rx", 4);
        var text_1 = $.sibling(rect);
        $.set_attribute(text_1, "y", 30);
        var text_2 = $.only_child(text_1, true);
        var line = $.sibling(text_1);
        $.set_attribute(line, "y1", 42);
        $.template_effect(
          ($02) => {
            $.set_attribute(rect, "x", $.get(x) - $.get(band) * 0.4);
            $.set_attribute(rect, "width", $.get(band) * 0.8);
            $.set_attribute(rect, "fill", surface);
            $.set_attribute(rect, "stroke", edge);
            $.set_attribute(text_1, "x", $.get(x));
            $.set_attribute(text_1, "fill", ink);
            $.set_text(text_2, $02);
            $.set_attribute(line, "x1", $.get(x));
            $.set_attribute(line, "x2", $.get(x));
            $.set_attribute(line, "y2", h() - 8);
            $.set_attribute(line, "stroke", edge);
          },
          [() => short($.get(p).label, Math.floor($.get(band) / 8))]
        );
        $.append($$anchor3, fragment_1);
      });
      var node_1 = $.sibling(node);
      $.each(node_1, 19, () => $.get(sequence).messages, (m) => m.id, ($$anchor3, m, i) => {
        const sx = $.derived(() => ($.get(sequence).participants.findIndex((p) => p.id === $.get(m).source) + 0.5) * $.get(band));
        const tx = $.derived(() => ($.get(sequence).participants.findIndex((p) => p.id === $.get(m).target) + 0.5) * $.get(band));
        const y = $.derived(() => 76 + $.get(i) * $.get(step));
        const sign = $.derived(() => $.get(tx) >= $.get(sx) ? 1 : -1);
        {
          let $02 = $.derived(() => `${$.get(m).label}: ${$.get(m).source} \u2192 ${$.get(m).target}`);
          let $1 = $.derived(() => interactive() ? select : void 0);
          Mark($$anchor3, {
            get id() {
              return $.get(m).id;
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
            children: ($$anchor4, $$slotProps) => {
              var fragment_3 = root_3();
              var node_2 = $.first_child(fragment_3);
              {
                var consequent = ($$anchor5) => {
                  var path = root_1();
                  $.template_effect(
                    ($03) => {
                      $.set_attribute(path, "d", `M${$.get(sx)},${$.get(y)} h32 v16 h-32`);
                      $.set_attribute(path, "stroke", $03);
                    },
                    [() => seriesColor($.get(m).series, $.get(m).color)]
                  );
                  $.append($$anchor5, path);
                };
                var alternate = ($$anchor5) => {
                  var line_1 = root_2();
                  $.template_effect(
                    ($03) => {
                      $.set_attribute(line_1, "x1", $.get(sx));
                      $.set_attribute(line_1, "x2", $.get(tx));
                      $.set_attribute(line_1, "y1", $.get(y));
                      $.set_attribute(line_1, "y2", $.get(y));
                      $.set_attribute(line_1, "stroke", $03);
                      $.set_attribute(line_1, "stroke-width", selected() === $.get(m).id ? 2.5 : 1.5);
                      $.set_attribute(line_1, "stroke-dasharray", $.get(m).kind === "return" ? "5 4" : void 0);
                    },
                    [() => seriesColor($.get(m).series, $.get(m).color)]
                  );
                  $.append($$anchor5, line_1);
                };
                $.if(node_2, ($$render) => {
                  if ($.get(sx) === $.get(tx)) $$render(consequent);
                  else $$render(alternate, -1);
                });
              }
              var path_1 = $.sibling(node_2);
              var text_3 = $.sibling(path_1);
              var text_4 = $.only_child(text_3, true);
              $.template_effect(
                ($03, $12, $2) => {
                  $.set_attribute(path_1, "d", `M${$.get(tx) - $.get(sign) * 7},${$.get(y) - 4} L${$.get(tx)},${$.get(y)} L${$.get(tx) - $.get(sign) * 7},${$.get(y) + 4}`);
                  $.set_attribute(path_1, "fill", $03);
                  $.set_attribute(path_1, "stroke", $12);
                  $.set_attribute(text_3, "x", ($.get(sx) + $.get(tx)) / 2 + ($.get(sx) === $.get(tx) ? 38 : 0));
                  $.set_attribute(text_3, "y", $.get(y) - 9);
                  $.set_attribute(text_3, "text-anchor", $.get(sx) === $.get(tx) ? "start" : "middle");
                  $.set_attribute(text_3, "fill", selected() === $.get(m).id ? ink : mutedInk);
                  $.set_text(text_4, $2);
                },
                [
                  () => $.get(m).kind === "async" ? "none" : seriesColor($.get(m).series, $.get(m).color),
                  () => seriesColor($.get(m).series, $.get(m).color),
                  () => short($.get(m).label, Math.max(12, Math.floor(Math.abs($.get(tx) - $.get(sx)) / 7)))
                ]
              );
              $.append($$anchor4, fragment_3);
            },
            $$slots: { default: true }
          });
        }
      });
      $.reset(svg);
      $.template_effect(() => {
        $.set_attribute(svg, "width", w());
        $.set_attribute(svg, "height", h());
        $.set_attribute(svg, "viewBox", `0 0 ${w()} ${h()}`);
        $.set_attribute(svg, "aria-label", label());
        $.set_text(text, label());
      });
      $.append($$anchor2, svg);
    };
    let $0 = $.derived(() => interactive() ? select : void 0);
    Frame($$anchor, {
      kind: "SequenceDiagram",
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
  SequenceDiagram as default
};
