import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import Frame from "./internal/VisualizationFrame.svelte-component.js";
import Mark from "./internal/VisualizationMark.svelte-component.js";
import {
  ink,
  mutedInk,
  seriesColor,
  number,
  short
} from "./visualization.js";
import Canvas from "./internal/ChartCanvas.svelte-component.js";
import { layoutSankey } from "./core/sankey-layout.js";
import { sankeyData } from "./sankey.js";
var root = $.from_svg(`<path fill="none"></path>`);
var root_1 = $.from_svg(`<rect></rect><text class="text-xs"> </text><text class="font-mono text-xs"> </text>`, 1);
var root_2 = $.from_html(`<!> <!>`, 1);
function Sankey($$anchor, $$props) {
  $.push($$props, true);
  let format = $.prop($$props, "format", 3, number), label = $.prop($$props, "label", 3, "Sankey"), size = $.prop($$props, "size", 3, "lg"), selected = $.prop($$props, "selected", 15, ""), interactive = $.prop($$props, "interactive", 3, true), className = $.prop($$props, "class", 3, "");
  function select(id) {
    selected(id);
    $$props.onselectedchange?.(id);
  }
  const flow = $.derived(() => sankeyData($$props.data));
  const rows = $.derived(() => $$props.data.links.map((l) => ({
    ...l,
    value: format()(l.value),
    description: `${$$props.data.nodes.find((n) => n.id === l.source)?.label} \u2192 ${$$props.data.nodes.find((n) => n.id === l.target)?.label}`
  })));
  {
    const children = ($$anchor2, $$arg0) => {
      let w = () => ($$arg0?.()).width;
      let h = () => ($$arg0?.()).height;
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
        get data() {
          return $.get(flow);
        },
        padding: { left: 100, right: 100, top: 24, bottom: 24 },
        children: ($$anchor3, $$slotProps) => {
          var fragment_2 = $.comment();
          var node_1 = $.first_child(fragment_2);
          {
            var consequent = ($$anchor4) => {
              const scene = $.derived(() => layoutSankey($.get(flow), w() - 200, h() - 48));
              var fragment_3 = root_2();
              var node_2 = $.first_child(fragment_3);
              $.each(node_2, 17, () => $.get(scene).links, $.index, ($$anchor5, link) => {
                const x0 = $.derived(() => $.get(link).source.x1);
                const x1 = $.derived(() => $.get(link).target.x0);
                const mid = $.derived(() => ($.get(x0) + $.get(x1)) / 2);
                {
                  let $02 = $.derived(() => `${$.get(link).label}: ${format()($.get(link).value)}`);
                  let $1 = $.derived(() => interactive() ? select : void 0);
                  Mark($$anchor5, {
                    get id() {
                      return $.get(link).id;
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
                    children: ($$anchor6, $$slotProps2) => {
                      var path = root();
                      $.template_effect(
                        ($03, $12) => {
                          $.set_attribute(path, "d", `M${$.get(x0)},${$.get(link).y0} C${$.get(mid)},${$.get(link).y0} ${$.get(mid)},${$.get(link).y1} ${$.get(x1)},${$.get(link).y1}`);
                          $.set_attribute(path, "stroke", $03);
                          $.set_attribute(path, "stroke-opacity", selected() === $.get(link).id ? 0.8 : 0.25);
                          $.set_attribute(path, "stroke-width", $12);
                        },
                        [
                          () => seriesColor($.get(link).series ?? $.get(link).source.series, $.get(link).color ?? ($.get(link).series === void 0 ? $.get(link).source.color : void 0)),
                          () => Math.max(1, $.get(link).width)
                        ]
                      );
                      $.append($$anchor6, path);
                    },
                    $$slots: { default: true }
                  });
                }
              });
              var node_3 = $.sibling(node_2, 2);
              $.each(node_3, 17, () => $.get(scene).nodes, $.index, ($$anchor5, node) => {
                {
                  let $02 = $.derived(() => `${$.get(node).label}: ${format()($.get(node).value)}`);
                  let $1 = $.derived(() => interactive() ? select : void 0);
                  Mark($$anchor5, {
                    get id() {
                      return $.get(node).id;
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
                    children: ($$anchor6, $$slotProps2) => {
                      var fragment_6 = root_1();
                      var rect = $.first_child(fragment_6);
                      $.set_attribute(rect, "rx", 2);
                      var text = $.sibling(rect);
                      var text_1 = $.only_child(text, true);
                      var text_2 = $.sibling(text);
                      var text_3 = $.only_child(text_2, true);
                      $.template_effect(
                        ($03, $12, $2) => {
                          $.set_attribute(rect, "x", $.get(node).x0);
                          $.set_attribute(rect, "y", $.get(node).y0);
                          $.set_attribute(rect, "width", $.get(node).x1 - $.get(node).x0);
                          $.set_attribute(rect, "height", $.get(node).y1 - $.get(node).y0);
                          $.set_attribute(rect, "fill", $03);
                          $.set_attribute(text, "x", $.get(node).x0 < 1 ? $.get(node).x0 - 10 : $.get(node).x1 + 10);
                          $.set_attribute(text, "y", ($.get(node).y0 + $.get(node).y1) / 2 - 3);
                          $.set_attribute(text, "text-anchor", $.get(node).x0 < 1 ? "end" : "start");
                          $.set_attribute(text, "fill", ink);
                          $.set_text(text_1, $12);
                          $.set_attribute(text_2, "x", $.get(node).x0 < 1 ? $.get(node).x0 - 10 : $.get(node).x1 + 10);
                          $.set_attribute(text_2, "y", ($.get(node).y0 + $.get(node).y1) / 2 + 13);
                          $.set_attribute(text_2, "text-anchor", $.get(node).x0 < 1 ? "end" : "start");
                          $.set_attribute(text_2, "fill", mutedInk);
                          $.set_text(text_3, $2);
                        },
                        [
                          () => seriesColor($.get(node).series, $.get(node).color),
                          () => short($.get(node).label, 15),
                          () => format()($.get(node).value)
                        ]
                      );
                      $.append($$anchor6, fragment_6);
                    },
                    $$slots: { default: true }
                  });
                }
              });
              $.append($$anchor4, fragment_3);
            };
            $.if(node_1, ($$render) => {
              if ($.get(flow).links.length) $$render(consequent);
            });
          }
          $.append($$anchor3, fragment_2);
        },
        $$slots: { default: true }
      });
    };
    let $0 = $.derived(() => interactive() ? select : void 0);
    Frame($$anchor, {
      kind: "Sankey",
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
  Sankey as default
};
