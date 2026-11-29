import * as $ from "svelte/internal/server";
import Frame from "./internal/VisualizationFrame.svelte-component.js";
import Mark from "./internal/VisualizationMark.svelte-component.js";
import { ink, mutedInk, seriesColor, tint } from "./visualization.js";
import { explodedLayers, explodedLayout, layerLines } from "./exploded-layers.js";
function ExplodedLayers($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      data,
      label = "ExplodedLayers",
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
    const layers = $.derived(() => explodedLayers(data));
    const rows = $.derived(() => layers().map((l) => ({ ...l, value: l.description ?? "" })));
    {
      let children = function($$renderer3, { width: w, height: h, unit }) {
        const scene = explodedLayout(layers(), w, h, unit);
        $$renderer3.push(`<svg xmlns="http://www.w3.org/2000/svg"${$.attr("width", w)}${$.attr("height", h)}${$.attr("viewBox", `0 0 ${w} ${h}`)} role="group"${$.attr("aria-label", label)}><title>${$.escape(label)}</title>`);
        if (scene.length > 1) {
          $$renderer3.push("<!--[0-->");
          const first = scene[0];
          const last = scene[scene.length - 1];
          $$renderer3.push(`<g aria-hidden="true"${$.attr("stroke", tint(ink, 18))} stroke-dasharray="4 5"><line${$.attr("x1", first.left)}${$.attr("x2", last.left)}${$.attr("y1", first.cy)}${$.attr("y2", last.cy)}></line><line${$.attr("x1", first.right)}${$.attr("x2", last.right)}${$.attr("y1", first.cy)}${$.attr("y2", last.cy)}></line></g>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--><!--[-->`);
        const each_array = $.ensure_array_like([...scene].reverse());
        for (let $$index_2 = 0, $$length = each_array.length; $$index_2 < $$length; $$index_2++) {
          let layer = each_array[$$index_2];
          const color = seriesColor(layer.series, layer.color);
          const active = selected === layer.id;
          const titleLines = layerLines(layer.label, Math.max(8, Math.floor((layer.labelWidth - 28) / 7.5)));
          const descriptionLines = layerLines(layer.description ?? "", Math.max(10, Math.floor((layer.labelWidth - 28) / 6.5)));
          Mark($$renderer3, {
            id: layer.id,
            label: `${layer.label}: ${layer.description ?? ""}`,
            selected,
            onselect: interactive ? select : void 0,
            children: ($$renderer4) => {
              $$renderer4.push(`<path data-layer-face="left"${$.attr("d", layer.leftFace)}${$.attr("fill", tint(color, active ? 30 : 26))}></path><path data-layer-face="right"${$.attr("d", layer.rightFace)}${$.attr("fill", tint(color, active ? 40 : 36))}></path><path data-layer-face="front"${$.attr("d", layer.front)} fill="none"${$.attr("stroke", tint(color, 55))} stroke-linejoin="round"></path><path data-layer-face="top"${$.attr("d", layer.top)}${$.attr("fill", tint(color, active ? 14 : 6))}${$.attr("stroke", active ? ink : tint(color, 55))}${$.attr("stroke-width", active ? 2 : 1.25)}></path><g data-layer-callout=""><line${$.attr("x1", layer.right + 8)}${$.attr("x2", layer.labelX - 16)}${$.attr("y1", layer.cy + layer.thickness / 2)}${$.attr("y2", layer.cy + layer.thickness / 2)}${$.attr("stroke", tint(ink, 24))}></line><circle${$.attr("cx", layer.right)}${$.attr("cy", layer.cy + layer.thickness / 2)}${$.attr("r", 2.5)}${$.attr("fill", mutedInk)}></circle><text aria-hidden="true"${$.attr("x", layer.labelX)}${$.attr("y", layer.cy - 2)}${$.attr("fill", mutedInk)} class="font-mono text-xs">${$.escape(String(layer.index + 1).padStart(2, "0"))}</text><text${$.attr("x", layer.labelX + 28)}${$.attr("y", layer.cy - 2)}${$.attr("fill", ink)} class="text-sm font-medium"><!--[-->`);
              const each_array_1 = $.ensure_array_like(titleLines);
              for (let index = 0, $$length2 = each_array_1.length; index < $$length2; index++) {
                let line = each_array_1[index];
                $$renderer4.push(`<tspan${$.attr("x", layer.labelX + 28)}${$.attr("dy", index ? 18 : 0)}>${$.escape(line)}</tspan>`);
              }
              $$renderer4.push(`<!--]--></text>`);
              if (descriptionLines.length) {
                $$renderer4.push(`<!--[0--><text${$.attr("x", layer.labelX + 28)}${$.attr("y", layer.cy + 20 + (titleLines.length - 1) * 18)}${$.attr("fill", mutedInk)} class="text-xs"><!--[-->`);
                const each_array_2 = $.ensure_array_like(descriptionLines);
                for (let index = 0, $$length2 = each_array_2.length; index < $$length2; index++) {
                  let line = each_array_2[index];
                  $$renderer4.push(`<tspan${$.attr("x", layer.labelX + 28)}${$.attr("dy", index ? 17 : 0)}>${$.escape(line)}</tspan>`);
                }
                $$renderer4.push(`<!--]--></text>`);
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]--></g>`);
            },
            $$slots: { default: true }
          });
        }
        $$renderer3.push(`<!--]--></svg>`);
      };
      Frame($$renderer2, {
        kind: "ExplodedLayers",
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
  });
}
export {
  ExplodedLayers as default
};
