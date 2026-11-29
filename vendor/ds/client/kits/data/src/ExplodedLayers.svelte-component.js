import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import Frame from "./internal/VisualizationFrame.svelte-component.js";
import Mark from "./internal/VisualizationMark.svelte-component.js";
import { ink, mutedInk, seriesColor, tint } from "./visualization.js";
import { explodedLayers, explodedLayout, layerLines } from "./exploded-layers.js";
var root = $.from_svg(`<g aria-hidden="true" stroke-dasharray="4 5"><line></line><line></line></g>`);
var root_1 = $.from_svg(`<tspan> </tspan>`);
var root_2 = $.from_svg(`<text class="text-xs"></text>`);
var root_3 = $.from_svg(`<path data-layer-face="left"></path><path data-layer-face="right"></path><path data-layer-face="front" fill="none" stroke-linejoin="round"></path><path data-layer-face="top"></path><g data-layer-callout=""><line></line><circle></circle><text aria-hidden="true" class="font-mono text-xs"> </text><text class="text-sm font-medium"></text><!></g>`, 1);
var root_4 = $.from_svg(`<svg xmlns="http://www.w3.org/2000/svg" role="group"><title> </title><!><!></svg>`);
function ExplodedLayers($$anchor, $$props) {
  $.push($$props, true);
  let label = $.prop($$props, "label", 3, "ExplodedLayers"), size = $.prop($$props, "size", 3, "lg"), selected = $.prop($$props, "selected", 15, ""), interactive = $.prop($$props, "interactive", 3, true), className = $.prop($$props, "class", 3, "");
  function select(id) {
    selected(id);
    $$props.onselectedchange?.(id);
  }
  const layers = $.derived(() => explodedLayers($$props.data));
  const rows = $.derived(() => $.get(layers).map((l) => ({ ...l, value: l.description ?? "" })));
  {
    const children = ($$anchor2, $$arg0) => {
      let w = () => ($$arg0?.()).width;
      let h = () => ($$arg0?.()).height;
      let unit = () => ($$arg0?.()).unit;
      const scene = $.derived(() => explodedLayout($.get(layers), w(), h(), unit()));
      var svg = root_4();
      var title = $.child(svg);
      var text = $.only_child(title, true);
      var node = $.sibling(title);
      {
        var consequent = ($$anchor3) => {
          const first = $.derived(() => $.get(scene)[0]);
          const last = $.derived(() => $.get(scene)[$.get(scene).length - 1]);
          var g = root();
          var line_1 = $.child(g);
          var line_2 = $.sibling(line_1);
          $.reset(g);
          $.template_effect(
            ($02) => {
              $.set_attribute(g, "stroke", $02);
              $.set_attribute(line_1, "x1", $.get(first).left);
              $.set_attribute(line_1, "x2", $.get(last).left);
              $.set_attribute(line_1, "y1", $.get(first).cy);
              $.set_attribute(line_1, "y2", $.get(last).cy);
              $.set_attribute(line_2, "x1", $.get(first).right);
              $.set_attribute(line_2, "x2", $.get(last).right);
              $.set_attribute(line_2, "y1", $.get(first).cy);
              $.set_attribute(line_2, "y2", $.get(last).cy);
            },
            [() => tint(ink, 18)]
          );
          $.append($$anchor3, g);
        };
        $.if(node, ($$render) => {
          if ($.get(scene).length > 1) $$render(consequent);
        });
      }
      var node_1 = $.sibling(node);
      $.each(node_1, 17, () => [...$.get(scene)].reverse(), (layer) => layer.id, ($$anchor3, layer) => {
        const color = $.derived(() => seriesColor($.get(layer).series, $.get(layer).color));
        const active = $.derived(() => selected() === $.get(layer).id);
        const titleLines = $.derived(() => layerLines($.get(layer).label, Math.max(8, Math.floor(($.get(layer).labelWidth - 28) / 7.5))));
        const descriptionLines = $.derived(() => layerLines($.get(layer).description ?? "", Math.max(10, Math.floor(($.get(layer).labelWidth - 28) / 6.5))));
        {
          let $02 = $.derived(() => `${$.get(layer).label}: ${$.get(layer).description ?? ""}`);
          let $1 = $.derived(() => interactive() ? select : void 0);
          Mark($$anchor3, {
            get id() {
              return $.get(layer).id;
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
              var fragment_2 = root_3();
              var path = $.first_child(fragment_2);
              var path_1 = $.sibling(path);
              var path_2 = $.sibling(path_1);
              var path_3 = $.sibling(path_2);
              var g_1 = $.sibling(path_3);
              var line_3 = $.child(g_1);
              var circle = $.sibling(line_3);
              $.set_attribute(circle, "r", 2.5);
              var text_1 = $.sibling(circle);
              var text_2 = $.only_child(text_1, true);
              var text_3 = $.sibling(text_1);
              $.each(text_3, 21, () => $.get(titleLines), $.index, ($$anchor5, line, index) => {
                var tspan = root_1();
                $.set_attribute(tspan, "dy", index ? 18 : 0);
                var text_4 = $.only_child(tspan, true);
                $.template_effect(() => {
                  $.set_attribute(tspan, "x", $.get(layer).labelX + 28);
                  $.set_text(text_4, $.get(line));
                });
                $.append($$anchor5, tspan);
              });
              $.reset(text_3);
              var node_2 = $.sibling(text_3);
              {
                var consequent_1 = ($$anchor5) => {
                  var text_5 = root_2();
                  $.each(text_5, 21, () => $.get(descriptionLines), $.index, ($$anchor6, line, index) => {
                    var tspan_1 = root_1();
                    $.set_attribute(tspan_1, "dy", index ? 17 : 0);
                    var text_6 = $.only_child(tspan_1, true);
                    $.template_effect(() => {
                      $.set_attribute(tspan_1, "x", $.get(layer).labelX + 28);
                      $.set_text(text_6, $.get(line));
                    });
                    $.append($$anchor6, tspan_1);
                  });
                  $.reset(text_5);
                  $.template_effect(() => {
                    $.set_attribute(text_5, "x", $.get(layer).labelX + 28);
                    $.set_attribute(text_5, "y", $.get(layer).cy + 20 + ($.get(titleLines).length - 1) * 18);
                    $.set_attribute(text_5, "fill", mutedInk);
                  });
                  $.append($$anchor5, text_5);
                };
                $.if(node_2, ($$render) => {
                  if ($.get(descriptionLines).length) $$render(consequent_1);
                });
              }
              $.reset(g_1);
              $.template_effect(
                ($03, $12, $2, $3, $4, $5, $6) => {
                  $.set_attribute(path, "d", $.get(layer).leftFace);
                  $.set_attribute(path, "fill", $03);
                  $.set_attribute(path_1, "d", $.get(layer).rightFace);
                  $.set_attribute(path_1, "fill", $12);
                  $.set_attribute(path_2, "d", $.get(layer).front);
                  $.set_attribute(path_2, "stroke", $2);
                  $.set_attribute(path_3, "d", $.get(layer).top);
                  $.set_attribute(path_3, "fill", $3);
                  $.set_attribute(path_3, "stroke", $4);
                  $.set_attribute(path_3, "stroke-width", $.get(active) ? 2 : 1.25);
                  $.set_attribute(line_3, "x1", $.get(layer).right + 8);
                  $.set_attribute(line_3, "x2", $.get(layer).labelX - 16);
                  $.set_attribute(line_3, "y1", $.get(layer).cy + $.get(layer).thickness / 2);
                  $.set_attribute(line_3, "y2", $.get(layer).cy + $.get(layer).thickness / 2);
                  $.set_attribute(line_3, "stroke", $5);
                  $.set_attribute(circle, "cx", $.get(layer).right);
                  $.set_attribute(circle, "cy", $.get(layer).cy + $.get(layer).thickness / 2);
                  $.set_attribute(circle, "fill", mutedInk);
                  $.set_attribute(text_1, "x", $.get(layer).labelX);
                  $.set_attribute(text_1, "y", $.get(layer).cy - 2);
                  $.set_attribute(text_1, "fill", mutedInk);
                  $.set_text(text_2, $6);
                  $.set_attribute(text_3, "x", $.get(layer).labelX + 28);
                  $.set_attribute(text_3, "y", $.get(layer).cy - 2);
                  $.set_attribute(text_3, "fill", ink);
                },
                [
                  () => tint($.get(color), $.get(active) ? 30 : 26),
                  () => tint($.get(color), $.get(active) ? 40 : 36),
                  () => tint($.get(color), 55),
                  () => tint($.get(color), $.get(active) ? 14 : 6),
                  () => $.get(active) ? ink : tint($.get(color), 55),
                  () => tint(ink, 24),
                  () => String($.get(layer).index + 1).padStart(2, "0")
                ]
              );
              $.append($$anchor4, fragment_2);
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
      kind: "ExplodedLayers",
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
  ExplodedLayers as default
};
