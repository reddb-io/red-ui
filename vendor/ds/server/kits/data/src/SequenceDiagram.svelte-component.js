import * as $ from "svelte/internal/server";
import Frame from "./internal/VisualizationFrame.svelte-component.js";
import Mark from "./internal/VisualizationMark.svelte-component.js";
import {
  edge,
  ink,
  mutedInk,
  surface,
  seriesColor,
  short
} from "./visualization.js";
import { sequenceData } from "./sequence-diagram.js";
function SequenceDiagram($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      data,
      label = "SequenceDiagram",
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
    const sequence = $.derived(() => sequenceData(data));
    const rows = $.derived(() => sequence().messages.map((m) => ({
      ...m,
      value: `${m.source} \u2192 ${m.target}`,
      description: m.kind ?? "call"
    })));
    {
      let children = function($$renderer3, { width: w, height: h }) {
        const band = w / Math.max(1, sequence().participants.length);
        const step = (h - 90) / Math.max(1, sequence().messages.length);
        $$renderer3.push(`<svg xmlns="http://www.w3.org/2000/svg"${$.attr("width", w)}${$.attr("height", h)}${$.attr("viewBox", `0 0 ${w} ${h}`)} role="group"${$.attr("aria-label", label)}><title>${$.escape(label)}</title><!--[-->`);
        const each_array = $.ensure_array_like(sequence().participants);
        for (let i = 0, $$length = each_array.length; i < $$length; i++) {
          let p = each_array[i];
          const x = (i + 0.5) * band;
          $$renderer3.push(`<rect${$.attr("x", x - band * 0.4)}${$.attr("y", 8)}${$.attr("width", band * 0.8)}${$.attr("height", 34)}${$.attr("rx", 4)}${$.attr("fill", surface)}${$.attr("stroke", edge)}></rect><text${$.attr("x", x)}${$.attr("y", 30)} text-anchor="middle"${$.attr("fill", ink)} class="text-xs font-medium">${$.escape(short(p.label, Math.floor(band / 8)))}</text><line${$.attr("x1", x)}${$.attr("x2", x)}${$.attr("y1", 42)}${$.attr("y2", h - 8)}${$.attr("stroke", edge)} stroke-dasharray="4 4"></line>`);
        }
        $$renderer3.push(`<!--]--><!--[-->`);
        const each_array_1 = $.ensure_array_like(sequence().messages);
        for (let i = 0, $$length = each_array_1.length; i < $$length; i++) {
          let m = each_array_1[i];
          const sx = (sequence().participants.findIndex((p) => p.id === m.source) + 0.5) * band;
          const tx = (sequence().participants.findIndex((p) => p.id === m.target) + 0.5) * band;
          const y = 76 + i * step;
          const sign = tx >= sx ? 1 : -1;
          Mark($$renderer3, {
            id: m.id,
            label: `${m.label}: ${m.source} \u2192 ${m.target}`,
            selected,
            onselect: interactive ? select : void 0,
            children: ($$renderer4) => {
              if (sx === tx) {
                $$renderer4.push(`<!--[0--><path${$.attr("d", `M${sx},${y} h32 v16 h-32`)} fill="none"${$.attr("stroke", seriesColor(m.series, m.color))}></path>`);
              } else {
                $$renderer4.push(`<!--[-1--><line${$.attr("x1", sx)}${$.attr("x2", tx)}${$.attr("y1", y)}${$.attr("y2", y)}${$.attr("stroke", seriesColor(m.series, m.color))}${$.attr("stroke-width", selected === m.id ? 2.5 : 1.5)}${$.attr("stroke-dasharray", m.kind === "return" ? "5 4" : void 0)}></line>`);
              }
              $$renderer4.push(`<!--]--><path${$.attr("d", `M${tx - sign * 7},${y - 4} L${tx},${y} L${tx - sign * 7},${y + 4}`)}${$.attr("fill", m.kind === "async" ? "none" : seriesColor(m.series, m.color))}${$.attr("stroke", seriesColor(m.series, m.color))}></path><text${$.attr("x", (sx + tx) / 2 + (sx === tx ? 38 : 0))}${$.attr("y", y - 9)}${$.attr("text-anchor", sx === tx ? "start" : "middle")}${$.attr("fill", selected === m.id ? ink : mutedInk)} class="text-xs">${$.escape(short(m.label, Math.max(12, Math.floor(Math.abs(tx - sx) / 7))))}</text>`);
            },
            $$slots: { default: true }
          });
        }
        $$renderer3.push(`<!--]--></svg>`);
      };
      Frame($$renderer2, {
        kind: "SequenceDiagram",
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
  SequenceDiagram as default
};
