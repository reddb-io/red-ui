SchemaPlot[$.FILENAME] = "kits/data/src/internal/SchemaPlot.svelte";
import * as $ from "svelte/internal/server";
import Frame from "./VisualizationFrame.svelte-component.js";
import Mark from "./VisualizationMark.svelte-component.js";
import { schemaLayout } from "../schema-diagram.js";
import { ink, mutedInk, edge, surface, seriesColor, tint, short } from "../visualization.js";
function SchemaPlot($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
        fieldLimit = 8
      } = $$props;
      const rows = $.derived(() => [
        ...data.entities.map((e) => ({
          ...e,
          value: e.fields.map((f) => `${f.label}: ${f.type}${f.primaryKey ? " PK" : ""}${f.foreignKey ? " FK" : ""}${f.unique ? " UQ" : ""}${f.nullable === false ? " NN" : ""}`).join(" \xB7 ")
        })),
        ...data.relations.map((r) => ({
          ...r,
          value: `${r.source}${r.sourceField ? "." + r.sourceField : ""} \u2192 ${r.target}${r.targetField ? "." + r.targetField : ""}`,
          description: [r.sourceCardinality, r.targetCardinality, r.onDelete].filter(Boolean).join(" \xB7 ")
        }))
      ]);
      function select(id) {
        selected = id;
        onselectedchange?.(id);
      }
      function layout(w, unit = 32) {
        if (!Number.isInteger(fieldLimit) || fieldLimit < 1) throw new Error("fieldLimit must be a positive integer");
        return schemaLayout(data, w, fieldLimit, unit);
      }
      {
        let children = function($$renderer3, { width: w, height: h, unit }) {
          $.validate_snippet_args($$renderer3);
          const scene = layout(w, unit);
          $$renderer3.push(`<svg xmlns="http://www.w3.org/2000/svg"${$.attr("width", w)}${$.attr("height", Math.max(h, scene.height))}${$.attr("viewBox", `0 0 ${w} ${Math.max(h, scene.height)}`)} role="group"${$.attr("aria-label", label)}>`);
          $.push_element($$renderer3, "svg", 19, 4);
          $$renderer3.push(`<title>`);
          $.push_element($$renderer3, "title", 20, 6);
          $$renderer3.push(`${$.escape(label)}</title>`);
          $.pop_element();
          $$renderer3.push(`<!--[-->`);
          const each_array = $.ensure_array_like([
            ...new Set(scene.nodes.flatMap((n) => n.group ? [n.group] : []))
          ]);
          for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
            let group = each_array[$$index];
            const members = scene.nodes.filter((n) => n.group === group);
            const x = Math.min(...members.map((n) => n.x)) - 10;
            const y = Math.min(...members.map((n) => n.y)) - 12;
            const right = Math.max(...members.map((n) => n.x + n.width)) + 10;
            const bottom = Math.max(...members.map((n) => n.y + n.height)) + 12;
            $$renderer3.push(`<rect${$.attr("x", x)}${$.attr("y", y)}${$.attr("width", right - x)}${$.attr("height", bottom - y)}${$.attr("rx", 8)} fill="none"${$.attr("stroke", edge)} stroke-dasharray="5 5">`);
            $.push_element($$renderer3, "rect", 25, 8);
            $$renderer3.push(`</rect>`);
            $.pop_element();
            $$renderer3.push(`<text${$.attr("x", x + 10)}${$.attr("y", y - 5)}${$.attr("fill", mutedInk)} class="font-mono text-xs">`);
            $.push_element($$renderer3, "text", 26, 8);
            $$renderer3.push(`${$.escape(group)}</text>`);
            $.pop_element();
          }
          $$renderer3.push(`<!--]--><!--[-->`);
          const each_array_1 = $.ensure_array_like(data.relations);
          for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
            let relation = each_array_1[$$index_1];
            const source = scene.nodes.find((n) => n.id === relation.source);
            const target = scene.nodes.find((n) => n.id === relation.target);
            const si = source.visible.findIndex((f) => f.id === relation.sourceField);
            const ti = target.visible.findIndex((f) => f.id === relation.targetField);
            const sameColumn = Math.abs(source.x - target.x) < 1;
            const below = target.y > source.y + source.height;
            const forward = target.x >= source.x + source.width;
            const sx = below ? source.x + source.width / 2 : forward ? source.x + source.width : source.x;
            const tx = below ? target.x + target.width / 2 : forward ? target.x : target.x + target.width;
            const sy = below ? source.y + source.height : source.y + (si >= 0 ? source.header + source.inset + source.rowHeight * 0.4 + si * source.rowHeight : 26);
            const ty = below ? target.y : target.y + (ti >= 0 ? target.header + target.inset + target.rowHeight * 0.4 + ti * target.rowHeight : 26);
            const mid = below ? (sy + ty) / 2 : (sx + tx) / 2;
            const color = selected === relation.id ? seriesColor(relation.series, relation.color) : mutedInk;
            const corridor = source.x + source.width + 18;
            const fromY = source.y + (si >= 0 ? source.header + source.inset + source.rowHeight * 0.4 + si * source.rowHeight : source.header * 0.6);
            const toY = target.y + (ti >= 0 ? target.header + target.inset + target.rowHeight * 0.4 + ti * target.rowHeight : target.header * 0.6);
            Mark($$renderer3, {
              id: relation.id,
              label: `${relation.label}: ${relation.source} \u2192 ${relation.target}${relation.onDelete ? `, ON DELETE ${relation.onDelete}` : ""}`,
              selected,
              onselect: interactive ? select : void 0,
              children: $.prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<path${$.attr("d", sameColumn ? `M${source.x + source.width},${fromY} H${corridor} V${toY} H${target.x + target.width}` : below ? `M${sx},${sy} V${mid} H${tx} V${ty}` : `M${sx},${sy} H${mid} V${ty} H${tx}`)} fill="none"${$.attr("stroke", color)}${$.attr("stroke-width", selected === relation.id ? 2.5 : 1.5)}>`);
                $.push_element($$renderer4, "path", 42, 10);
                $$renderer4.push(`</path>`);
                $.pop_element();
                $$renderer4.push(`<circle${$.attr("cx", tx)}${$.attr("cy", ty)}${$.attr("r", 3)}${$.attr("fill", color)}>`);
                $.push_element($$renderer4, "circle", 43, 10);
                $$renderer4.push(`</circle>`);
                $.pop_element();
                $$renderer4.push(`<text${$.attr("x", below ? sx + 6 : sx + (forward ? 5 : -5))}${$.attr("y", sy - 7)}${$.attr("text-anchor", below || forward ? "start" : "end")}${$.attr("fill", color)} class="font-mono text-xs">`);
                $.push_element($$renderer4, "text", 44, 10);
                $$renderer4.push(`${$.escape(relation.sourceCardinality ?? "")}</text>`);
                $.pop_element();
                $$renderer4.push(`<text${$.attr("x", below ? tx + 6 : tx + (forward ? -5 : 5))}${$.attr("y", ty - 7)}${$.attr("text-anchor", below || !forward ? "start" : "end")}${$.attr("fill", color)} class="font-mono text-xs">`);
                $.push_element($$renderer4, "text", 45, 10);
                $$renderer4.push(`${$.escape(relation.targetCardinality ?? "")}</text>`);
                $.pop_element();
                if (sameColumn) {
                  $$renderer4.push(`<!--[0--><text${$.attr("x", source.x + source.width / 2)}${$.attr("y", below ? (source.y + source.height + target.y) / 2 : (target.y + target.height + source.y) / 2)} text-anchor="middle"${$.attr("fill", color)} class="font-mono text-xs">`);
                  $.push_element($$renderer4, "text", 46, 26);
                  $$renderer4.push(`${$.escape(short(relation.label || relation.onDelete || "", 32))}</text>`);
                  $.pop_element();
                } else if (below) {
                  $$renderer4.push(`<!--[1--><text${$.attr("x", (sx + tx) / 2)}${$.attr("y", mid - 7)} text-anchor="middle"${$.attr("fill", color)} class="font-mono text-xs">`);
                  $.push_element($$renderer4, "text", 46, 274);
                  $$renderer4.push(`${$.escape(short(relation.label || relation.onDelete || "", 28))}</text>`);
                  $.pop_element();
                } else {
                  $$renderer4.push("<!--[-1-->");
                }
                $$renderer4.push(`<!--]-->`);
              }),
              $$slots: { default: true }
            });
          }
          $$renderer3.push(`<!--]--><!--[-->`);
          const each_array_2 = $.ensure_array_like(scene.nodes);
          for (let $$index_4 = 0, $$length = each_array_2.length; $$index_4 < $$length; $$index_4++) {
            let node = each_array_2[$$index_4];
            const color = seriesColor(node.series, node.color);
            const active = selected === node.id || node.kind === "aggregate";
            Mark($$renderer3, {
              id: node.id,
              label: `${node.label}: ${node.fields.length} fields`,
              selected,
              onselect: interactive ? select : void 0,
              children: $.prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<rect${$.attr("x", node.x)}${$.attr("y", node.y)}${$.attr("width", node.width)}${$.attr("height", node.height)}${$.attr("rx", 6)}${$.attr("fill", surface)}${$.attr("stroke", active ? color : edge)}${$.attr("stroke-width", active ? 2 : 1)}${$.attr("stroke-dasharray", node.kind === "join" ? "5 4" : void 0)}>`);
                $.push_element($$renderer4, "rect", 52, 10);
                $$renderer4.push(`</rect>`);
                $.pop_element();
                $$renderer4.push(`<rect${$.attr("x", node.x + 1)}${$.attr("y", node.y + 1)}${$.attr("width", node.width - 2)}${$.attr("height", node.header)}${$.attr("rx", 5)}${$.attr("fill", active ? tint(color, 12) : tint(mutedInk, 5))}>`);
                $.push_element($$renderer4, "rect", 53, 10);
                $$renderer4.push(`</rect>`);
                $.pop_element();
                $$renderer4.push(`<text${$.attr("x", node.x + 12)}${$.attr("y", node.y + node.header * 0.62)}${$.attr("fill", ink)} class="text-sm font-medium">`);
                $.push_element($$renderer4, "text", 54, 10);
                $$renderer4.push(`${$.escape(short(node.label, Math.floor((node.width - 70) / 8)))}</text>`);
                $.pop_element();
                $$renderer4.push(`<text${$.attr("x", node.x + node.width - 10)}${$.attr("y", node.y + node.header * 0.62)} text-anchor="end"${$.attr("fill", mutedInk)} class="font-mono text-xs">`);
                $.push_element($$renderer4, "text", 55, 10);
                $$renderer4.push(`${$.escape(node.kind ?? (kind === "EntityRelationship" ? "entity" : "table"))}</text>`);
                $.pop_element();
                $$renderer4.push(`<!--[-->`);
                const each_array_3 = $.ensure_array_like(node.visible);
                for (let i = 0, $$length2 = each_array_3.length; i < $$length2; i++) {
                  let field = each_array_3[i];
                  const y = node.y + node.header + node.inset + node.rowHeight * 0.4 + i * node.rowHeight;
                  $$renderer4.push(`<text${$.attr("x", node.x + 12)}${$.attr("y", y)}${$.attr("fill", ink)} class="font-mono text-xs">`);
                  $.push_element($$renderer4, "text", 58, 12);
                  $$renderer4.push(`${$.escape(field.primaryKey ? "# " : field.foreignKey ? "\u2192 " : "")}${$.escape(short(field.label, 18))}</text>`);
                  $.pop_element();
                  $$renderer4.push(`<text${$.attr("x", node.x + node.width - 10)}${$.attr("y", y)} text-anchor="end"${$.attr("fill", mutedInk)} class="font-mono text-xs">`);
                  $.push_element($$renderer4, "text", 59, 12);
                  $$renderer4.push(`${$.escape(short(field.type, 17))}${$.escape(field.unique ? " UQ" : "")}${$.escape(field.nullable === false ? " NN" : "")}</text>`);
                  $.pop_element();
                }
                $$renderer4.push(`<!--]-->`);
                if (node.fields.length > fieldLimit) {
                  $$renderer4.push(`<!--[0--><text${$.attr("x", node.x + 12)}${$.attr("y", node.y + node.header + node.inset + node.rowHeight * 0.4 + fieldLimit * node.rowHeight)}${$.attr("fill", mutedInk)} class="text-xs">`);
                  $.push_element($$renderer4, "text", 61, 45);
                  $$renderer4.push(`+ ${$.escape(node.fields.length - fieldLimit)} more fields \xB7 Explore data</text>`);
                  $.pop_element();
                } else {
                  $$renderer4.push("<!--[-1-->");
                }
                $$renderer4.push(`<!--]-->`);
                if (node.indexes?.length) {
                  $$renderer4.push("<!--[0-->");
                  const y = node.y + node.header + node.inset + (node.visible.length + (node.fields.length > fieldLimit ? 1 : 0)) * node.rowHeight;
                  $$renderer4.push(`<line${$.attr("x1", node.x)}${$.attr("x2", node.x + node.width)}${$.attr("y1", y)}${$.attr("y2", y)}${$.attr("stroke", edge)}>`);
                  $.push_element($$renderer4, "line", 64, 12);
                  $$renderer4.push(`</line>`);
                  $.pop_element();
                  $$renderer4.push(`<text${$.attr("x", node.x + 12)}${$.attr("y", y + 20)}${$.attr("fill", mutedInk)} class="font-mono text-xs">`);
                  $.push_element($$renderer4, "text", 65, 12);
                  $$renderer4.push(`INDEXES</text>`);
                  $.pop_element();
                  $$renderer4.push(`<!--[-->`);
                  const each_array_4 = $.ensure_array_like(node.indexes);
                  for (let i = 0, $$length2 = each_array_4.length; i < $$length2; i++) {
                    let index = each_array_4[i];
                    $$renderer4.push(`<text${$.attr("x", node.x + 12)}${$.attr("y", y + 40 + i * 20)}${$.attr("fill", mutedInk)} class="font-mono text-xs">`);
                    $.push_element($$renderer4, "text", 66, 43);
                    $$renderer4.push(`${$.escape(short(index, Math.floor(node.width / 7) - 4))}</text>`);
                    $.pop_element();
                  }
                  $$renderer4.push(`<!--]-->`);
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
      $.bind_props($$props, { selected });
    },
    SchemaPlot
  );
}
SchemaPlot.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var SchemaPlot_default = SchemaPlot;
export {
  SchemaPlot_default as default
};
