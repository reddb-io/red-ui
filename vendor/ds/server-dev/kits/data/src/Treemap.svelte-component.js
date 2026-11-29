Treemap[$.FILENAME] = "kits/data/src/Treemap.svelte";
import * as $ from "svelte/internal/server";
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
function Treemap($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        data,
        format = number,
        rootId,
        label = "Treemap",
        description,
        width,
        height,
        size = "lg",
        selected = "",
        onselectedchange,
        interactive = true,
        detailHref,
        class: className = ""
      } = $$props;
      function select(id) {
        selected = id;
        onselectedchange?.(id);
      }
      const all = $.derived(() => treemapNodes(data));
      const root = $.derived(() => all().find((n) => n.id === rootId) ?? all()[0]);
      const tree = $.derived(() => hierarchy(root(), (d) => d.children).sum((d) => d.children?.length ? 0 : d.value ?? 0).sort((a, b) => (b.value ?? 0) - (a.value ?? 0) || a.data.id.localeCompare(b.data.id)));
      const rows = $.derived(() => tree().descendants().map((n) => ({ ...n.data, value: format(n.value ?? 0) })));
      {
        let children = function($$renderer3, { width: w, height: h }) {
          $.validate_snippet_args($$renderer3);
          Canvas($$renderer3, {
            width: w,
            height: h,
            label,
            children: $.prevent_snippet_stringification(($$renderer4) => {
              if ((tree().value ?? 0) > 0) {
                $$renderer4.push("<!--[0-->");
                {
                  let children2 = function($$renderer5, { nodes }) {
                    $.validate_snippet_args($$renderer5);
                    $$renderer5.push(`<!--[-->`);
                    const each_array = $.ensure_array_like(nodes.filter((n) => n.depth > 0 || !n.children));
                    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
                      let node = each_array[$$index];
                      const nw = node.x1 - node.x0;
                      const nh = node.y1 - node.y0;
                      const color = seriesColor(node.data.series, node.data.color);
                      Mark($$renderer5, {
                        id: node.data.id,
                        label: `${node.data.label}: ${format(node.value ?? 0)}`,
                        selected,
                        onselect: interactive ? select : void 0,
                        children: $.prevent_snippet_stringification(($$renderer6) => {
                          $$renderer6.push(`<rect${$.attr("x", node.x0)}${$.attr("y", node.y0)}${$.attr("width", nw)}${$.attr("height", nh)}${$.attr("fill", node.children ? "none" : tint(color, selected === node.data.id ? 36 : 14))}${$.attr("stroke", selected === node.data.id ? ink : edge)}${$.attr("stroke-width", selected === node.data.id ? 2 : 1)}>`);
                          $.push_element($$renderer6, "rect", 36, 16);
                          $$renderer6.push(`</rect>`);
                          $.pop_element();
                          if (nw > 65 && nh > 25) {
                            $$renderer6.push(`<!--[0--><text${$.attr("x", node.x0 + 8)}${$.attr("y", node.y0 + 18)}${$.attr("fill", ink)} class="text-xs">`);
                            $.push_element($$renderer6, "text", 37, 34);
                            $$renderer6.push(`${$.escape(short(node.data.label, Math.floor((nw - 16) / 7)))}</text>`);
                            $.pop_element();
                          } else {
                            $$renderer6.push("<!--[-1-->");
                          }
                          $$renderer6.push(`<!--]-->`);
                          if (!node.children && nw > 80 && nh > 55) {
                            $$renderer6.push(`<!--[0--><text${$.attr("x", node.x0 + 8)}${$.attr("y", node.y0 + 38)}${$.attr("fill", mutedInk)} class="font-mono text-xs">`);
                            $.push_element($$renderer6, "text", 38, 50);
                            $$renderer6.push(`${$.escape(format(node.value ?? 0))}</text>`);
                            $.pop_element();
                          } else {
                            $$renderer6.push("<!--[-1-->");
                          }
                          $$renderer6.push(`<!--]-->`);
                        }),
                        $$slots: { default: true }
                      });
                    }
                    $$renderer5.push(`<!--]-->`);
                  };
                  $.prevent_snippet_stringification(children2);
                  TreemapLayout($$renderer4, {
                    hierarchy: tree(),
                    paddingInner: 4,
                    paddingTop: (node) => node.depth === 0 ? 0 : node.children ? 28 : 4,
                    children: children2,
                    $$slots: { default: true }
                  });
                }
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]-->`);
            }),
            $$slots: { default: true }
          });
        };
        $.prevent_snippet_stringification(children);
        Frame($$renderer2, {
          kind: "Treemap",
          label,
          description,
          width,
          height,
          size,
          selected,
          detailHref,
          rows: rows(),
          onselect: interactive ? select : void 0,
          class: className,
          children,
          $$slots: { default: true }
        });
      }
      $.bind_props($$props, { selected });
    },
    Treemap
  );
}
Treemap.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Treemap_default = Treemap;
export {
  Treemap_default as default
};
