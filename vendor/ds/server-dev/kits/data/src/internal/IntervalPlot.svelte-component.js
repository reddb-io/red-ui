IntervalPlot[$.FILENAME] = "kits/data/src/internal/IntervalPlot.svelte";
import * as $ from "svelte/internal/server";
import { scheduleOverlays, clippedWindow, markerPaint } from "../core/schedule-overlays.js";
import { quietControl } from "@reddb-io/design-system/base";
import { visualizationControls } from "../visualization-controls.variants.js";
import Frame from "./VisualizationFrame.svelte-component.js";
import Canvas from "./ChartCanvas.svelte-component.js";
import Mark from "./VisualizationMark.svelte-component.js";
import { intervalRows, intervalDomain } from "../intervals.js";
import {
  edge,
  ink,
  mutedInk,
  seriesColor,
  tint,
  project,
  ticks,
  number,
  short
} from "../visualization.js";
function IntervalPlot($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const controls = visualizationControls();
      let {
        data,
        kind,
        label,
        description,
        width,
        height,
        size,
        selected = "",
        onselectedchange,
        interactive = true,
        detailHref,
        class: className = "",
        timeDomain,
        formatTime = number,
        formatDuration = number,
        collapsed = [],
        oncollapsedchange,
        markers = [],
        windows = [],
        showDetails = true
      } = $$props;
      let zoom = 1;
      let offset = 0;
      const overlays = $.derived(() => scheduleOverlays(markers, windows, data.map((item) => item.id)));
      const visible = $.derived(() => intervalRows(data, collapsed));
      const full = $.derived(() => intervalDomain(data, timeDomain));
      const view = $.derived(() => [
        full()[0] + (full()[1] - full()[0]) * (1 - 1 / zoom) * offset,
        full()[0] + (full()[1] - full()[0]) * (1 - 1 / zoom) * offset + (full()[1] - full()[0]) / zoom
      ]);
      const rows = $.derived(() => visible().map((d) => ({
        ...d,
        value: formatDuration(d.end - d.start),
        description: `${formatTime(d.start)} \u2192 ${formatTime(d.end)} \xB7 ${d.tone ?? "neutral"}`
      })));
      const active = $.derived(() => data.find((d) => d.id === selected));
      const parents = $.derived(() => data.filter((d) => data.some((c) => c.parentId === d.id)));
      function select(id) {
        selected = id;
        onselectedchange?.(id);
      }
      function toggle(id) {
        collapsed = collapsed.includes(id) ? collapsed.filter((x) => x !== id) : [...collapsed, id];
        oncollapsedchange?.(collapsed);
      }
      {
        let children = function($$renderer3, { width: w, height: h, unit }) {
          $.validate_snippet_args($$renderer3);
          const left = Math.min(w * 0.38, Math.max(128, ...visible().map((d) => Math.min(28, d.label.length + d.depth * 2) * 7 + 24)));
          const rowHeight = Math.max(unit * 0.8125, Math.min(unit * 1.125, (h - 42) / Math.max(1, visible().length)));
          const actualHeight = Math.max(h, 42 + visible().length * rowHeight);
          Canvas($$renderer3, {
            width: w,
            height: actualHeight,
            label,
            children: $.prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!--[-->`);
              const each_array = $.ensure_array_like(overlays().windows);
              for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
                let window = each_array[$$index];
                const range = clippedWindow(window.start, window.end, view());
                const row = window.intervalId === void 0 ? -1 : visible().findIndex((item) => item.id === window.intervalId);
                if (range && (window.intervalId === void 0 || row >= 0)) {
                  $$renderer4.push("<!--[0-->");
                  const wx = project(range[0], view(), left, w - 12);
                  const ww = project(range[1], view(), left, w - 12) - wx;
                  $$renderer4.push(`<rect${$.attr("data-schedule-window", window.id)}${$.attr("x", wx)}${$.attr("y", row < 0 ? 28 : 32 + row * rowHeight)}${$.attr("width", ww)}${$.attr("height", row < 0 ? actualHeight - 28 : rowHeight)} fill="var(--reddb-color-muted)"${$.attr("stroke", edge)} stroke-dasharray="3 3">`);
                  $.push_element($$renderer4, "rect", 38, 10);
                  $$renderer4.push(`<title>`);
                  $.push_element($$renderer4, "title", 38, 225);
                  $$renderer4.push(`${$.escape(window.label)}: ${$.escape(formatTime(window.start))} \u2192 ${$.escape(formatTime(window.end))}</title>`);
                  $.pop_element();
                  $$renderer4.push(`</rect>`);
                  $.pop_element();
                } else {
                  $$renderer4.push("<!--[-1-->");
                }
                $$renderer4.push(`<!--]-->`);
              }
              $$renderer4.push(`<!--]--><!--[-->`);
              const each_array_1 = $.ensure_array_like(ticks(view()));
              for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
                let tick = each_array_1[$$index_1];
                const x = project(tick, view(), left, w - 12);
                $$renderer4.push(`<line${$.attr("x1", x)}${$.attr("x2", x)}${$.attr("y1", 28)}${$.attr("y2", actualHeight)}${$.attr("stroke", edge)}>`);
                $.push_element($$renderer4, "line", 43, 8);
                $$renderer4.push(`</line>`);
                $.pop_element();
                $$renderer4.push(`<text${$.attr("x", x)}${$.attr("y", 16)} text-anchor="middle"${$.attr("fill", mutedInk)} class="font-mono text-xs">`);
                $.push_element($$renderer4, "text", 44, 8);
                $$renderer4.push(`${$.escape(formatTime(kind === "TraceWaterfall" ? tick - full()[0] : tick))}</text>`);
                $.pop_element();
              }
              $$renderer4.push(`<!--]--><!--[-->`);
              const each_array_2 = $.ensure_array_like(visible());
              for (let i = 0, $$length = each_array_2.length; i < $$length; i++) {
                let item = each_array_2[i];
                const y = 36 + i * rowHeight;
                const x = project(item.start, view(), left, w - 12);
                const end = project(item.end, view(), left, w - 12);
                const color = item.tone && item.tone !== "neutral" ? `var(--reddb-color-feedback-${item.tone}-foreground)` : seriesColor(item.series, item.color);
                $$renderer4.push(`<line${$.attr("x1", 0)}${$.attr("x2", w)}${$.attr("y1", y + rowHeight - 4)}${$.attr("y2", y + rowHeight - 4)}${$.attr("stroke", edge)}>`);
                $.push_element($$renderer4, "line", 49, 8);
                $$renderer4.push(`</line>`);
                $.pop_element();
                if (kind === "Gantt") {
                  $$renderer4.push(`<!--[0--><!--[-->`);
                  const each_array_3 = $.ensure_array_like(item.dependencies ?? []);
                  for (let $$index_2 = 0, $$length2 = each_array_3.length; $$index_2 < $$length2; $$index_2++) {
                    let dep = each_array_3[$$index_2];
                    const source = visible().find((d) => d.id === dep);
                    const si = visible().findIndex((d) => d.id === dep);
                    if (source) {
                      $$renderer4.push("<!--[0-->");
                      const dx = project(source.end, view(), left, w - 12);
                      if (dx >= left && dx <= w - 12 && x >= left && x <= w - 12) {
                        $$renderer4.push(`<!--[0--><path${$.attr("d", `M${dx},${36 + si * rowHeight + 8} H${Math.min(w - 8, dx + 8)} V${y + 8} H${x}`)} fill="none"${$.attr("stroke", mutedInk)} stroke-dasharray="3 3">`);
                        $.push_element($$renderer4, "path", 55, 56);
                        $$renderer4.push(`</path>`);
                        $.pop_element();
                      } else {
                        $$renderer4.push("<!--[-1-->");
                      }
                      $$renderer4.push(`<!--]-->`);
                    } else {
                      $$renderer4.push("<!--[-1-->");
                    }
                    $$renderer4.push(`<!--]-->`);
                  }
                  $$renderer4.push(`<!--]-->`);
                } else {
                  $$renderer4.push("<!--[-1-->");
                }
                $$renderer4.push(`<!--]-->`);
                Mark($$renderer4, {
                  id: item.id,
                  label: `${item.label}: ${formatDuration(item.end - item.start)} \xB7 ${item.tone ?? "neutral"}`,
                  selected,
                  onselect: interactive ? select : void 0,
                  children: $.prevent_snippet_stringification(($$renderer5) => {
                    $$renderer5.push(`<text${$.attr("x", item.depth * 12 + 4)}${$.attr("y", y + 12)}${$.attr("fill", ink)} class="text-xs">`);
                    $.push_element($$renderer5, "text", 60, 10);
                    $$renderer5.push(`${$.escape(short(item.label, Math.max(6, Math.floor((left - item.depth * 12 - 16) / 7))))}</text>`);
                    $.pop_element();
                    if (end >= left && x <= w - 12) {
                      $$renderer5.push("<!--[0-->");
                      const startX = Math.max(left, x);
                      const bw = Math.max(2, Math.min(w - 12, end) - startX);
                      $$renderer5.push(`<rect${$.attr("x", startX)}${$.attr("y", y)}${$.attr("width", bw)}${$.attr("height", 18)}${$.attr("rx", 3)}${$.attr("fill", tint(color, selected === item.id ? 40 : 18))}${$.attr("stroke", color)}${$.attr("stroke-width", selected === item.id ? 2 : 1)}>`);
                      $.push_element($$renderer5, "rect", 63, 12);
                      $$renderer5.push(`</rect>`);
                      $.pop_element();
                      if (item.progress !== void 0) {
                        $$renderer5.push(`<!--[0--><rect${$.attr("x", startX)}${$.attr("y", y + 14)}${$.attr("width", bw * item.progress)}${$.attr("height", 4)}${$.attr("fill", color)}>`);
                        $.push_element($$renderer5, "rect", 64, 43);
                        $$renderer5.push(`</rect>`);
                        $.pop_element();
                      } else {
                        $$renderer5.push("<!--[-1-->");
                      }
                      $$renderer5.push(`<!--]-->`);
                      if (bw > 76) {
                        $$renderer5.push(`<!--[0--><text${$.attr("x", startX + 6)}${$.attr("y", y + 12)}${$.attr("fill", ink)} class="font-mono text-xs">`);
                        $.push_element($$renderer5, "text", 65, 23);
                        $$renderer5.push(`${$.escape(formatDuration(item.end - item.start))}</text>`);
                        $.pop_element();
                      } else {
                        $$renderer5.push("<!--[-1-->");
                      }
                      $$renderer5.push(`<!--]-->`);
                      if (item.tone === "danger") {
                        $$renderer5.push(`<!--[0--><text${$.attr("x", Math.min(w - 22, startX + bw - 10))}${$.attr("y", y + 12)}${$.attr("fill", color)} class="text-xs font-medium">`);
                        $.push_element($$renderer5, "text", 66, 38);
                        $$renderer5.push(`!</text>`);
                        $.pop_element();
                      } else {
                        $$renderer5.push("<!--[-1-->");
                      }
                      $$renderer5.push(`<!--]-->`);
                    } else {
                      $$renderer5.push("<!--[-1-->");
                    }
                    $$renderer5.push(`<!--]-->`);
                  }),
                  $$slots: { default: true }
                });
                $$renderer4.push(`<!---->`);
              }
              $$renderer4.push(`<!--]--><!--[-->`);
              const each_array_4 = $.ensure_array_like(overlays().markers.filter((marker) => marker.time >= view()[0] && marker.time <= view()[1]));
              for (let $$index_4 = 0, $$length = each_array_4.length; $$index_4 < $$length; $$index_4++) {
                let marker = each_array_4[$$index_4];
                const mx = project(marker.time, view(), left, w - 12);
                $$renderer4.push(`<g class="pointer-events-none"${$.attr("data-schedule-marker", marker.id)}>`);
                $.push_element($$renderer4, "g", 72, 8);
                $$renderer4.push(`<line${$.attr("x1", mx)}${$.attr("x2", mx)}${$.attr("y1", 28)}${$.attr("y2", actualHeight)}${$.attr("stroke", markerPaint(marker.tone))}${$.attr("stroke-width", 2)} stroke-dasharray="4 3">`);
                $.push_element($$renderer4, "line", 73, 10);
                $$renderer4.push(`</line>`);
                $.pop_element();
                $$renderer4.push(`<text${$.attr("x", mx)}${$.attr("y", 30)}${$.attr("text-anchor", mx > (left + w) / 2 ? "end" : "start")}${$.attr("fill", markerPaint(marker.tone))} class="text-xs">`);
                $.push_element($$renderer4, "text", 74, 10);
                $$renderer4.push(`${$.escape(marker.label)}</text>`);
                $.pop_element();
                $$renderer4.push(`<title>`);
                $.push_element($$renderer4, "title", 75, 10);
                $$renderer4.push(`${$.escape(marker.label)}: ${$.escape(formatTime(marker.time))}</title>`);
                $.pop_element();
                $$renderer4.push(`</g>`);
                $.pop_element();
              }
              $$renderer4.push(`<!--]-->`);
            }),
            $$slots: { default: true }
          });
        };
        $.prevent_snippet_stringification(children);
        Frame($$renderer2, {
          kind,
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
      $$renderer2.push(`<!----> `);
      if (overlays().markers.length || overlays().windows.length) {
        $$renderer2.push(`<!--[0--><ul${$.attr("aria-label", `${label} schedule references`)} class="m-0 mt-[var(--reddb-spatial-gap-sm)] flex list-none flex-wrap gap-[var(--reddb-spatial-gap-md)] p-0 text-caption text-ink-muted">`);
        $.push_element($$renderer2, "ul", 82, 2);
        $$renderer2.push(`<!--[-->`);
        const each_array_5 = $.ensure_array_like(overlays().markers);
        for (let $$index_5 = 0, $$length = each_array_5.length; $$index_5 < $$length; $$index_5++) {
          let marker = each_array_5[$$index_5];
          $$renderer2.push(`<li>`);
          $.push_element($$renderer2, "li", 83, 50);
          $$renderer2.push(`${$.escape(marker.label)}: ${$.escape(formatTime(marker.time))}</li>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--> <!--[-->`);
        const each_array_6 = $.ensure_array_like(overlays().windows);
        for (let $$index_6 = 0, $$length = each_array_6.length; $$index_6 < $$length; $$index_6++) {
          let window = each_array_6[$$index_6];
          $$renderer2.push(`<li>`);
          $.push_element($$renderer2, "li", 84, 50);
          $$renderer2.push(`${$.escape(window.label)}: ${$.escape(formatTime(window.start))} \u2192 ${$.escape(formatTime(window.end))}</li>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--></ul>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (interactive) {
        $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(controls.root()))}>`);
        $.push_element($$renderer2, "div", 88, 2);
        $$renderer2.push(`<label${$.attr_class($.clsx(controls.field()))}>`);
        $.push_element($$renderer2, "label", 89, 4);
        $$renderer2.push(`Zoom <input${$.attr("aria-label", `${label} zoom`)} type="range"${$.attr_class($.clsx(controls.range()))} min="1" max="16" step="1"${$.attr("value", zoom)}/>`);
        $.push_element($$renderer2, "input", 89, 41);
        $.pop_element();
        $$renderer2.push(`<span class="font-mono">`);
        $.push_element($$renderer2, "span", 89, 160);
        $$renderer2.push(`${$.escape(zoom)}\xD7</span>`);
        $.pop_element();
        $$renderer2.push(`</label>`);
        $.pop_element();
        $$renderer2.push(` `);
        if (zoom > 1) {
          $$renderer2.push(`<!--[0--><label${$.attr_class($.clsx(controls.field()))}>`);
          $.push_element($$renderer2, "label", 90, 16);
          $$renderer2.push(`Position <input${$.attr("aria-label", `${label} position`)} type="range"${$.attr_class($.clsx(controls.range()))} min="0" max="1" step="0.01"${$.attr("value", offset)}/>`);
          $.push_element($$renderer2, "input", 90, 57);
          $.pop_element();
          $$renderer2.push(`</label>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> <!--[-->`);
        const each_array_7 = $.ensure_array_like(parents());
        for (let $$index_7 = 0, $$length = each_array_7.length; $$index_7 < $$length; $$index_7++) {
          let parent = each_array_7[$$index_7];
          $$renderer2.push(`<button type="button"${$.attr("aria-expanded", !collapsed.includes(parent.id))}${$.attr_class($.clsx(quietControl({
            class: controls.action({
              class: "cursor-pointer underline focus-visible:outline-2 focus-visible:outline-focus"
            })
          })))}>`);
          $.push_element($$renderer2, "button", 91, 29);
          $$renderer2.push(`${$.escape(collapsed.includes(parent.id) ? "Expand" : "Collapse")} ${$.escape(parent.label)}</button>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--></div>`);
        $.pop_element();
        $$renderer2.push(` `);
        if (active() && showDetails) {
          $$renderer2.push(`<!--[0--><section${$.attr("aria-label", `${active().label} details`)} class="mt-[var(--reddb-spatial-gap-md)] border-t border-muted pt-[var(--reddb-spatial-inset-md)] text-xs">`);
          $.push_element($$renderer2, "section", 94, 4);
          $$renderer2.push(`<p class="m-0 font-medium">`);
          $.push_element($$renderer2, "p", 95, 6);
          $$renderer2.push(`${$.escape(active().label)} \xB7 ${$.escape(formatDuration(active().end - active().start))} \xB7 ${$.escape(active().tone ?? "neutral")}</p>`);
          $.pop_element();
          $$renderer2.push(` `);
          if (active().description) {
            $$renderer2.push(`<!--[0--><p class="text-ink-muted">`);
            $.push_element($$renderer2, "p", 96, 30);
            $$renderer2.push(`${$.escape(active().description)}</p>`);
            $.pop_element();
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]--> `);
          if (active().attributes) {
            $$renderer2.push(`<!--[0--><dl class="grid grid-cols-[auto_1fr] gap-x-[var(--reddb-spatial-gap-lg)] gap-y-[var(--reddb-spatial-gap-sm)] font-mono">`);
            $.push_element($$renderer2, "dl", 97, 29);
            $$renderer2.push(`<!--[-->`);
            const each_array_8 = $.ensure_array_like(Object.entries(active().attributes));
            for (let $$index_8 = 0, $$length = each_array_8.length; $$index_8 < $$length; $$index_8++) {
              let [key, value] = each_array_8[$$index_8];
              $$renderer2.push(`<dt class="text-ink-muted">`);
              $.push_element($$renderer2, "dt", 97, 205);
              $$renderer2.push(`${$.escape(key)}</dt>`);
              $.pop_element();
              $$renderer2.push(`<dd class="m-0 break-all">`);
              $.push_element($$renderer2, "dd", 97, 242);
              $$renderer2.push(`${$.escape(value)}</dd>`);
              $.pop_element();
            }
            $$renderer2.push(`<!--]--></dl>`);
            $.pop_element();
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]--> `);
          if (active().href) {
            $$renderer2.push(`<!--[0--><a${$.attr("href", active().href)}${$.attr_class($.clsx(quietControl({
              class: "underline focus-visible:outline-2 focus-visible:outline-focus"
            })))}>`);
            $.push_element($$renderer2, "a", 98, 23);
            $$renderer2.push(`Open details</a>`);
            $.pop_element();
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]--></section>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]-->`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]-->`);
      $.bind_props($$props, { selected, collapsed });
    },
    IntervalPlot
  );
}
IntervalPlot.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var IntervalPlot_default = IntervalPlot;
export {
  IntervalPlot_default as default
};
