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
import { Treemap as TreemapLayout } from "layerchart/svg";
import { hierarchy } from "d3-hierarchy";
import { treemapNodes } from "./treemap.js";
var root_1 = $.from_svg(`<text class="text-xs"> </text>`);
var root_2 = $.from_svg(`<text class="font-mono text-xs"> </text>`);
var root_3 = $.from_svg(`<rect></rect><!><!>`, 1);
function Treemap($$anchor, $$props) {
  $.push($$props, true);
  let format = $.prop($$props, "format", 3, number), label = $.prop($$props, "label", 3, "Treemap"), size = $.prop($$props, "size", 3, "lg"), selected = $.prop($$props, "selected", 15, ""), interactive = $.prop($$props, "interactive", 3, true), className = $.prop($$props, "class", 3, "");
  function select(id) {
    selected(id);
    $$props.onselectedchange?.(id);
  }
  const all = $.derived(() => treemapNodes($$props.data));
  const root = $.derived(() => $.get(all).find((n) => n.id === $$props.rootId) ?? $.get(all)[0]);
  const tree = $.derived(() => hierarchy($.get(root), (d) => d.children).sum((d) => d.children?.length ? 0 : d.value ?? 0).sort((a, b) => (b.value ?? 0) - (a.value ?? 0) || a.data.id.localeCompare(b.data.id)));
  const rows = $.derived(() => $.get(tree).descendants().map((n) => ({ ...n.data, value: format()(n.value ?? 0) })));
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
        children: ($$anchor3, $$slotProps) => {
          var fragment_2 = $.comment();
          var node_1 = $.first_child(fragment_2);
          {
            var consequent_2 = ($$anchor4) => {
              {
                const children2 = ($$anchor5, $$arg02) => {
                  let nodes = () => ($$arg02?.()).nodes;
                  var fragment_4 = $.comment();
                  var node_2 = $.first_child(fragment_4);
                  $.each(node_2, 17, () => nodes().filter((n) => n.depth > 0 || !n.children), (node) => node.data.id, ($$anchor6, node) => {
                    const nw = $.derived(() => $.get(node).x1 - $.get(node).x0);
                    const nh = $.derived(() => $.get(node).y1 - $.get(node).y0);
                    const color = $.derived(() => seriesColor($.get(node).data.series, $.get(node).data.color));
                    {
                      let $02 = $.derived(() => `${$.get(node).data.label}: ${format()($.get(node).value ?? 0)}`);
                      let $1 = $.derived(() => interactive() ? select : void 0);
                      Mark($$anchor6, {
                        get id() {
                          return $.get(node).data.id;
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
                        children: ($$anchor7, $$slotProps2) => {
                          var fragment_6 = root_3();
                          var rect = $.first_child(fragment_6);
                          var node_3 = $.sibling(rect);
                          {
                            var consequent = ($$anchor8) => {
                              var text = root_1();
                              var text_1 = $.only_child(text, true);
                              $.template_effect(
                                ($03) => {
                                  $.set_attribute(text, "x", $.get(node).x0 + 8);
                                  $.set_attribute(text, "y", $.get(node).y0 + 18);
                                  $.set_attribute(text, "fill", ink);
                                  $.set_text(text_1, $03);
                                },
                                [
                                  () => short($.get(node).data.label, Math.floor(($.get(nw) - 16) / 7))
                                ]
                              );
                              $.append($$anchor8, text);
                            };
                            $.if(node_3, ($$render) => {
                              if ($.get(nw) > 65 && $.get(nh) > 25) $$render(consequent);
                            });
                          }
                          var node_4 = $.sibling(node_3);
                          {
                            var consequent_1 = ($$anchor8) => {
                              var text_2 = root_2();
                              var text_3 = $.only_child(text_2, true);
                              $.template_effect(
                                ($03) => {
                                  $.set_attribute(text_2, "x", $.get(node).x0 + 8);
                                  $.set_attribute(text_2, "y", $.get(node).y0 + 38);
                                  $.set_attribute(text_2, "fill", mutedInk);
                                  $.set_text(text_3, $03);
                                },
                                [() => format()($.get(node).value ?? 0)]
                              );
                              $.append($$anchor8, text_2);
                            };
                            $.if(node_4, ($$render) => {
                              if (!$.get(node).children && $.get(nw) > 80 && $.get(nh) > 55) $$render(consequent_1);
                            });
                          }
                          $.template_effect(
                            ($03) => {
                              $.set_attribute(rect, "x", $.get(node).x0);
                              $.set_attribute(rect, "y", $.get(node).y0);
                              $.set_attribute(rect, "width", $.get(nw));
                              $.set_attribute(rect, "height", $.get(nh));
                              $.set_attribute(rect, "fill", $03);
                              $.set_attribute(rect, "stroke", selected() === $.get(node).data.id ? ink : edge);
                              $.set_attribute(rect, "stroke-width", selected() === $.get(node).data.id ? 2 : 1);
                            },
                            [
                              () => $.get(node).children ? "none" : tint($.get(color), selected() === $.get(node).data.id ? 36 : 14)
                            ]
                          );
                          $.append($$anchor7, fragment_6);
                        },
                        $$slots: { default: true }
                      });
                    }
                  });
                  $.append($$anchor5, fragment_4);
                };
                TreemapLayout($$anchor4, {
                  get hierarchy() {
                    return $.get(tree);
                  },
                  paddingInner: 4,
                  paddingTop: (node) => node.depth === 0 ? 0 : node.children ? 28 : 4,
                  children: children2,
                  $$slots: { default: true }
                });
              }
            };
            $.if(node_1, ($$render) => {
              if (($.get(tree).value ?? 0) > 0) $$render(consequent_2);
            });
          }
          $.append($$anchor3, fragment_2);
        },
        $$slots: { default: true }
      });
    };
    let $0 = $.derived(() => interactive() ? select : void 0);
    Frame($$anchor, {
      kind: "Treemap",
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
  Treemap as default
};
