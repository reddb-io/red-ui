Quadrant[$.FILENAME] = "kits/data/src/Quadrant.svelte";
import * as $ from "svelte/internal/server";
import { scatterAnalysis, scatterDrawing, scaleProject } from "./core/scatter-analysis.js";
import Frame from "./internal/VisualizationFrame.svelte-component.js";
import Mark from "./internal/VisualizationMark.svelte-component.js";
import Canvas from "./internal/ChartCanvas.svelte-component.js";
import { edge, ink, mutedInk, number } from "./visualization.js";
import { tokenColor } from "@reddb-io/design-system/base/recipes";
function Quadrant($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        data,
        xDomain = [0, 100],
        yDomain = [0, 100],
        thresholds,
        regions = ["High / Low", "High / High", "Low / Low", "Low / High"],
        xScale = "linear",
        yScale = "linear",
        pareto,
        pointLabels = true,
        highlights = [],
        palette,
        strokeWidth = 1.5,
        xLabel = "",
        yLabel = "",
        label = "Quadrant",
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
      const formatX = number;
      const formatY = number;
      const trend = false;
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
          $.validate_snippet_args($$renderer3);
          const drawing = scatterDrawing(model(), options(), w, h, formatX, formatY);
          Canvas($$renderer3, {
            width: w,
            height: h,
            label,
            children: $.prevent_snippet_stringification(($$renderer4) => {
              const split = thresholds ?? [
                (model().xd[0] + model().xd[1]) / 2,
                (model().yd[0] + model().yd[1]) / 2
              ];
              const sx = scaleProject(split[0], model().xd, drawing.left, drawing.right, xScale);
              const sy = scaleProject(split[1], model().yd, drawing.bottom, drawing.top, yScale);
              $$renderer4.push(`<!--[-->`);
              const each_array = $.ensure_array_like(drawing.regions);
              for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
                let region = each_array[$$index];
                $$renderer4.push(`<rect${$.attr("data-scatter-region", region.id)}${$.attr("x", region.x)}${$.attr("y", region.y)}${$.attr("width", region.width)}${$.attr("height", region.height)}${$.attr("fill", tokenColor(region.color, edge))}>`);
                $.push_element($$renderer4, "rect", 32, 51);
                $$renderer4.push(`<title>`);
                $.push_element($$renderer4, "title", 32, 197);
                $$renderer4.push(`${$.escape(region.label)}</title>`);
                $.pop_element();
                $$renderer4.push(`</rect>`);
                $.pop_element();
              }
              $$renderer4.push(`<!--]--><!--[-->`);
              const each_array_1 = $.ensure_array_like(drawing.yTicks);
              for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
                let tick = each_array_1[$$index_1];
                $$renderer4.push(`<line${$.attr("x1", drawing.left)}${$.attr("x2", drawing.right)}${$.attr("y1", tick.position)}${$.attr("y2", tick.position)}${$.attr("stroke", edge)}>`);
                $.push_element($$renderer4, "line", 33, 36);
                $$renderer4.push(`</line>`);
                $.pop_element();
                $$renderer4.push(`<text${$.attr("x", drawing.left - 8)}${$.attr("y", tick.position)} text-anchor="end" dominant-baseline="middle"${$.attr("fill", mutedInk)} class="text-xs">`);
                $.push_element($$renderer4, "text", 33, 132);
                $$renderer4.push(`${$.escape(tick.label)}</text>`);
                $.pop_element();
              }
              $$renderer4.push(`<!--]--><!--[-->`);
              const each_array_2 = $.ensure_array_like(drawing.xTicks);
              for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
                let tick = each_array_2[$$index_2];
                $$renderer4.push(`<text${$.attr("x", tick.position)}${$.attr("y", h - 24)} text-anchor="middle"${$.attr("fill", mutedInk)} class="text-xs">`);
                $.push_element($$renderer4, "text", 34, 36);
                $$renderer4.push(`${$.escape(tick.label)}</text>`);
                $.pop_element();
              }
              $$renderer4.push(`<!--]--><text${$.attr("x", drawing.left)}${$.attr("y", 16)}${$.attr("fill", mutedInk)} class="text-xs">`);
              $.push_element($$renderer4, "text", 35, 6);
              $$renderer4.push(`${$.escape(yLabel)}</text>`);
              $.pop_element();
              $$renderer4.push(`<text${$.attr("x", drawing.right)}${$.attr("y", h - 5)} text-anchor="end"${$.attr("fill", mutedInk)} class="text-xs">`);
              $.push_element($$renderer4, "text", 35, 83);
              $$renderer4.push(`${$.escape(xLabel)}</text>`);
              $.pop_element();
              $$renderer4.push(`<line${$.attr("x1", sx)}${$.attr("x2", sx)}${$.attr("y1", drawing.top)}${$.attr("y2", drawing.bottom)}${$.attr("stroke", edge)}>`);
              $.push_element($$renderer4, "line", 39, 6);
              $$renderer4.push(`</line>`);
              $.pop_element();
              $$renderer4.push(`<line${$.attr("x1", drawing.left)}${$.attr("x2", drawing.right)}${$.attr("y1", sy)}${$.attr("y2", sy)}${$.attr("stroke", edge)}>`);
              $.push_element($$renderer4, "line", 39, 80);
              $$renderer4.push(`</line>`);
              $.pop_element();
              $$renderer4.push(`<!--[-->`);
              const each_array_3 = $.ensure_array_like(regions);
              for (let i = 0, $$length = each_array_3.length; i < $$length; i++) {
                let region = each_array_3[i];
                $$renderer4.push(`<text${$.attr("x", i % 2 === 0 ? drawing.left + 8 : drawing.right - 8)}${$.attr("y", i < 2 ? drawing.top + 12 : drawing.bottom - 10)}${$.attr("text-anchor", i % 2 === 0 ? "start" : "end")}${$.attr("fill", mutedInk)} class="text-xs">`);
                $.push_element($$renderer4, "text", 40, 34);
                $$renderer4.push(`${$.escape(region)}</text>`);
                $.pop_element();
              }
              $$renderer4.push(`<!--]-->`);
              if (model().line) {
                $$renderer4.push(`<!--[0--><path data-regression=""${$.attr("d", drawing.path(model().line))} fill="none"${$.attr("stroke", mutedInk)}${$.attr("stroke-width", strokeWidth)} stroke-dasharray="5 5">`);
                $.push_element($$renderer4, "path", 41, 22);
                $$renderer4.push(`</path>`);
                $.pop_element();
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]-->`);
              if (model().frontier.length) {
                $$renderer4.push(`<!--[0--><path data-pareto=""${$.attr("d", drawing.path(model().frontier))} fill="none"${$.attr("stroke", ink)}${$.attr("stroke-width", strokeWidth)} stroke-dasharray="2 4">`);
                $.push_element($$renderer4, "path", 42, 33);
                $$renderer4.push(`<title>`);
                $.push_element($$renderer4, "title", 42, 159);
                $$renderer4.push(`Pareto frontier</title>`);
                $.pop_element();
                $$renderer4.push(`</path>`);
                $.pop_element();
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]--><!--[-->`);
              const each_array_4 = $.ensure_array_like(drawing.points);
              for (let $$index_4 = 0, $$length = each_array_4.length; $$index_4 < $$length; $$index_4++) {
                let p = each_array_4[$$index_4];
                Mark($$renderer4, {
                  id: p.id,
                  label: `${p.label}: ${formatX(data.find((item) => item.id === p.id).x)}, ${formatY(data.find((item) => item.id === p.id).y)}`,
                  selected,
                  onselect: interactive ? select : void 0,
                  children: $.prevent_snippet_stringification(($$renderer5) => {
                    $$renderer5.push(`<circle${$.attr("cx", p.x)}${$.attr("cy", p.y)}${$.attr("r", p.radius ?? 5)}${$.attr("fill", p.paint)}${$.attr("stroke", selected === p.id ? ink : p.paint)}${$.attr("stroke-width", selected === p.id ? 3 : strokeWidth)}>`);
                    $.push_element($$renderer5, "circle", 45, 10);
                    $$renderer5.push(`</circle>`);
                    $.pop_element();
                    if (p.caption) {
                      $$renderer5.push(`<!--[0--><text${$.attr("data-point-label", p.id)}${$.attr("x", p.caption.x)}${$.attr("y", p.caption.y)}${$.attr("text-anchor", p.caption.anchor)}${$.attr("fill", ink)} class="text-xs">`);
                      $.push_element($$renderer5, "text", 46, 25);
                      $$renderer5.push(`${$.escape(p.caption.text)}</text>`);
                      $.pop_element();
                    } else {
                      $$renderer5.push("<!--[-1-->");
                    }
                    $$renderer5.push(`<!--]-->`);
                  }),
                  $$slots: { default: true }
                });
              }
              $$renderer4.push(`<!--]-->`);
            }),
            $$slots: { default: true }
          });
        };
        $.prevent_snippet_stringification(children);
        Frame($$renderer2, {
          kind: "Quadrant",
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
    Quadrant
  );
}
Quadrant.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Quadrant_default = Quadrant;
export {
  Quadrant_default as default
};
