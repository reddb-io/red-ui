Diagram[$.FILENAME] = "kits/data/src/Diagram.svelte";
import * as $ from "svelte/internal/server";
import Frame from "./internal/VisualizationFrame.svelte-component.js";
import Mark from "./internal/VisualizationMark.svelte-component.js";
import { ink, mutedInk, surface, seriesColor, tint, short } from "./visualization.js";
import { diagramLayout, diagramDimensions, diagramConnection } from "./diagram.js";
function Diagram($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        data,
        direction = "right",
        label = "Diagram",
        description,
        width,
        height,
        size = "md",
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
      const scale = $.derived(() => ({ sm: 0.875, md: 1, lg: 1.125 })[size]);
      const dimensions = $.derived(() => diagramDimensions(data, direction));
      const rows = $.derived(() => [
        ...data.nodes.map((n) => ({ ...n, value: n.description ?? n.kind ?? "process" })),
        ...data.edges.map((e) => ({ ...e, value: `${e.source} \u2192 ${e.target}` }))
      ]);
      {
        let children = function($$renderer3, { width: w, height: h, unit }) {
          $.validate_snippet_args($$renderer3);
          const u = unit * scale();
          const scene = diagramLayout(data, w, h, direction, u);
          $$renderer3.push(`<svg xmlns="http://www.w3.org/2000/svg"${$.attr("width", w)}${$.attr("height", h)}${$.attr("viewBox", `0 0 ${w} ${h}`)} role="group"${$.attr("aria-label", label)}>`);
          $.push_element($$renderer3, "svg", 27, 4);
          $$renderer3.push(`<title>`);
          $.push_element($$renderer3, "title", 28, 6);
          $$renderer3.push(`${$.escape(label)}</title>`);
          $.pop_element();
          $$renderer3.push(`<!--[-->`);
          const each_array = $.ensure_array_like(scene.edges);
          for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
            let e = each_array[$$index];
            const a = scene.nodes.find((n) => n.id === e.source);
            const b = scene.nodes.find((n) => n.id === e.target);
            const connection = diagramConnection(a, b, direction, u);
            const active = selected === e.id;
            Mark($$renderer3, {
              id: e.id,
              label: e.label,
              selected,
              onselect: interactive ? select : void 0,
              children: $.prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<path${$.attr("d", connection.path)} fill="none"${$.attr("stroke", active ? ink : mutedInk)}${$.attr("stroke-width", active ? 2 : 1.25)}${$.attr("stroke-dasharray", e.dashed ? "5 5" : void 0)}>`);
                $.push_element($$renderer4, "path", 35, 10);
                $$renderer4.push(`</path>`);
                $.pop_element();
                $$renderer4.push(`<path${$.attr("d", connection.arrow)} fill="none"${$.attr("stroke", active ? ink : mutedInk)}${$.attr("stroke-width", active ? 2 : 1.25)} stroke-linejoin="round">`);
                $.push_element($$renderer4, "path", 36, 10);
                $$renderer4.push(`</path>`);
                $.pop_element();
                $$renderer4.push(`<text${$.attr("x", connection.labelX)}${$.attr("y", connection.labelY)}${$.attr("text-anchor", connection.labelAnchor)}${$.attr("fill", mutedInk)} class="text-xs">`);
                $.push_element($$renderer4, "text", 37, 10);
                $$renderer4.push(`${$.escape(short(e.label, 20))}</text>`);
                $.pop_element();
              }),
              $$slots: { default: true }
            });
          }
          $$renderer3.push(`<!--]--><!--[-->`);
          const each_array_1 = $.ensure_array_like(scene.nodes);
          for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
            let n = each_array_1[$$index_1];
            const left = n.x - n.width / 2;
            const top = n.y - n.height / 2;
            const active = selected === n.id;
            const fill = n.series ? tint(seriesColor(n.series, n.color), active ? 16 : 8) : active ? tint(ink, 8) : surface;
            const stroke = active ? ink : n.series ? tint(seriesColor(n.series, n.color), 55) : tint(ink, 36);
            Mark($$renderer3, {
              id: n.id,
              label: `${n.label}${n.description ? ": " + n.description : ""}`,
              selected,
              onselect: interactive ? select : void 0,
              children: $.prevent_snippet_stringification(($$renderer4) => {
                if (n.kind === "decision") {
                  $$renderer4.push(`<!--[0--><path${$.attr("d", `M${n.x},${top} L${left + n.width},${n.y} L${n.x},${top + n.height} L${left},${n.y} Z`)}${$.attr("fill", fill)}${$.attr("stroke", stroke)}${$.attr("stroke-width", active ? 2 : 1.25)} stroke-linejoin="round">`);
                  $.push_element($$renderer4, "path", 47, 12);
                  $$renderer4.push(`</path>`);
                  $.pop_element();
                } else if (n.kind === "store") {
                  $$renderer4.push(`<!--[1--><path${$.attr("d", `M${left},${top + u * 0.3} Q${left},${top} ${n.x},${top} Q${left + n.width},${top} ${left + n.width},${top + u * 0.3} V${top + n.height - u * 0.3} Q${left + n.width},${top + n.height} ${n.x},${top + n.height} Q${left},${top + n.height} ${left},${top + n.height - u * 0.3} Z`)}${$.attr("fill", fill)}${$.attr("stroke", stroke)}${$.attr("stroke-width", active ? 2 : 1.25)}>`);
                  $.push_element($$renderer4, "path", 49, 12);
                  $$renderer4.push(`</path>`);
                  $.pop_element();
                  $$renderer4.push(`<path${$.attr("d", `M${left},${top + u * 0.3} Q${left},${top + u * 0.6} ${n.x},${top + u * 0.6} Q${left + n.width},${top + u * 0.6} ${left + n.width},${top + u * 0.3}`)} fill="none"${$.attr("stroke", stroke)}>`);
                  $.push_element($$renderer4, "path", 50, 12);
                  $$renderer4.push(`</path>`);
                  $.pop_element();
                } else {
                  $$renderer4.push(`<!--[-1--><rect${$.attr("x", left)}${$.attr("y", top)}${$.attr("width", n.width)}${$.attr("height", n.height)}${$.attr("rx", n.kind === "terminal" ? n.height / 2 : u / 4)}${$.attr("fill", fill)}${$.attr("stroke", stroke)}${$.attr("stroke-width", active ? 2 : 1.25)}>`);
                  $.push_element($$renderer4, "rect", 52, 12);
                  $$renderer4.push(`</rect>`);
                  $.pop_element();
                }
                $$renderer4.push(`<!--]--><text${$.attr("x", n.x)}${$.attr("y", n.y + (n.description ? -3 : 5))} text-anchor="middle"${$.attr("fill", ink)} class="text-sm font-medium">`);
                $.push_element($$renderer4, "text", 54, 10);
                $$renderer4.push(`${$.escape(short(n.label, Math.floor((n.width - u) / 7.5)))}</text>`);
                $.pop_element();
                if (n.description) {
                  $$renderer4.push(`<!--[0--><text${$.attr("x", n.x)}${$.attr("y", n.y + 18)} text-anchor="middle"${$.attr("fill", mutedInk)} class="text-xs">`);
                  $.push_element($$renderer4, "text", 55, 29);
                  $$renderer4.push(`${$.escape(short(n.description, Math.floor((n.width - u) / 6.5)))}</text>`);
                  $.pop_element();
                } else {
                  $$renderer4.push("<!--[-1-->");
                }
                $$renderer4.push(`<!--]-->`);
              }),
              $$slots: { default: true }
            });
          }
          $$renderer3.push(`<!--]--></svg>`);
          $.pop_element();
        };
        $.prevent_snippet_stringification(children);
        Frame($$renderer2, {
          kind: "Diagram",
          label,
          description,
          width,
          height,
          size,
          widthUnits: dimensions().widthUnits * scale(),
          heightUnits: dimensions().heightUnits * scale(),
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
    Diagram
  );
}
Diagram.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Diagram_default = Diagram;
export {
  Diagram_default as default
};
