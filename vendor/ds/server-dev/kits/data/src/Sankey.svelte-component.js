Sankey[$.FILENAME] = "kits/data/src/Sankey.svelte";
import * as $ from "svelte/internal/server";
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
function Sankey($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        data,
        format = number,
        label = "Sankey",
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
      const flow = $.derived(() => sankeyData(data));
      const rows = $.derived(() => data.links.map((l) => ({
        ...l,
        value: format(l.value),
        description: `${data.nodes.find((n) => n.id === l.source)?.label} \u2192 ${data.nodes.find((n) => n.id === l.target)?.label}`
      })));
      {
        let children = function($$renderer3, { width: w, height: h }) {
          $.validate_snippet_args($$renderer3);
          Canvas($$renderer3, {
            width: w,
            height: h,
            label,
            data: flow(),
            padding: { left: 100, right: 100, top: 24, bottom: 24 },
            children: $.prevent_snippet_stringification(($$renderer4) => {
              if (flow().links.length) {
                $$renderer4.push("<!--[0-->");
                const scene = layoutSankey(flow(), w - 200, h - 48);
                $$renderer4.push(`<!--[-->`);
                const each_array = $.ensure_array_like(scene.links);
                for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
                  let link = each_array[$$index];
                  const x0 = link.source.x1;
                  const x1 = link.target.x0;
                  const mid = (x0 + x1) / 2;
                  Mark($$renderer4, {
                    id: link.id,
                    label: `${link.label}: ${format(link.value)}`,
                    selected,
                    onselect: interactive ? select : void 0,
                    children: $.prevent_snippet_stringification(($$renderer5) => {
                      $$renderer5.push(`<path${$.attr("d", `M${x0},${link.y0} C${mid},${link.y0} ${mid},${link.y1} ${x1},${link.y1}`)} fill="none"${$.attr("stroke", seriesColor(link.series ?? link.source.series, link.color ?? (link.series === void 0 ? link.source.color : void 0)))}${$.attr("stroke-opacity", selected === link.id ? 0.8 : 0.25)}${$.attr("stroke-width", Math.max(1, link.width))}>`);
                      $.push_element($$renderer5, "path", 32, 16);
                      $$renderer5.push(`</path>`);
                      $.pop_element();
                    }),
                    $$slots: { default: true }
                  });
                }
                $$renderer4.push(`<!--]--> <!--[-->`);
                const each_array_1 = $.ensure_array_like(scene.nodes);
                for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
                  let node = each_array_1[$$index_1];
                  Mark($$renderer4, {
                    id: node.id,
                    label: `${node.label}: ${format(node.value)}`,
                    selected,
                    onselect: interactive ? select : void 0,
                    children: $.prevent_snippet_stringification(($$renderer5) => {
                      $$renderer5.push(`<rect${$.attr("x", node.x0)}${$.attr("y", node.y0)}${$.attr("width", node.x1 - node.x0)}${$.attr("height", node.y1 - node.y0)}${$.attr("rx", 2)}${$.attr("fill", seriesColor(node.series, node.color))}>`);
                      $.push_element($$renderer5, "rect", 37, 16);
                      $$renderer5.push(`</rect>`);
                      $.pop_element();
                      $$renderer5.push(`<text${$.attr("x", node.x0 < 1 ? node.x0 - 10 : node.x1 + 10)}${$.attr("y", (node.y0 + node.y1) / 2 - 3)}${$.attr("text-anchor", node.x0 < 1 ? "end" : "start")}${$.attr("fill", ink)} class="text-xs">`);
                      $.push_element($$renderer5, "text", 38, 16);
                      $$renderer5.push(`${$.escape(short(node.label, 15))}</text>`);
                      $.pop_element();
                      $$renderer5.push(`<text${$.attr("x", node.x0 < 1 ? node.x0 - 10 : node.x1 + 10)}${$.attr("y", (node.y0 + node.y1) / 2 + 13)}${$.attr("text-anchor", node.x0 < 1 ? "end" : "start")}${$.attr("fill", mutedInk)} class="font-mono text-xs">`);
                      $.push_element($$renderer5, "text", 39, 16);
                      $$renderer5.push(`${$.escape(format(node.value))}</text>`);
                      $.pop_element();
                    }),
                    $$slots: { default: true }
                  });
                }
                $$renderer4.push(`<!--]-->`);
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
          kind: "Sankey",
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
    Sankey
  );
}
Sankey.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Sankey_default = Sankey;
export {
  Sankey_default as default
};
