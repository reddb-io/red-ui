import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import Frame from "./internal/VisualizationFrame.svelte-component.js";
import Mark from "./internal/VisualizationMark.svelte-component.js";
import { ink, mutedInk, surface, seriesColor, tint, short } from "./visualization.js";
import { diagramLayout, diagramDimensions, diagramConnection } from "./diagram.js";
var root = $.from_svg(`<path fill="none"></path><path fill="none" stroke-linejoin="round"></path><text class="text-xs"> </text>`, 1);
var root_1 = $.from_svg(`<path stroke-linejoin="round"></path>`);
var root_2 = $.from_svg(`<path></path><path fill="none"></path>`, 1);
var root_3 = $.from_svg(`<rect></rect>`);
var root_4 = $.from_svg(`<text text-anchor="middle" class="text-xs"> </text>`);
var root_5 = $.from_svg(`<!><text text-anchor="middle" class="text-sm font-medium"> </text><!>`, 1);
var root_6 = $.from_svg(`<svg xmlns="http://www.w3.org/2000/svg" role="group"><title> </title><!><!></svg>`);
function Diagram($$anchor, $$props) {
  $.push($$props, true);
  let direction = $.prop($$props, "direction", 3, "right"), label = $.prop($$props, "label", 3, "Diagram"), size = $.prop($$props, "size", 3, "md"), selected = $.prop($$props, "selected", 15, ""), interactive = $.prop($$props, "interactive", 3, true), className = $.prop($$props, "class", 3, "");
  function select(id) {
    selected(id);
    $$props.onselectedchange?.(id);
  }
  const scale = $.derived(() => ({ sm: 0.875, md: 1, lg: 1.125 })[size()]);
  const dimensions = $.derived(() => diagramDimensions($$props.data, direction()));
  const rows = $.derived(() => [
    ...$$props.data.nodes.map((n) => ({ ...n, value: n.description ?? n.kind ?? "process" })),
    ...$$props.data.edges.map((e) => ({ ...e, value: `${e.source} \u2192 ${e.target}` }))
  ]);
  {
    const children = ($$anchor2, $$arg0) => {
      let w = () => ($$arg0?.()).width;
      let h = () => ($$arg0?.()).height;
      let unit = () => ($$arg0?.()).unit;
      const u = $.derived(() => unit() * $.get(scale));
      const scene = $.derived(() => diagramLayout($$props.data, w(), h(), direction(), $.get(u)));
      var svg = root_6();
      var title = $.child(svg);
      var text = $.only_child(title, true);
      var node = $.sibling(title);
      $.each(node, 17, () => $.get(scene).edges, (e) => e.id, ($$anchor3, e) => {
        const a = $.derived(() => $.get(scene).nodes.find((n) => n.id === $.get(e).source));
        const b = $.derived(() => $.get(scene).nodes.find((n) => n.id === $.get(e).target));
        const connection = $.derived(() => diagramConnection($.get(a), $.get(b), direction(), $.get(u)));
        const active = $.derived(() => selected() === $.get(e).id);
        {
          let $02 = $.derived(() => interactive() ? select : void 0);
          Mark($$anchor3, {
            get id() {
              return $.get(e).id;
            },
            get label() {
              return $.get(e).label;
            },
            get selected() {
              return selected();
            },
            get onselect() {
              return $.get($02);
            },
            children: ($$anchor4, $$slotProps) => {
              var fragment_2 = root();
              var path = $.first_child(fragment_2);
              var path_1 = $.sibling(path);
              var text_1 = $.sibling(path_1);
              var text_2 = $.only_child(text_1, true);
              $.template_effect(
                ($03) => {
                  $.set_attribute(path, "d", $.get(connection).path);
                  $.set_attribute(path, "stroke", $.get(active) ? ink : mutedInk);
                  $.set_attribute(path, "stroke-width", $.get(active) ? 2 : 1.25);
                  $.set_attribute(path, "stroke-dasharray", $.get(e).dashed ? "5 5" : void 0);
                  $.set_attribute(path_1, "d", $.get(connection).arrow);
                  $.set_attribute(path_1, "stroke", $.get(active) ? ink : mutedInk);
                  $.set_attribute(path_1, "stroke-width", $.get(active) ? 2 : 1.25);
                  $.set_attribute(text_1, "x", $.get(connection).labelX);
                  $.set_attribute(text_1, "y", $.get(connection).labelY);
                  $.set_attribute(text_1, "text-anchor", $.get(connection).labelAnchor);
                  $.set_attribute(text_1, "fill", mutedInk);
                  $.set_text(text_2, $03);
                },
                [() => short($.get(e).label, 20)]
              );
              $.append($$anchor4, fragment_2);
            },
            $$slots: { default: true }
          });
        }
      });
      var node_1 = $.sibling(node);
      $.each(node_1, 17, () => $.get(scene).nodes, (n) => n.id, ($$anchor3, n) => {
        const left = $.derived(() => $.get(n).x - $.get(n).width / 2);
        const top = $.derived(() => $.get(n).y - $.get(n).height / 2);
        const active = $.derived(() => selected() === $.get(n).id);
        const fill = $.derived(() => $.get(n).series ? tint(seriesColor($.get(n).series, $.get(n).color), $.get(active) ? 16 : 8) : $.get(active) ? tint(ink, 8) : surface);
        const stroke = $.derived(() => $.get(active) ? ink : $.get(n).series ? tint(seriesColor($.get(n).series, $.get(n).color), 55) : tint(ink, 36));
        {
          let $02 = $.derived(() => `${$.get(n).label}${$.get(n).description ? ": " + $.get(n).description : ""}`);
          let $12 = $.derived(() => interactive() ? select : void 0);
          Mark($$anchor3, {
            get id() {
              return $.get(n).id;
            },
            get label() {
              return $.get($02);
            },
            get selected() {
              return selected();
            },
            get onselect() {
              return $.get($12);
            },
            children: ($$anchor4, $$slotProps) => {
              var fragment_4 = root_5();
              var node_2 = $.first_child(fragment_4);
              {
                var consequent = ($$anchor5) => {
                  var path_2 = root_1();
                  $.template_effect(() => {
                    $.set_attribute(path_2, "d", `M${$.get(n).x},${$.get(top)} L${$.get(left) + $.get(n).width},${$.get(n).y} L${$.get(n).x},${$.get(top) + $.get(n).height} L${$.get(left)},${$.get(n).y} Z`);
                    $.set_attribute(path_2, "fill", $.get(fill));
                    $.set_attribute(path_2, "stroke", $.get(stroke));
                    $.set_attribute(path_2, "stroke-width", $.get(active) ? 2 : 1.25);
                  });
                  $.append($$anchor5, path_2);
                };
                var consequent_1 = ($$anchor5) => {
                  var fragment_5 = root_2();
                  var path_3 = $.first_child(fragment_5);
                  var path_4 = $.sibling(path_3);
                  $.template_effect(() => {
                    $.set_attribute(path_3, "d", `M${$.get(left)},${$.get(top) + $.get(u) * 0.3} Q${$.get(left)},${$.get(top)} ${$.get(n).x},${$.get(top)} Q${$.get(left) + $.get(n).width},${$.get(top)} ${$.get(left) + $.get(n).width},${$.get(top) + $.get(u) * 0.3} V${$.get(top) + $.get(n).height - $.get(u) * 0.3} Q${$.get(left) + $.get(n).width},${$.get(top) + $.get(n).height} ${$.get(n).x},${$.get(top) + $.get(n).height} Q${$.get(left)},${$.get(top) + $.get(n).height} ${$.get(left)},${$.get(top) + $.get(n).height - $.get(u) * 0.3} Z`);
                    $.set_attribute(path_3, "fill", $.get(fill));
                    $.set_attribute(path_3, "stroke", $.get(stroke));
                    $.set_attribute(path_3, "stroke-width", $.get(active) ? 2 : 1.25);
                    $.set_attribute(path_4, "d", `M${$.get(left)},${$.get(top) + $.get(u) * 0.3} Q${$.get(left)},${$.get(top) + $.get(u) * 0.6} ${$.get(n).x},${$.get(top) + $.get(u) * 0.6} Q${$.get(left) + $.get(n).width},${$.get(top) + $.get(u) * 0.6} ${$.get(left) + $.get(n).width},${$.get(top) + $.get(u) * 0.3}`);
                    $.set_attribute(path_4, "stroke", $.get(stroke));
                  });
                  $.append($$anchor5, fragment_5);
                };
                var alternate = ($$anchor5) => {
                  var rect = root_3();
                  $.template_effect(() => {
                    $.set_attribute(rect, "x", $.get(left));
                    $.set_attribute(rect, "y", $.get(top));
                    $.set_attribute(rect, "width", $.get(n).width);
                    $.set_attribute(rect, "height", $.get(n).height);
                    $.set_attribute(rect, "rx", $.get(n).kind === "terminal" ? $.get(n).height / 2 : $.get(u) / 4);
                    $.set_attribute(rect, "fill", $.get(fill));
                    $.set_attribute(rect, "stroke", $.get(stroke));
                    $.set_attribute(rect, "stroke-width", $.get(active) ? 2 : 1.25);
                  });
                  $.append($$anchor5, rect);
                };
                $.if(node_2, ($$render) => {
                  if ($.get(n).kind === "decision") $$render(consequent);
                  else if ($.get(n).kind === "store") $$render(consequent_1, 1);
                  else $$render(alternate, -1);
                });
              }
              var text_3 = $.sibling(node_2);
              var text_4 = $.only_child(text_3, true);
              var node_3 = $.sibling(text_3);
              {
                var consequent_2 = ($$anchor5) => {
                  var text_5 = root_4();
                  var text_6 = $.only_child(text_5, true);
                  $.template_effect(
                    ($03) => {
                      $.set_attribute(text_5, "x", $.get(n).x);
                      $.set_attribute(text_5, "y", $.get(n).y + 18);
                      $.set_attribute(text_5, "fill", mutedInk);
                      $.set_text(text_6, $03);
                    },
                    [
                      () => short($.get(n).description, Math.floor(($.get(n).width - $.get(u)) / 6.5))
                    ]
                  );
                  $.append($$anchor5, text_5);
                };
                $.if(node_3, ($$render) => {
                  if ($.get(n).description) $$render(consequent_2);
                });
              }
              $.template_effect(
                ($03) => {
                  $.set_attribute(text_3, "x", $.get(n).x);
                  $.set_attribute(text_3, "y", $.get(n).y + ($.get(n).description ? -3 : 5));
                  $.set_attribute(text_3, "fill", ink);
                  $.set_text(text_4, $03);
                },
                [
                  () => short($.get(n).label, Math.floor(($.get(n).width - $.get(u)) / 7.5))
                ]
              );
              $.append($$anchor4, fragment_4);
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
    let $0 = $.derived(() => $.get(dimensions).widthUnits * $.get(scale));
    let $1 = $.derived(() => $.get(dimensions).heightUnits * $.get(scale));
    let $2 = $.derived(() => interactive() ? select : void 0);
    Frame($$anchor, {
      kind: "Diagram",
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
      get widthUnits() {
        return $.get($0);
      },
      get heightUnits() {
        return $.get($1);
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
        return $.get($2);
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
  Diagram as default
};
