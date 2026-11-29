import * as $ from "svelte/internal/server";
import { circularModel } from "../core/circular-chart.js";
import Canvas from "./ChartCanvas.svelte-component.js";
import Mark from "./VisualizationMark.svelte-component.js";
import { RadialContent } from "@reddb-io/design-system/base";
function CircularPlot($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      data,
      label,
      thickness,
      selected,
      palette,
      labels,
      format,
      height,
      center,
      onselect
    } = $$props;
    let width = 640;
    let measuredHeight = 320;
    const model = $.derived(() => circularModel(data, thickness, selected, palette));
    const diameter = $.derived(() => Math.max(1, Math.min(width, measuredHeight) - 16));
    const centerSize = $.derived(() => diameter() * (1 - (thickness ?? 1)) * 0.9);
    $$renderer2.push(`<div role="group"${$.attr("aria-label", `${label} slices`)} data-circular-plot="" class="relative grid min-h-0 min-w-0 flex-1 place-items-center"${$.attr_style("", { height })}>`);
    Canvas($$renderer2, {
      width,
      height: measuredHeight,
      label,
      children: ($$renderer3) => {
        $$renderer3.push(`<!--[-->`);
        const each_array = $.ensure_array_like(model().slices.filter((slice) => slice.path));
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let slice = each_array[$$index];
          Mark($$renderer3, {
            id: slice.id,
            label: `${slice.label}: ${format(slice.value)} (${(slice.fraction * 100).toFixed(1)}%)`,
            selected: selected ?? "",
            onselect,
            children: ($$renderer4) => {
              $$renderer4.push(`<path${$.attr("data-slice", slice.id)}${$.attr("d", slice.path)}${$.attr("transform", `translate(${width / 2} ${measuredHeight / 2}) scale(${diameter() / 200})`)}${$.attr("fill", slice.paint)}${$.attr("stroke", selected === slice.id ? "var(--reddb-color-foreground)" : "var(--reddb-color-background)")}${$.attr("stroke-width", selected === slice.id ? 2 : 1)}></path>`);
            },
            $$slots: { default: true }
          });
          $$renderer3.push(`<!---->`);
          if (labels !== "none" && slice.fraction >= 0.08 && diameter() >= 160) {
            $$renderer3.push(`<!--[0--><text${$.attr("x", width / 2 + slice.centroid[0] * diameter() / 200)}${$.attr("y", measuredHeight / 2 + slice.centroid[1] * diameter() / 200)} text-anchor="middle" dominant-baseline="middle" fill="var(--reddb-color-foreground)" stroke="var(--reddb-color-background)" stroke-width="3" paint-order="stroke" class="pointer-events-none text-caption">${$.escape(labels === "percent" ? `${(slice.fraction * 100).toFixed(0)}%` : format(slice.value))}</text>`);
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]-->`);
        }
        $$renderer3.push(`<!--]-->`);
      },
      $$slots: { default: true }
    });
    $$renderer2.push(`<!----> `);
    if (thickness !== void 0) {
      $$renderer2.push(`<!--[0--><div data-donut-center="" class="pointer-events-none absolute grid place-items-center overflow-hidden"${$.attr_style("", { width: `${centerSize()}px`, height: `${centerSize()}px` })}>`);
      if (center) {
        $$renderer2.push("<!--[0-->");
        center($$renderer2, model().reading);
        $$renderer2.push(`<!---->`);
      } else {
        $$renderer2.push("<!--[-1-->");
        RadialContent($$renderer2, {
          title: model().reading.total ? model().reading.selected?.label ?? "Total" : "No contributions",
          value: format(model().reading.value)
        });
      }
      $$renderer2.push(`<!--]--></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (!model().reading.total && thickness === void 0) {
      $$renderer2.push(`<!--[0--><span data-circular-empty="" class="absolute text-caption text-ink-muted">No contributions</span>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  CircularPlot as default
};
