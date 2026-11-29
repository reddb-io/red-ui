import * as $ from "svelte/internal/server";
import { Button, Input, quietControl } from "@reddb-io/design-system/base";
import Table from "./Table.svelte-component.js";
import {
  filterVectorRows,
  compactValue,
  scalarLabel,
  vectorMagnitude,
  vectorSearchRequest,
  vectorCoordinatePercent
} from "./vector-explorer.js";
import { explorerClasses as styles } from "./diff-explorer.variants.js";
function VectorExplorer($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      label,
      rows,
      context,
      searchResults,
      onsearch,
      class: className = ""
    } = $$props;
    let surface = "browse";
    let mode = "metadata";
    let kind = "text";
    let text = "";
    let vector = "";
    let limit = 20;
    let filter = "";
    let selected = null;
    let response = void 0;
    let busy = false;
    let error = null;
    let filterInput = void 0;
    let controller;
    const incoming = $.derived(() => response ?? searchResults);
    const visible = $.derived(() => filterVectorRows(surface === "search" ? incoming()?.rows ?? [] : rows, filter));
    const active = $.derived(() => visible().find((row) => row.index === selected) ?? visible()[0]);
    const scoreRows = $.derived(() => visible().map((row) => ({
      index: row.index,
      id: row.id,
      score: row.scalar === null ? "n/a" : row.scalar.toFixed(6),
      metric: scalarLabel(row),
      magnitude: vectorMagnitude(row.vector).toFixed(6)
    })));
    const columns = [
      { key: "id", header: "id" },
      { key: "score", header: "ranking metric", align: "end" },
      { key: "metric", header: "metric type" },
      { key: "magnitude", header: "magnitude", align: "end" }
    ];
    async function search() {
      if (!onsearch) return;
      controller?.abort();
      const task = new AbortController();
      controller = task;
      error = null;
      busy = true;
      try {
        const request = vectorSearchRequest(kind, kind === "text" ? text : vector, limit);
        const next = await onsearch(request, task.signal);
        if (task.signal.aborted) return;
        response = next;
        selected = null;
        mode = "metadata";
      } catch (cause) {
        if (!task.signal.aborted) error = cause instanceof Error ? cause.message : String(cause);
      } finally {
        if (controller === task && !task.signal.aborted) busy = false;
      }
    }
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      $$renderer3.push(`<section data-vector-explorer=""${$.attr("aria-label", label)}${$.attr_class(`@container ${styles.root} ${className}`)}><div${$.attr_class($.clsx(styles.toolbar))}><!--[-->`);
      const each_array = $.ensure_array_like(["browse", "search"]);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let view = each_array[$$index];
        $$renderer3.push(`<button type="button"${$.attr_class($.clsx(quietControl({
          selected: surface === view,
          class: "px-[var(--reddb-spatial-inset-sm)]"
        })))}${$.attr("aria-pressed", surface === view)}>${$.escape(view)}</button>`);
      }
      $$renderer3.push(`<!--]--> <span>${$.escape(rows.find((row) => row.dimension > 0)?.dimension ?? 0)}d${$.escape(context ? ` \xB7 ${context}` : "")}</span></div> `);
      if (surface === "search") {
        $$renderer3.push(`<!--[0--><form${$.attr_class($.clsx(styles.toolbar))}><!--[-->`);
        const each_array_1 = $.ensure_array_like(["text", "vector"]);
        for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
          let source = each_array_1[$$index_1];
          $$renderer3.push(`<button type="button"${$.attr_class($.clsx(quietControl({
            selected: kind === source,
            class: "px-[var(--reddb-spatial-inset-sm)]"
          })))}${$.attr("aria-pressed", kind === source)}>${$.escape(source)}</button>`);
        }
        $$renderer3.push(`<!--]--> `);
        if (kind === "text") {
          $$renderer3.push(`<!--[0--><label>Search text `);
          Input($$renderer3, {
            "aria-label": "Search text",
            get value() {
              return text;
            },
            set value($$value) {
              text = $$value;
              $$settled = false;
            }
          });
          $$renderer3.push(`<!----></label>`);
        } else {
          $$renderer3.push(`<!--[-1--><label>Query vector `);
          Input($$renderer3, {
            "aria-label": "Query vector",
            get value() {
              return vector;
            },
            set value($$value) {
              vector = $$value;
              $$settled = false;
            }
          });
          $$renderer3.push(`<!----></label>`);
        }
        $$renderer3.push(`<!--]--> <label>Limit `);
        Input($$renderer3, {
          "aria-label": "Limit",
          type: "number",
          min: "1",
          max: "200",
          get value() {
            return limit;
          },
          set value($$value) {
            limit = $$value;
            $$settled = false;
          }
        });
        $$renderer3.push(`<!----></label> `);
        Button($$renderer3, {
          type: "submit",
          disabled: busy || !onsearch,
          children: ($$renderer4) => {
            $$renderer4.push(`<!---->${$.escape(busy ? "Searching\u2026" : "Run search")}`);
          },
          $$slots: { default: true }
        });
        $$renderer3.push(`<!----> `);
        if (busy) {
          $$renderer3.push("<!--[0-->");
          Button($$renderer3, {
            onclick: () => {
              controller?.abort();
              busy = false;
            },
            children: ($$renderer4) => {
              $$renderer4.push(`<!---->Cancel search`);
            },
            $$slots: { default: true }
          });
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> `);
        if (!onsearch) {
          $$renderer3.push(`<!--[0--><p>Search is not available for this dataset.</p>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></form> `);
        if (error) {
          $$renderer3.push(`<!--[0--><p role="alert"${$.attr_class($.clsx(styles.detail))}>${$.escape(error)}</p>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> `);
        if (incoming()?.note) {
          $$renderer3.push(`<!--[0--><p${$.attr_class($.clsx(styles.detail))}>${$.escape(incoming().note)}</p>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]-->`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--> <div${$.attr_class($.clsx(styles.toolbar))}><!--[-->`);
      const each_array_2 = $.ensure_array_like(["metadata", "vector", "scores"]);
      for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
        let view = each_array_2[$$index_2];
        $$renderer3.push(`<button type="button"${$.attr_class($.clsx(quietControl({
          selected: mode === view,
          class: "px-[var(--reddb-spatial-inset-sm)]"
        })))}${$.attr("aria-pressed", mode === view)}>${$.escape(view)}</button>`);
      }
      $$renderer3.push(`<!--]--> <label>Filter vectors `);
      Input($$renderer3, {
        type: "search",
        "aria-label": "Filter vectors",
        get value() {
          return filter;
        },
        set value($$value) {
          filter = $$value;
          $$settled = false;
        },
        get ref() {
          return filterInput;
        },
        set ref($$value) {
          filterInput = $$value;
          $$settled = false;
        }
      });
      $$renderer3.push(`<!----></label> `);
      if (filter) {
        $$renderer3.push("<!--[0-->");
        Button($$renderer3, {
          onclick: () => {
            filter = "";
            filterInput?.focus();
          },
          children: ($$renderer4) => {
            $$renderer4.push(`<!---->Clear filter`);
          },
          $$slots: { default: true }
        });
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--><span>${$.escape(visible().length)} rows</span></div> `);
      if (!visible().length) {
        $$renderer3.push(`<!--[0--><p${$.attr_class($.clsx(styles.detail))}>${$.escape(filter ? "No vectors match the filter." : surface === "search" && !incoming() ? "No vector search has been run." : "No vector rows returned.")}</p>`);
      } else if (mode === "scores") {
        $$renderer3.push("<!--[1-->");
        Table($$renderer3, {
          caption: "Vector scores",
          captionHidden: true,
          columns,
          rows: scoreRows(),
          rowKey: "index",
          pageSize: 80,
          columnVisibility: false
        });
      } else {
        $$renderer3.push(`<!--[-1--><div${$.attr_class($.clsx(styles.content))}><div role="region" aria-label="Vectors" tabindex="0"${$.attr_class($.clsx(styles.list))}><!--[-->`);
        const each_array_3 = $.ensure_array_like(visible());
        for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
          let row = each_array_3[$$index_3];
          $$renderer3.push(`<button type="button"${$.attr_class($.clsx(quietControl({
            selected: active()?.index === row.index,
            focus: "inset",
            class: styles.row
          })))}${$.attr("aria-pressed", active()?.index === row.index)}><span>${$.escape(row.id)}</span><span>${$.escape(row.dimension)}d</span><span>${$.escape(Object.entries(row.metadata).slice(0, 3).map(([key, value]) => `${key}=${compactValue(value)}`).join(" \xB7 "))}</span></button>`);
        }
        $$renderer3.push(`<!--]--></div> <div role="region" aria-label="Vector details" tabindex="0"${$.attr_class($.clsx(styles.detail))}>`);
        if (active()) {
          $$renderer3.push(`<!--[0--><p>${$.escape(active().id)} \xB7 ${$.escape(active().dimension)}d \xB7 magnitude ${$.escape(active().vector.length ? vectorMagnitude(active().vector).toFixed(6) : "n/a")}</p> `);
          if (mode === "metadata") {
            $$renderer3.push(`<!--[0--><p>coordinates: ${$.escape(active().vector.length ? "returned" : "not returned")}${$.escape(active().vectorColumn ? ` \xB7 ${active().vectorColumn}` : "")}</p> `);
            if (active().scalarColumn) {
              $$renderer3.push(`<!--[0--><p>${$.escape(scalarLabel(active()))}: ${$.escape(active().scalar ?? "n/a")}</p>`);
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]--> <dl><!--[-->`);
            const each_array_4 = $.ensure_array_like(Object.entries(active().metadata));
            for (let $$index_4 = 0, $$length = each_array_4.length; $$index_4 < $$length; $$index_4++) {
              let [key, value] = each_array_4[$$index_4];
              $$renderer3.push(`<dt class="text-ink-muted">${$.escape(key)}</dt> <dd${$.attr_class($.clsx(styles.value))}>${$.escape(compactValue(value))}</dd>`);
            }
            $$renderer3.push(`<!--]--></dl>`);
          } else if (!active().vector.length) {
            $$renderer3.push(`<!--[1--><p>This result reports a ${$.escape(active().dimension)}d vector, but the
              coordinate array was not returned.</p>`);
          } else {
            $$renderer3.push(`<!--[-1--><p>${$.escape(active().vector.length)} dimensions</p> <!--[-->`);
            const each_array_5 = $.ensure_array_like(active().vector.slice(0, 256));
            for (let index = 0, $$length = each_array_5.length; index < $$length; index++) {
              let value = each_array_5[index];
              $$renderer3.push(`<div class="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-[var(--reddb-spatial-gap-md)]"><span>${$.escape(index)}</span> <div role="meter"${$.attr_class($.clsx(styles.coordinateTrack))}${$.attr("aria-valuemin", 0)}${$.attr("aria-valuemax", 100)}${$.attr("aria-valuenow", vectorCoordinatePercent(value, active().vector))}${$.attr("aria-label", `Coordinate ${index} magnitude`)}><div${$.attr_class($.clsx(styles.coordinateBar))}${$.attr_style("", { width: `${vectorCoordinatePercent(value, active().vector)}%` })}></div></div> <span>${$.escape(value.toFixed(5))}</span></div>`);
            }
            $$renderer3.push(`<!--]-->`);
            if (active().vector.length > 256) {
              $$renderer3.push(`<!--[0--><p>Showing first 256 dimensions.</p>`);
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]--> <details><summary>Full coordinates</summary> <pre${$.attr_class($.clsx(styles.value))}>${$.escape(JSON.stringify(active().vector))}</pre></details>`);
          }
          $$renderer3.push(`<!--]-->`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></div></div>`);
      }
      $$renderer3.push(`<!--]--></section>`);
    }
    do {
      $$settled = true;
      $$inner_renderer = $$renderer2.copy();
      $$render_inner($$inner_renderer);
    } while (!$$settled);
    $$renderer2.subsume($$inner_renderer);
  });
}
export {
  VectorExplorer as default
};
