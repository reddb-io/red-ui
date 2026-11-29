Waterfall[$.FILENAME] = "kits/data/src/Waterfall.svelte";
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
import { waterfallSteps } from "./waterfall.js";
import { domain, project, ticks } from "./visualization.js";
function Waterfall($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        data,
        format = number,
        label = "Waterfall",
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
      const steps = $.derived(() => waterfallSteps(data));
      const yd = $.derived(() => domain([0, ...steps().flatMap((s) => [s.start, s.end])]));
      const rows = $.derived(() => steps().map((s) => ({
        ...s,
        value: format(s.amount),
        description: `${s.kind} \xB7 balance ${format(s.end)}`
      })));
      {
        let children = function($$renderer3, { width: w, height: h }) {
          $.validate_snippet_args($$renderer3);
          const left = Math.min(w * 0.2, Math.max(44, ...ticks(yd()).map((v) => format(v).length * 7 + 12)));
          const bottom = h - 50;
          const band = (w - left - 12) / Math.max(1, steps().length);
          Canvas($$renderer3, {
            width: w,
            height: h,
            label,
            children: $.prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!--[-->`);
              const each_array = $.ensure_array_like(ticks(yd()));
              for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
                let tick = each_array[$$index];
                const y = project(tick, yd(), bottom, 28);
                $$renderer4.push(`<line${$.attr("x1", left)}${$.attr("x2", w - 12)}${$.attr("y1", y)}${$.attr("y2", y)}${$.attr("stroke", edge)}>`);
                $.push_element($$renderer4, "line", 29, 68);
                $$renderer4.push(`</line>`);
                $.pop_element();
                $$renderer4.push(`<text${$.attr("x", left - 8)}${$.attr("y", y)} text-anchor="end" dominant-baseline="middle"${$.attr("fill", mutedInk)} class="font-mono text-xs">`);
                $.push_element($$renderer4, "text", 29, 123);
                $$renderer4.push(`${$.escape(format(tick))}</text>`);
                $.pop_element();
              }
              $$renderer4.push(`<!--]--><!--[-->`);
              const each_array_1 = $.ensure_array_like(steps());
              for (let i = 0, $$length = each_array_1.length; i < $$length; i++) {
                let step = each_array_1[i];
                const x = left + i * band + band * 0.13;
                const y1 = project(step.start, yd(), bottom, 28);
                const y2 = project(step.end, yd(), bottom, 28);
                Mark($$renderer4, {
                  id: step.id,
                  label: `${step.label}: ${format(step.amount)}, balance ${format(step.end)}`,
                  selected,
                  onselect: interactive ? select : void 0,
                  children: $.prevent_snippet_stringification(($$renderer5) => {
                    $$renderer5.push(`<rect${$.attr("x", x)}${$.attr("y", Math.min(y1, y2))}${$.attr("width", band * 0.74)}${$.attr("height", Math.max(1, Math.abs(y2 - y1)))}${$.attr("fill", step.kind !== "delta" ? tint(seriesColor(step.series, step.color), 30) : step.amount < 0 ? "var(--reddb-color-background)" : tint(seriesColor(step.series, step.color), 14))}${$.attr("stroke", selected === step.id ? ink : seriesColor(step.series, step.color))}${$.attr("stroke-width", selected === step.id ? 2.5 : 1.5)}>`);
                    $.push_element($$renderer5, "rect", 33, 10);
                    $$renderer5.push(`</rect>`);
                    $.pop_element();
                    $$renderer5.push(`<text${$.attr("x", x + band * 0.37)}${$.attr("y", Math.min(y1, y2) - 8)} text-anchor="middle"${$.attr("fill", ink)} class="font-mono text-xs">`);
                    $.push_element($$renderer5, "text", 34, 10);
                    $$renderer5.push(`${$.escape(step.kind === "delta" && step.amount > 0 ? "+" : "")}${$.escape(format(step.amount))}</text>`);
                    $.pop_element();
                    $$renderer5.push(`<text${$.attr("x", x + band * 0.37)}${$.attr("y", bottom + 20)} text-anchor="middle"${$.attr("fill", mutedInk)} class="text-xs">`);
                    $.push_element($$renderer5, "text", 35, 10);
                    $$renderer5.push(`${$.escape(short(step.label, Math.max(5, Math.floor(band / 7))))}</text>`);
                    $.pop_element();
                  }),
                  $$slots: { default: true }
                });
                $$renderer4.push(`<!---->`);
                if (i < steps().length - 1) {
                  $$renderer4.push(`<!--[0--><line${$.attr("x1", x + band * 0.74)}${$.attr("x2", x + band)}${$.attr("y1", y2)}${$.attr("y2", y2)}${$.attr("stroke", mutedInk)}>`);
                  $.push_element($$renderer4, "line", 37, 30);
                  $$renderer4.push(`</line>`);
                  $.pop_element();
                } else {
                  $$renderer4.push("<!--[-1-->");
                }
                $$renderer4.push(`<!--]-->`);
              }
              $$renderer4.push(`<!--]-->`);
            }),
            $$slots: { default: true }
          });
        };
        $.prevent_snippet_stringification(children);
        Frame($$renderer2, {
          kind: "Waterfall",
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
    Waterfall
  );
}
Waterfall.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Waterfall_default = Waterfall;
export {
  Waterfall_default as default
};
