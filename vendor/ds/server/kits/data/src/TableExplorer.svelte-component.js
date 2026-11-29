import * as $ from "svelte/internal/server";
import {
  Button,
  Input,
  Checkbox,
  EmptyState,
  StateIllustration,
  quietControl
} from "@reddb-io/design-system/base";
import { tableEmptyCompact, searchEmpty } from "@reddb-io/design-system/base/illustrations";
import Table from "./Table.svelte-component.js";
import { tableQueryRequest, filterTableRows, explorerTableColumns } from "./table-explorer.js";
import { explorerClasses as styles } from "./diff-explorer.variants.js";
import { tableExplorerClasses as chrome } from "./table-appearance.js";
function TableExplorer($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      label,
      columns,
      rows,
      rowKey,
      total,
      context,
      error,
      editable = false,
      changes = [],
      onchangeschange,
      queryColumns = [],
      onquery,
      onreset,
      describequery,
      identityLabel,
      class: className = ""
    } = $$props;
    let filters = {};
    let filtersOpen = false;
    let projectionOpen = false;
    let projection = {};
    let limit = 200;
    let busy = false;
    let queryError = null;
    let root;
    let controller;
    const visible = $.derived(() => filterTableRows(rows, filters));
    const gridColumns = $.derived(() => explorerTableColumns(columns, visible()));
    const count = $.derived(() => Object.values(filters).filter((value) => value.trim()).length);
    const request = $.derived(() => tableQueryRequest(queryColumns.filter((key) => projection[key] !== false), limit));
    function reset() {
      controller?.abort();
      busy = false;
      onreset?.();
      clear();
      queryError = null;
    }
    function clear() {
      filters = {};
      root.querySelector("[data-table-filter-toggle]")?.focus();
    }
    async function run() {
      if (!onquery || busy) return;
      controller?.abort();
      const task = new AbortController();
      controller = task;
      busy = true;
      queryError = null;
      try {
        await onquery(request(), task.signal);
        if (!task.signal.aborted) filters = {};
      } catch (cause) {
        if (!task.signal.aborted) queryError = cause instanceof Error ? cause.message : String(cause);
      } finally {
        if (controller === task && !task.signal.aborted) {
          busy = false;
          root.querySelector("[data-table-run-select]")?.focus();
        }
      }
    }
    function sourceKey(row) {
      return typeof rowKey === "function" ? rowKey(row, rows.indexOf(row)) : row[rowKey];
    }
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      $$renderer3.push(`<section data-table-explorer=""${$.attr("aria-label", label)}${$.attr_class(`${chrome.root} ${className}`)}>`);
      if (error) {
        $$renderer3.push(`<!--[0--><p role="alert"${$.attr_class($.clsx(styles.detail))}>${$.escape(error)}</p>`);
      } else {
        $$renderer3.push(`<!--[-1--><div${$.attr_class($.clsx(chrome.toolbar))}>`);
        if (onquery) {
          $$renderer3.push("<!--[0-->");
          Button($$renderer3, {
            "aria-pressed": projectionOpen,
            onclick: () => projectionOpen = !projectionOpen,
            children: ($$renderer4) => {
              $$renderer4.push(`<!---->select`);
            },
            $$slots: { default: true }
          });
          $$renderer3.push(`<!---->`);
          Button($$renderer3, {
            "data-table-run-select": true,
            disabled: busy,
            onclick: run,
            children: ($$renderer4) => {
              $$renderer4.push(`<!---->${$.escape(busy ? "Running\u2026" : "run")}`);
            },
            $$slots: { default: true }
          });
          $$renderer3.push(`<!---->`);
          if (onreset) {
            $$renderer3.push("<!--[0-->");
            Button($$renderer3, {
              onclick: reset,
              children: ($$renderer4) => {
                $$renderer4.push(`<!---->reset`);
              },
              $$slots: { default: true }
            });
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]-->`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> <button type="button" data-table-filter-toggle=""${$.attr_class($.clsx(quietControl({
          selected: filtersOpen,
          class: "min-h-[var(--reddb-spatial-control-height-sm)] rounded-sm border border-control-edge px-[var(--reddb-spatial-inset-sm)]"
        })))}${$.attr("aria-expanded", filtersOpen)}${$.attr("aria-pressed", filtersOpen)}>filters${$.escape(count() ? ` ${count()}` : "")}</button> `);
        if (count()) {
          $$renderer3.push("<!--[0-->");
          Button($$renderer3, {
            title: "Clear all filters",
            onclick: clear,
            children: ($$renderer4) => {
              $$renderer4.push(`<!---->clear`);
            },
            $$slots: { default: true }
          });
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--><span>${$.escape(visible().length)} of ${$.escape(total ?? rows.length)} rows</span></div> `);
        if (projectionOpen && onquery) {
          $$renderer3.push(`<!--[0--><div${$.attr_class($.clsx(styles.detail))}><div${$.attr_class($.clsx(chrome.toolbar))}><span>Columns</span>`);
          Button($$renderer3, {
            onclick: () => projection = {},
            children: ($$renderer4) => {
              $$renderer4.push(`<!---->all`);
            },
            $$slots: { default: true }
          });
          $$renderer3.push(`<!---->`);
          Button($$renderer3, {
            onclick: () => projection = Object.fromEntries(queryColumns.map((key) => [key, false])),
            children: ($$renderer4) => {
              $$renderer4.push(`<!---->none`);
            },
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----><label>Limit `);
          Input($$renderer3, {
            "aria-label": "Limit",
            type: "number",
            min: "1",
            max: "1000",
            get value() {
              return limit;
            },
            set value($$value) {
              limit = $$value;
              $$settled = false;
            }
          });
          $$renderer3.push(`<!----></label></div> <div${$.attr_class($.clsx(chrome.toolbar))}><!--[-->`);
          const each_array = $.ensure_array_like(queryColumns);
          for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
            let key = each_array[$$index];
            Checkbox($$renderer3, {
              label: key,
              checked: projection[key] !== false,
              oncheckedchange: (value) => projection = { ...projection, [key]: value }
            });
          }
          $$renderer3.push(`<!--]--></div> `);
          if (describequery) {
            $$renderer3.push(`<!--[0--><pre${$.attr_class($.clsx(styles.value))}>${$.escape(describequery(request()))}</pre>`);
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></div>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> `);
        if (queryError) {
          $$renderer3.push(`<!--[0--><p role="alert"${$.attr_class($.clsx(styles.detail))}>${$.escape(queryError)}</p>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> `);
        if (filtersOpen) {
          $$renderer3.push(`<!--[0--><div${$.attr_class($.clsx(chrome.filters))} data-table-filters=""><!--[-->`);
          const each_array_1 = $.ensure_array_like(columns);
          for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
            let column = each_array_1[$$index_1];
            $$renderer3.push(`<label${$.attr_class($.clsx(chrome.filter))}>${$.escape(column.header)}`);
            Input($$renderer3, {
              "aria-label": `Filter ${column.key}`,
              value: filters[column.key] ?? "",
              onvaluechange: (value) => filters = { ...filters, [column.key]: String(value ?? "") }
            });
            $$renderer3.push(`<!----></label>`);
          }
          $$renderer3.push(`<!--]--></div>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> `);
        if (!rows.length) {
          $$renderer3.push(`<!--[0--><div data-renderer-empty="table" data-empty-reason="empty"${$.attr_class($.clsx(styles.detail))}>`);
          {
            let media = function($$renderer4) {
              StateIllustration($$renderer4, { art: tableEmptyCompact, size: "md" });
            }, actions = function($$renderer4) {
              if (onquery) {
                $$renderer4.push("<!--[0-->");
                Button($$renderer4, {
                  disabled: busy,
                  onclick: run,
                  children: ($$renderer5) => {
                    $$renderer5.push(`<!---->Run SELECT again`);
                  },
                  $$slots: { default: true }
                });
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]-->`);
            };
            EmptyState($$renderer3, {
              title: "No rows returned",
              description: "This query returned no rows. Adjust the query or run it again.",
              bordered: false,
              media,
              actions,
              $$slots: { media: true, actions: true }
            });
          }
          $$renderer3.push(`<!----></div>`);
        } else {
          $$renderer3.push("<!--[-1-->");
          {
            let cell = function($$renderer4, { column, value, text }) {
              if (column.key !== gridColumns()[0]?.key && value == null) {
                $$renderer4.push(`<!--[0--><span class="italic text-ink-muted">NULL</span>`);
              } else {
                $$renderer4.push(`<!--[-1--><span class="block max-w-prose truncate">${$.escape(text)}</span>`);
              }
              $$renderer4.push(`<!--]-->`);
            }, empty = function($$renderer4) {
              $$renderer4.push(`<div data-renderer-empty="table" data-empty-reason="filtered">`);
              {
                let media = function($$renderer5) {
                  StateIllustration($$renderer5, { art: searchEmpty, size: "sm" });
                }, actions = function($$renderer5) {
                  Button($$renderer5, {
                    onclick: clear,
                    children: ($$renderer6) => {
                      $$renderer6.push(`<!---->Clear filters`);
                    },
                    $$slots: { default: true }
                  });
                };
                EmptyState($$renderer4, {
                  title: "No rows match these filters",
                  description: "Clear the column filters to show the returned rows.",
                  bordered: false,
                  media,
                  actions,
                  $$slots: { media: true, actions: true }
                });
              }
              $$renderer4.push(`<!----></div>`);
            };
            Table($$renderer3, {
              caption: label,
              class: "font-mono",
              containerClass: chrome.grid,
              captionHidden: true,
              columns: gridColumns(),
              rows: visible(),
              rowKey: sourceKey,
              editable,
              changes,
              onchangeschange,
              pageSize: 80,
              columnVisibility: false,
              cell,
              empty,
              $$slots: { cell: true, empty: true }
            });
          }
        }
        $$renderer3.push(`<!--]--> <p${$.attr_class($.clsx(chrome.footer))}>${$.escape(visible().length)} of ${$.escape(total ?? rows.length)} rows${$.escape(context ? ` \xB7 ${context}` : "")}${$.escape(identityLabel ? ` \xB7 ${identityLabel}` : "")}${$.escape(editable ? " \xB7 double-click or press Enter to stage an edit" : "")}</p>`);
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
  TableExplorer as default
};
