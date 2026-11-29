import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import Frame from "./VisualizationFrame.svelte-component.js";
import Mark from "./VisualizationMark.svelte-component.js";
import { schemaLayout } from "../schema-diagram.js";
import { ink, mutedInk, edge, surface, seriesColor, tint, short } from "../visualization.js";
var root = $.from_svg(`<rect fill="none" stroke-dasharray="5 5"></rect><text class="font-mono text-xs"> </text>`, 1);
var root_1 = $.from_svg(`<text text-anchor="middle" class="font-mono text-xs"> </text>`);
var root_2 = $.from_svg(`<path fill="none"></path><circle></circle><text class="font-mono text-xs"> </text><text class="font-mono text-xs"> </text><!>`, 1);
var root_3 = $.from_svg(`<text class="font-mono text-xs"> </text><text text-anchor="end" class="font-mono text-xs"> </text>`, 1);
var root_4 = $.from_svg(`<text class="text-xs"> </text>`);
var root_5 = $.from_svg(`<text class="font-mono text-xs"> </text>`);
var root_6 = $.from_svg(`<line></line><text class="font-mono text-xs">INDEXES</text><!>`, 1);
var root_7 = $.from_svg(`<rect></rect><rect></rect><text class="text-sm font-medium"> </text><text text-anchor="end" class="font-mono text-xs"> </text><!><!><!>`, 1);
var root_8 = $.from_svg(`<svg xmlns="http://www.w3.org/2000/svg" role="group"><title> </title><!><!><!></svg>`);
function SchemaPlot($$anchor, $$props) {
  $.push($$props, true);
  let selected = $.prop($$props, "selected", 15, ""), interactive = $.prop($$props, "interactive", 3, true), className = $.prop($$props, "class", 3, ""), fieldLimit = $.prop($$props, "fieldLimit", 3, 8);
  const rows = $.derived(() => [
    ...$$props.data.entities.map((e) => ({
      ...e,
      value: e.fields.map((f) => `${f.label}: ${f.type}${f.primaryKey ? " PK" : ""}${f.foreignKey ? " FK" : ""}${f.unique ? " UQ" : ""}${f.nullable === false ? " NN" : ""}`).join(" \xB7 ")
    })),
    ...$$props.data.relations.map((r) => ({
      ...r,
      value: `${r.source}${r.sourceField ? "." + r.sourceField : ""} \u2192 ${r.target}${r.targetField ? "." + r.targetField : ""}`,
      description: [r.sourceCardinality, r.targetCardinality, r.onDelete].filter(Boolean).join(" \xB7 ")
    }))
  ]);
  function select(id) {
    selected(id);
    $$props.onselectedchange?.(id);
  }
  function layout(w, unit = 32) {
    if (!Number.isInteger(fieldLimit()) || fieldLimit() < 1) throw new Error("fieldLimit must be a positive integer");
    return schemaLayout($$props.data, w, fieldLimit(), unit);
  }
  {
    const children = ($$anchor2, $$arg0) => {
      let w = () => ($$arg0?.()).width;
      let h = () => ($$arg0?.()).height;
      let unit = () => ($$arg0?.()).unit;
      const scene = $.derived(() => layout(w(), unit()));
      var svg = root_8();
      var title = $.child(svg);
      var text = $.only_child(title, true);
      var node_1 = $.sibling(title);
      $.each(
        node_1,
        17,
        () => [
          ...new Set($.get(scene).nodes.flatMap((n) => n.group ? [n.group] : []))
        ],
        $.index,
        ($$anchor3, group) => {
          const members = $.derived(() => $.get(scene).nodes.filter((n) => n.group === $.get(group)));
          const x = $.derived(() => Math.min(...$.get(members).map((n) => n.x)) - 10);
          const y = $.derived(() => Math.min(...$.get(members).map((n) => n.y)) - 12);
          const right = $.derived(() => Math.max(...$.get(members).map((n) => n.x + n.width)) + 10);
          const bottom = $.derived(() => Math.max(...$.get(members).map((n) => n.y + n.height)) + 12);
          var fragment_1 = root();
          var rect = $.first_child(fragment_1);
          $.set_attribute(rect, "rx", 8);
          var text_1 = $.sibling(rect);
          var text_2 = $.only_child(text_1, true);
          $.template_effect(() => {
            $.set_attribute(rect, "x", $.get(x));
            $.set_attribute(rect, "y", $.get(y));
            $.set_attribute(rect, "width", $.get(right) - $.get(x));
            $.set_attribute(rect, "height", $.get(bottom) - $.get(y));
            $.set_attribute(rect, "stroke", edge);
            $.set_attribute(text_1, "x", $.get(x) + 10);
            $.set_attribute(text_1, "y", $.get(y) - 5);
            $.set_attribute(text_1, "fill", mutedInk);
            $.set_text(text_2, $.get(group));
          });
          $.append($$anchor3, fragment_1);
        }
      );
      var node_2 = $.sibling(node_1);
      $.each(node_2, 17, () => $$props.data.relations, (relation) => relation.id, ($$anchor3, relation) => {
        const source = $.derived(() => $.get(scene).nodes.find((n) => n.id === $.get(relation).source));
        const target = $.derived(() => $.get(scene).nodes.find((n) => n.id === $.get(relation).target));
        const si = $.derived(() => $.get(source).visible.findIndex((f) => f.id === $.get(relation).sourceField));
        const ti = $.derived(() => $.get(target).visible.findIndex((f) => f.id === $.get(relation).targetField));
        const sameColumn = $.derived(() => Math.abs($.get(source).x - $.get(target).x) < 1);
        const below = $.derived(() => $.get(target).y > $.get(source).y + $.get(source).height);
        const forward = $.derived(() => $.get(target).x >= $.get(source).x + $.get(source).width);
        const sx = $.derived(() => $.get(below) ? $.get(source).x + $.get(source).width / 2 : $.get(forward) ? $.get(source).x + $.get(source).width : $.get(source).x);
        const tx = $.derived(() => $.get(below) ? $.get(target).x + $.get(target).width / 2 : $.get(forward) ? $.get(target).x : $.get(target).x + $.get(target).width);
        const sy = $.derived(() => $.get(below) ? $.get(source).y + $.get(source).height : $.get(source).y + ($.get(si) >= 0 ? $.get(source).header + $.get(source).inset + $.get(source).rowHeight * 0.4 + $.get(si) * $.get(source).rowHeight : 26));
        const ty = $.derived(() => $.get(below) ? $.get(target).y : $.get(target).y + ($.get(ti) >= 0 ? $.get(target).header + $.get(target).inset + $.get(target).rowHeight * 0.4 + $.get(ti) * $.get(target).rowHeight : 26));
        const mid = $.derived(() => $.get(below) ? ($.get(sy) + $.get(ty)) / 2 : ($.get(sx) + $.get(tx)) / 2);
        const color = $.derived(() => selected() === $.get(relation).id ? seriesColor($.get(relation).series, $.get(relation).color) : mutedInk);
        const corridor = $.derived(() => $.get(source).x + $.get(source).width + 18);
        const fromY = $.derived(() => $.get(source).y + ($.get(si) >= 0 ? $.get(source).header + $.get(source).inset + $.get(source).rowHeight * 0.4 + $.get(si) * $.get(source).rowHeight : $.get(source).header * 0.6));
        const toY = $.derived(() => $.get(target).y + ($.get(ti) >= 0 ? $.get(target).header + $.get(target).inset + $.get(target).rowHeight * 0.4 + $.get(ti) * $.get(target).rowHeight : $.get(target).header * 0.6));
        {
          let $02 = $.derived(() => `${$.get(relation).label}: ${$.get(relation).source} \u2192 ${$.get(relation).target}${$.get(relation).onDelete ? `, ON DELETE ${$.get(relation).onDelete}` : ""}`);
          let $1 = $.derived(() => interactive() ? select : void 0);
          Mark($$anchor3, {
            get id() {
              return $.get(relation).id;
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
              var fragment_3 = root_2();
              var path = $.first_child(fragment_3);
              var circle = $.sibling(path);
              $.set_attribute(circle, "r", 3);
              var text_3 = $.sibling(circle);
              var text_4 = $.only_child(text_3, true);
              var text_5 = $.sibling(text_3);
              var text_6 = $.only_child(text_5, true);
              var node_3 = $.sibling(text_5);
              {
                var consequent = ($$anchor5) => {
                  var text_7 = root_1();
                  var text_8 = $.only_child(text_7, true);
                  $.template_effect(
                    ($03) => {
                      $.set_attribute(text_7, "x", $.get(source).x + $.get(source).width / 2);
                      $.set_attribute(text_7, "y", $.get(below) ? ($.get(source).y + $.get(source).height + $.get(target).y) / 2 : ($.get(target).y + $.get(target).height + $.get(source).y) / 2);
                      $.set_attribute(text_7, "fill", $.get(color));
                      $.set_text(text_8, $03);
                    },
                    [
                      () => short($.get(relation).label || $.get(relation).onDelete || "", 32)
                    ]
                  );
                  $.append($$anchor5, text_7);
                };
                var consequent_1 = ($$anchor5) => {
                  var text_9 = root_1();
                  var text_10 = $.only_child(text_9, true);
                  $.template_effect(
                    ($03) => {
                      $.set_attribute(text_9, "x", ($.get(sx) + $.get(tx)) / 2);
                      $.set_attribute(text_9, "y", $.get(mid) - 7);
                      $.set_attribute(text_9, "fill", $.get(color));
                      $.set_text(text_10, $03);
                    },
                    [
                      () => short($.get(relation).label || $.get(relation).onDelete || "", 28)
                    ]
                  );
                  $.append($$anchor5, text_9);
                };
                $.if(node_3, ($$render) => {
                  if ($.get(sameColumn)) $$render(consequent);
                  else if ($.get(below)) $$render(consequent_1, 1);
                });
              }
              $.template_effect(() => {
                $.set_attribute(path, "d", $.get(sameColumn) ? `M${$.get(source).x + $.get(source).width},${$.get(fromY)} H${$.get(corridor)} V${$.get(toY)} H${$.get(target).x + $.get(target).width}` : $.get(below) ? `M${$.get(sx)},${$.get(sy)} V${$.get(mid)} H${$.get(tx)} V${$.get(ty)}` : `M${$.get(sx)},${$.get(sy)} H${$.get(mid)} V${$.get(ty)} H${$.get(tx)}`);
                $.set_attribute(path, "stroke", $.get(color));
                $.set_attribute(path, "stroke-width", selected() === $.get(relation).id ? 2.5 : 1.5);
                $.set_attribute(circle, "cx", $.get(tx));
                $.set_attribute(circle, "cy", $.get(ty));
                $.set_attribute(circle, "fill", $.get(color));
                $.set_attribute(text_3, "x", $.get(below) ? $.get(sx) + 6 : $.get(sx) + ($.get(forward) ? 5 : -5));
                $.set_attribute(text_3, "y", $.get(sy) - 7);
                $.set_attribute(text_3, "text-anchor", $.get(below) || $.get(forward) ? "start" : "end");
                $.set_attribute(text_3, "fill", $.get(color));
                $.set_text(text_4, $.get(relation).sourceCardinality ?? "");
                $.set_attribute(text_5, "x", $.get(below) ? $.get(tx) + 6 : $.get(tx) + ($.get(forward) ? -5 : 5));
                $.set_attribute(text_5, "y", $.get(ty) - 7);
                $.set_attribute(text_5, "text-anchor", $.get(below) || !$.get(forward) ? "start" : "end");
                $.set_attribute(text_5, "fill", $.get(color));
                $.set_text(text_6, $.get(relation).targetCardinality ?? "");
              });
              $.append($$anchor4, fragment_3);
            },
            $$slots: { default: true }
          });
        }
      });
      var node_4 = $.sibling(node_2);
      $.each(node_4, 17, () => $.get(scene).nodes, (node) => node.id, ($$anchor3, node) => {
        const color = $.derived(() => seriesColor($.get(node).series, $.get(node).color));
        const active = $.derived(() => selected() === $.get(node).id || $.get(node).kind === "aggregate");
        {
          let $02 = $.derived(() => `${$.get(node).label}: ${$.get(node).fields.length} fields`);
          let $1 = $.derived(() => interactive() ? select : void 0);
          Mark($$anchor3, {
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
            children: ($$anchor4, $$slotProps) => {
              var fragment_5 = root_7();
              var rect_1 = $.first_child(fragment_5);
              $.set_attribute(rect_1, "rx", 6);
              var rect_2 = $.sibling(rect_1);
              $.set_attribute(rect_2, "rx", 5);
              var text_11 = $.sibling(rect_2);
              var text_12 = $.only_child(text_11, true);
              var text_13 = $.sibling(text_11);
              var text_14 = $.only_child(text_13, true);
              var node_5 = $.sibling(text_13);
              $.each(node_5, 17, () => $.get(node).visible, $.index, ($$anchor5, field, i) => {
                const y = $.derived(() => $.get(node).y + $.get(node).header + $.get(node).inset + $.get(node).rowHeight * 0.4 + i * $.get(node).rowHeight);
                var fragment_6 = root_3();
                var text_15 = $.first_child(fragment_6);
                var text_16 = $.only_child(text_15);
                var text_17 = $.sibling(text_15);
                var text_18 = $.only_child(text_17);
                $.template_effect(
                  ($03, $12) => {
                    $.set_attribute(text_15, "x", $.get(node).x + 12);
                    $.set_attribute(text_15, "y", $.get(y));
                    $.set_attribute(text_15, "fill", ink);
                    $.set_text(text_16, `${$.get(field).primaryKey ? "# " : $.get(field).foreignKey ? "\u2192 " : ""}${$03 ?? ""}`);
                    $.set_attribute(text_17, "x", $.get(node).x + $.get(node).width - 10);
                    $.set_attribute(text_17, "y", $.get(y));
                    $.set_attribute(text_17, "fill", mutedInk);
                    $.set_text(text_18, `${$12 ?? ""}${$.get(field).unique ? " UQ" : ""}${$.get(field).nullable === false ? " NN" : ""}`);
                  },
                  [
                    () => short($.get(field).label, 18),
                    () => short($.get(field).type, 17)
                  ]
                );
                $.append($$anchor5, fragment_6);
              });
              var node_6 = $.sibling(node_5);
              {
                var consequent_2 = ($$anchor5) => {
                  var text_19 = root_4();
                  var text_20 = $.only_child(text_19);
                  $.template_effect(() => {
                    $.set_attribute(text_19, "x", $.get(node).x + 12);
                    $.set_attribute(text_19, "y", $.get(node).y + $.get(node).header + $.get(node).inset + $.get(node).rowHeight * 0.4 + fieldLimit() * $.get(node).rowHeight);
                    $.set_attribute(text_19, "fill", mutedInk);
                    $.set_text(text_20, `+ ${$.get(node).fields.length - fieldLimit()} more fields \xB7 Explore data`);
                  });
                  $.append($$anchor5, text_19);
                };
                $.if(node_6, ($$render) => {
                  if ($.get(node).fields.length > fieldLimit()) $$render(consequent_2);
                });
              }
              var node_7 = $.sibling(node_6);
              {
                var consequent_3 = ($$anchor5) => {
                  const y = $.derived(() => $.get(node).y + $.get(node).header + $.get(node).inset + ($.get(node).visible.length + ($.get(node).fields.length > fieldLimit() ? 1 : 0)) * $.get(node).rowHeight);
                  var fragment_7 = root_6();
                  var line = $.first_child(fragment_7);
                  var text_21 = $.sibling(line);
                  var node_8 = $.sibling(text_21);
                  $.each(node_8, 17, () => $.get(node).indexes, $.index, ($$anchor6, index, i) => {
                    var text_22 = root_5();
                    var text_23 = $.only_child(text_22, true);
                    $.template_effect(
                      ($03) => {
                        $.set_attribute(text_22, "x", $.get(node).x + 12);
                        $.set_attribute(text_22, "y", $.get(y) + 40 + i * 20);
                        $.set_attribute(text_22, "fill", mutedInk);
                        $.set_text(text_23, $03);
                      },
                      [
                        () => short($.get(index), Math.floor($.get(node).width / 7) - 4)
                      ]
                    );
                    $.append($$anchor6, text_22);
                  });
                  $.template_effect(() => {
                    $.set_attribute(line, "x1", $.get(node).x);
                    $.set_attribute(line, "x2", $.get(node).x + $.get(node).width);
                    $.set_attribute(line, "y1", $.get(y));
                    $.set_attribute(line, "y2", $.get(y));
                    $.set_attribute(line, "stroke", edge);
                    $.set_attribute(text_21, "x", $.get(node).x + 12);
                    $.set_attribute(text_21, "y", $.get(y) + 20);
                    $.set_attribute(text_21, "fill", mutedInk);
                  });
                  $.append($$anchor5, fragment_7);
                };
                $.if(node_7, ($$render) => {
                  if ($.get(node).indexes?.length) $$render(consequent_3);
                });
              }
              $.template_effect(
                ($03, $12) => {
                  $.set_attribute(rect_1, "x", $.get(node).x);
                  $.set_attribute(rect_1, "y", $.get(node).y);
                  $.set_attribute(rect_1, "width", $.get(node).width);
                  $.set_attribute(rect_1, "height", $.get(node).height);
                  $.set_attribute(rect_1, "fill", surface);
                  $.set_attribute(rect_1, "stroke", $.get(active) ? $.get(color) : edge);
                  $.set_attribute(rect_1, "stroke-width", $.get(active) ? 2 : 1);
                  $.set_attribute(rect_1, "stroke-dasharray", $.get(node).kind === "join" ? "5 4" : void 0);
                  $.set_attribute(rect_2, "x", $.get(node).x + 1);
                  $.set_attribute(rect_2, "y", $.get(node).y + 1);
                  $.set_attribute(rect_2, "width", $.get(node).width - 2);
                  $.set_attribute(rect_2, "height", $.get(node).header);
                  $.set_attribute(rect_2, "fill", $03);
                  $.set_attribute(text_11, "x", $.get(node).x + 12);
                  $.set_attribute(text_11, "y", $.get(node).y + $.get(node).header * 0.62);
                  $.set_attribute(text_11, "fill", ink);
                  $.set_text(text_12, $12);
                  $.set_attribute(text_13, "x", $.get(node).x + $.get(node).width - 10);
                  $.set_attribute(text_13, "y", $.get(node).y + $.get(node).header * 0.62);
                  $.set_attribute(text_13, "fill", mutedInk);
                  $.set_text(text_14, $.get(node).kind ?? ($$props.kind === "EntityRelationship" ? "entity" : "table"));
                },
                [
                  () => $.get(active) ? tint($.get(color), 12) : tint(mutedInk, 5),
                  () => short($.get(node).label, Math.floor(($.get(node).width - 70) / 8))
                ]
              );
              $.append($$anchor4, fragment_5);
            },
            $$slots: { default: true }
          });
        }
      });
      $.reset(svg);
      $.template_effect(
        ($02, $1) => {
          $.set_attribute(svg, "width", w());
          $.set_attribute(svg, "height", $02);
          $.set_attribute(svg, "viewBox", $1);
          $.set_attribute(svg, "aria-label", $$props.label);
          $.set_text(text, $$props.label);
        },
        [
          () => Math.max(h(), $.get(scene).height),
          () => `0 0 ${w()} ${Math.max(h(), $.get(scene).height)}`
        ]
      );
      $.append($$anchor2, svg);
    };
    let $0 = $.derived(() => interactive() ? select : void 0);
    Frame($$anchor, {
      get kind() {
        return $$props.kind;
      },
      get label() {
        return $$props.label;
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
        return $$props.size;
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
  SchemaPlot as default
};
