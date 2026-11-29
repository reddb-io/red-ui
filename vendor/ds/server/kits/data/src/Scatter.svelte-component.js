import * as $ from "svelte/internal/server";
import { scatterAnalysis, scatterDrawing } from "./core/scatter-analysis.js";
import Frame from "./internal/VisualizationFrame.svelte-component.js";
import Mark from "./internal/VisualizationMark.svelte-component.js";
import Canvas from "./internal/ChartCanvas.svelte-component.js";
import { edge, ink, mutedInk, number } from "./visualization.js";
import { tokenColor } from "@reddb-io/design-system/base/recipes";
function Scatter($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      data,
      xDomain,
      yDomain,
      trend = false,
      formatX = number,
      formatY = number,
      xScale = "linear",
      yScale = "linear",
      pareto,
      pointLabels = false,
      highlights = [],
      palette,
      strokeWidth = 1.5,
      xLabel = "",
      yLabel = "",
      label = "Scatter",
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
    const options = $.derived(() => ({
      xScale,
      yScale,
      pareto,
      pointLabels,
      highlights,
      palette,
      strokeWidth
    }));
    const model = $.derived(() => scatterAnalysis(data, options(), xDomain, yDomain, trend));
    const rows = $.derived(() => model().points.map((p) => ({ ...p, value: `${formatX(p.x)} / ${formatY(p.y)}` })));
    function select(id) {
      selected = id;
      onselectedchange?.(id);
    }
    {
      let children = function($$renderer3, { width: w, height: h }) {
        const drawing = scatterDrawing(model(), options(), w, h, formatX, formatY);
        Canvas($$renderer3, {
          width: w,
          height: h,
          label,
          children: ($$renderer4) => {
            $$renderer4.push(`<!--[-->`);
            const each_array = $.ensure_array_like(drawing.regions);
            for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
              let region = each_array[$$index];
              $$renderer4.push(`<rect${$.attr("data-scatter-region", region.id)}${$.attr("x", region.x)}${$.attr("y", region.y)}${$.attr("width", region.width)}${$.attr("height", region.height)}${$.attr("fill", tokenColor(region.color, edge))}><title>${$.escape(region.label)}</title></rect>`);
            }
            $$renderer4.push(`<!--]--><!--[-->`);
            const each_array_1 = $.ensure_array_like(drawing.yTicks);
            for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
              let tick = each_array_1[$$index_1];
              $$renderer4.push(`<line${$.attr("x1", drawing.left)}${$.attr("x2", drawing.right)}${$.attr("y1", tick.position)}${$.attr("y2", tick.position)}${$.attr("stroke", edge)}></line><text${$.attr("x", drawing.left - 8)}${$.attr("y", tick.position)} text-anchor="end" dominant-baseline="middle"${$.attr("fill", mutedInk)} class="text-xs">${$.escape(tick.label)}</text>`);
            }
            $$renderer4.push(`<!--]--><!--[-->`);
            const each_array_2 = $.ensure_array_like(drawing.xTicks);
            for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
              let tick = each_array_2[$$index_2];
              $$renderer4.push(`<text${$.attr("x", tick.position)}${$.attr("y", h - 24)} text-anchor="middle"${$.attr("fill", mutedInk)} class="text-xs">${$.escape(tick.label)}</text>`);
            }
            $$renderer4.push(`<!--]--><text${$.attr("x", drawing.left)}${$.attr("y", 16)}${$.attr("fill", mutedInk)} class="text-xs">${$.escape(yLabel)}</text><text${$.attr("x", drawing.right)}${$.attr("y", h - 5)} text-anchor="end"${$.attr("fill", mutedInk)} class="text-xs">${$.escape(xLabel)}</text>`);
            if (model().line) {
              $$renderer4.push(`<!--[0--><path data-regression=""${$.attr("d", drawing.path(model().line))} fill="none"${$.attr("stroke", mutedInk)}${$.attr("stroke-width", strokeWidth)} stroke-dasharray="5 5"></path>`);
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]-->`);
            if (model().frontier.length) {
              $$renderer4.push(`<!--[0--><path data-pareto=""${$.attr("d", drawing.path(model().frontier))} fill="none"${$.attr("stroke", ink)}${$.attr("stroke-width", strokeWidth)} stroke-dasharray="2 4"><title>Pareto frontier</title></path>`);
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--><!--[-->`);
            const each_array_3 = $.ensure_array_like(drawing.points);
            for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
              let p = each_array_3[$$index_3];
              Mark($$renderer4, {
                id: p.id,
                label: `${p.label}: ${formatX(data.find((item) => item.id === p.id).x)}, ${formatY(data.find((item) => item.id === p.id).y)}`,
                selected,
                onselect: interactive ? select : void 0,
                children: ($$renderer5) => {
                  $$renderer5.push(`<circle${$.attr("cx", p.x)}${$.attr("cy", p.y)}${$.attr("r", p.radius ?? 5)}${$.attr("fill", p.paint)}${$.attr("stroke", selected === p.id ? ink : p.paint)}${$.attr("stroke-width", selected === p.id ? 3 : strokeWidth)}></circle>`);
                  if (p.caption) {
                    $$renderer5.push(`<!--[0--><text${$.attr("data-point-label", p.id)}${$.attr("x", p.caption.x)}${$.attr("y", p.caption.y)}${$.attr("text-anchor", p.caption.anchor)}${$.attr("fill", ink)} class="text-xs">${$.escape(p.caption.text)}</text>`);
                  } else {
                    $$renderer5.push("<!--[-1-->");
                  }
                  $$renderer5.push(`<!--]-->`);
                },
                $$slots: { default: true }
              });
            }
            $$renderer4.push(`<!--]-->`);
          },
          $$slots: { default: true }
        });
      };
      Frame($$renderer2, {
        kind: "Scatter",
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
  Scatter as default
};
