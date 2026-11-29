Radar[$.FILENAME] = "kits/data/src/Radar.svelte";
import * as $ from "svelte/internal/server";
import Frame from "./internal/VisualizationFrame.svelte-component.js";
import Mark from "./internal/VisualizationMark.svelte-component.js";
import {
  edge,
  mutedInk,
  seriesColor,
  tint,
  short
} from "./visualization.js";
import Canvas from "./internal/ChartCanvas.svelte-component.js";
import { radarData, radarPoint, radarFraction } from "./radar.js";
function Radar($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        axes,
        data,
        label = "Radar",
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
      const series = $.derived(() => radarData(axes, data));
      const rows = $.derived(() => series().map((s) => ({
        ...s,
        value: axes.map((a) => `${a.label}: ${s.values[a.id] ?? "unavailable"}`).join(" \xB7 ")
      })));
      {
        let children = function($$renderer3, { width: w, height: h }) {
          $.validate_snippet_args($$renderer3);
          const cx = w / 2;
          const cy = h / 2;
          const radius = Math.max(20, Math.min(w / 2 - 130, h / 2 - 40));
          Canvas($$renderer3, {
            width: w,
            height: h,
            label,
            children: $.prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!--[-->`);
              const each_array = $.ensure_array_like([0.25, 0.5, 0.75, 1]);
              for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
                let fraction = each_array[$$index];
                $$renderer4.push(`<polygon${$.attr("points", axes.map((_, i) => {
                  const p = radarPoint(i, axes.length, fraction, cx, cy, radius);
                  return `${p.x},${p.y}`;
                }).join(" "))} fill="none"${$.attr("stroke", edge)}>`);
                $.push_element($$renderer4, "polygon", 28, 8);
                $$renderer4.push(`</polygon>`);
                $.pop_element();
              }
              $$renderer4.push(`<!--]--><!--[-->`);
              const each_array_1 = $.ensure_array_like(axes);
              for (let i = 0, $$length = each_array_1.length; i < $$length; i++) {
                let axis = each_array_1[i];
                const p = radarPoint(i, axes.length, 1, cx, cy, radius);
                const l = radarPoint(i, axes.length, 1.15, cx, cy, radius);
                $$renderer4.push(`<line${$.attr("x1", cx)}${$.attr("y1", cy)}${$.attr("x2", p.x)}${$.attr("y2", p.y)}${$.attr("stroke", edge)}>`);
                $.push_element($$renderer4, "line", 32, 8);
                $$renderer4.push(`</line>`);
                $.pop_element();
                $$renderer4.push(`<text${$.attr("x", l.x)}${$.attr("y", l.y)}${$.attr("text-anchor", Math.abs(l.x - cx) < 1 ? "middle" : l.x > cx ? "start" : "end")} dominant-baseline="middle"${$.attr("fill", mutedInk)} class="text-xs">`);
                $.push_element($$renderer4, "text", 33, 8);
                $$renderer4.push(`${$.escape(short(axis.label, 22))}</text>`);
                $.pop_element();
              }
              $$renderer4.push(`<!--]--><!--[-->`);
              const each_array_2 = $.ensure_array_like(series());
              for (let $$index_3 = 0, $$length = each_array_2.length; $$index_3 < $$length; $$index_3++) {
                let s = each_array_2[$$index_3];
                const complete = axes.every((a) => s.values[a.id] != null);
                const path = axes.map((a, i) => {
                  const v = s.values[a.id];
                  if (v == null) return "";
                  const p = radarPoint(i, axes.length, radarFraction(v, a), cx, cy, radius);
                  return `${i === 0 || s.values[axes[i - 1].id] == null ? "M" : "L"}${p.x},${p.y}`;
                }).join(" ") + (complete ? " Z" : "");
                Mark($$renderer4, {
                  id: s.id,
                  label: rows().find((r) => r.id === s.id).value,
                  selected,
                  onselect: interactive ? select : void 0,
                  children: $.prevent_snippet_stringification(($$renderer5) => {
                    $$renderer5.push(`<path${$.attr("d", path)}${$.attr("fill", complete ? tint(seriesColor(s.series, s.color), 12) : "none")}${$.attr("fill-opacity", complete ? 0.5 : 0)}${$.attr("stroke", seriesColor(s.series, s.color))}${$.attr("stroke-width", selected === s.id ? 3 : 1.5)}>`);
                    $.push_element($$renderer5, "path", 39, 10);
                    $$renderer5.push(`</path>`);
                    $.pop_element();
                    $$renderer5.push(`<!--[-->`);
                    const each_array_3 = $.ensure_array_like(axes);
                    for (let i = 0, $$length2 = each_array_3.length; i < $$length2; i++) {
                      let a = each_array_3[i];
                      if (s.values[a.id] != null) {
                        $$renderer5.push("<!--[0-->");
                        const p = radarPoint(i, axes.length, radarFraction(s.values[a.id], a), cx, cy, radius);
                        $$renderer5.push(`<circle${$.attr("cx", p.x)}${$.attr("cy", p.y)}${$.attr("r", 3)}${$.attr("fill", seriesColor(s.series, s.color))}>`);
                        $.push_element($$renderer5, "circle", 40, 137);
                        $$renderer5.push(`</circle>`);
                        $.pop_element();
                      } else {
                        $$renderer5.push("<!--[-1-->");
                      }
                      $$renderer5.push(`<!--]-->`);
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
          kind: "Radar",
          label,
          description,
          width,
          height,
          size,
          selected,
          detailHref,
          rows: rows(),
          legend: series(),
          onselect: interactive ? select : void 0,
          class: className,
          children,
          $$slots: { default: true }
        });
      }
      $.bind_props($$props, { selected });
    },
    Radar
  );
}
Radar.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Radar_default = Radar;
export {
  Radar_default as default
};
