MatrixHeatmap[$.FILENAME] = "kits/data/src/MatrixHeatmap.svelte";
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
import { matrixData } from "./matrix-heatmap.js";
import { domain, project } from "./visualization.js";
function MatrixHeatmap($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        rowAxis,
        columnAxis,
        data,
        valueDomain,
        format = number,
        label = "MatrixHeatmap",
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
      const cells = $.derived(() => matrixData(rowAxis, columnAxis, data));
      const scale = $.derived(() => domain(
        [
          0,
          ...cells().flatMap((c) => c.value === null ? [] : [c.value])
        ],
        valueDomain
      ));
      const rows = $.derived(() => cells().map((c) => ({
        ...c,
        value: c.value === null ? "Unavailable" : format(c.value)
      })));
      {
        let children = function($$renderer3, { width: w, height: h }) {
          $.validate_snippet_args($$renderer3);
          const left = Math.min(w * 0.24, Math.max(64, ...rowAxis.map((r) => r.label.length * 7 + 12)));
          const cw = (w - left - 8) / Math.max(1, columnAxis.length);
          const ch = (h - 54) / Math.max(1, rowAxis.length);
          Canvas($$renderer3, {
            width: w,
            height: h,
            label,
            children: $.prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!--[-->`);
              const each_array = $.ensure_array_like(columnAxis);
              for (let i = 0, $$length = each_array.length; i < $$length; i++) {
                let column = each_array[i];
                $$renderer4.push(`<text${$.attr("x", left + (i + 0.5) * cw)}${$.attr("y", 18)} text-anchor="middle"${$.attr("fill", mutedInk)} class="font-mono text-xs">`);
                $.push_element($$renderer4, "text", 30, 36);
                $$renderer4.push(`${$.escape(short(column.label, Math.max(4, Math.floor(cw / 7))))}</text>`);
                $.pop_element();
              }
              $$renderer4.push(`<!--]--><!--[-->`);
              const each_array_1 = $.ensure_array_like(rowAxis);
              for (let i = 0, $$length = each_array_1.length; i < $$length; i++) {
                let row = each_array_1[i];
                $$renderer4.push(`<text${$.attr("x", left - 12)}${$.attr("y", 32 + (i + 0.5) * ch)} text-anchor="end" dominant-baseline="middle"${$.attr("fill", mutedInk)} class="font-mono text-xs">`);
                $.push_element($$renderer4, "text", 32, 8);
                $$renderer4.push(`${$.escape(short(row.label, 24))}</text>`);
                $.pop_element();
                $$renderer4.push(`<!--[-->`);
                const each_array_2 = $.ensure_array_like(columnAxis);
                for (let j = 0, $$length2 = each_array_2.length; j < $$length2; j++) {
                  let column = each_array_2[j];
                  const cell = cells().find((c) => c.row === row.id && c.column === column.id);
                  const intensity = cell?.value == null ? 0 : Math.max(0, Math.min(1, project(cell.value, scale(), 0, 1)));
                  Mark($$renderer4, {
                    id: cell?.id ?? JSON.stringify([row.id, column.id]),
                    label: `${row.label} / ${column.label}: ${cell?.value == null ? "Unavailable" : format(cell.value)}`,
                    selected,
                    onselect: interactive && cell ? select : void 0,
                    children: $.prevent_snippet_stringification(($$renderer5) => {
                      $$renderer5.push(`<rect${$.attr("x", left + j * cw + 2)}${$.attr("y", 32 + i * ch + 2)}${$.attr("width", Math.max(0, cw - 4))}${$.attr("height", Math.max(0, ch - 4))}${$.attr("fill", cell?.value == null ? "none" : tint(seriesColor(cell.series, cell.color), 8 + intensity * 48))}${$.attr("stroke", selected === cell?.id ? ink : edge)}${$.attr("stroke-dasharray", cell?.value == null ? "3 3" : void 0)}>`);
                      $.push_element($$renderer5, "rect", 37, 12);
                      $$renderer5.push(`</rect>`);
                      $.pop_element();
                      $$renderer5.push(`<text${$.attr("x", left + (j + 0.5) * cw)}${$.attr("y", 32 + (i + 0.5) * ch)} text-anchor="middle" dominant-baseline="middle"${$.attr("fill", ink)} class="font-mono text-xs">`);
                      $.push_element($$renderer5, "text", 38, 12);
                      $$renderer5.push(`${$.escape(cell?.value == null ? "\u2014" : format(cell.value))}</text>`);
                      $.pop_element();
                    }),
                    $$slots: { default: true }
                  });
                }
                $$renderer4.push(`<!--]-->`);
              }
              $$renderer4.push(`<!--]--><text${$.attr("x", left)}${$.attr("y", h - 4)}${$.attr("fill", mutedInk)} class="text-xs">`);
              $.push_element($$renderer4, "text", 42, 6);
              $$renderer4.push(`${$.escape(format(scale()[0]))} \u2192 ${$.escape(format(scale()[1]))} \xB7 intensity</text>`);
              $.pop_element();
            }),
            $$slots: { default: true }
          });
        };
        $.prevent_snippet_stringification(children);
        Frame($$renderer2, {
          kind: "MatrixHeatmap",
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
    MatrixHeatmap
  );
}
MatrixHeatmap.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var MatrixHeatmap_default = MatrixHeatmap;
export {
  MatrixHeatmap_default as default
};
