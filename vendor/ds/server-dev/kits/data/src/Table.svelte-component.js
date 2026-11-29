Table[$.FILENAME] = "kits/data/src/Table.svelte";
import * as $ from "svelte/internal/server";
import { Button, Checkbox, Input } from "@reddb-io/design-system/base";
import { tick } from "svelte";
import { quietControl } from "@reddb-io/design-system/base";
import { dataTableClasses as appearance } from "./table-appearance.js";
import {
  filterRows,
  paginateRows,
  sortRows,
  stageChange,
  valueWithChanges,
  virtualWindow
} from "./table.js";
import {
  applyChanges,
  filterRows as filterRows2,
  paginateRows as paginateRows2,
  sortRows as sortRows2,
  stageChange as stageChange2,
  valueWithChanges as valueWithChanges2,
  virtualWindow as virtualWindow2
} from "./table.js";
function Table($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        caption,
        columns,
        rows,
        rowKey,
        editable = false,
        changes: controlledChanges,
        onchangeschange,
        onChanges,
        sort: controlledSort,
        onsortchange,
        onSort,
        filters: controlledFilters,
        onfilterschange,
        onFilters,
        page: controlledPage,
        pageSize = 25,
        onpagechange,
        onPage,
        virtualize = false,
        captionHidden = false,
        columnVisibility = true,
        actions,
        cell,
        empty,
        emptyMessage = "No rows",
        selectedRow = null,
        onselect,
        onRowSelect,
        class: className = "",
        containerClass = ""
      } = $$props;
      function reportPage(page) {
        onpagechange?.(page);
        onPage?.(page);
      }
      let localChanges = [];
      let localSort = null;
      let localFilters = {};
      let localPage = 1;
      let visibility = {};
      let scrollTop = 0;
      let measuredRowHeight = void 0;
      let active = { row: 0, column: 0 };
      let grid = void 0;
      let editor = void 0;
      let editing = null;
      const activeChanges = $.derived(() => controlledChanges ?? localChanges);
      const activeSort = $.derived(() => controlledSort === void 0 ? localSort : controlledSort);
      const activeFilters = $.derived(() => controlledFilters ?? localFilters);
      const requestedPage = $.derived(() => controlledPage ?? localPage);
      const visibleColumns = $.derived(() => columns.filter((column) => visibility[column.key] !== false));
      const filteredRows = $.derived(() => filterRows(rows, columns, activeFilters()));
      const sortedRows = $.derived(() => sortRows(filteredRows(), columns, activeSort()));
      const pagination = $.derived(() => paginateRows(sortedRows(), { page: requestedPage(), pageSize }));
      const windowed = $.derived(() => virtualize ? virtualWindow(pagination().rows, {
        ...virtualize,
        rowHeight: measuredRowHeight ?? virtualize.rowHeight,
        scrollTop
      }) : {
        items: pagination().rows,
        start: 0,
        end: pagination().rows.length,
        offsetTop: 0,
        offsetBottom: 0,
        totalHeight: pagination().rows.length
      });
      function keyFor(row, index) {
        if (typeof rowKey === "function") return rowKey(row, index);
        if (typeof rowKey === "string") {
          const value = row[rowKey];
          if (typeof value === "string" || typeof value === "number") return value;
        }
        return index;
      }
      const filterableColumns = $.derived(() => columns.filter((column) => column.filterable));
      const selectable = $.derived(() => onselect !== void 0 || onRowSelect !== void 0);
      function selectRow(row, rowPosition) {
        const key = keyFor(row, pagination().start + windowed().start + rowPosition);
        onselect?.(key, row);
        onRowSelect?.(key, row);
      }
      function textFor(column, value, row) {
        return column.format ? column.format(value, row) : String(value ?? "");
      }
      function canEdit(row, column) {
        if (column.editable !== true) return false;
        return typeof editable === "function" ? editable(row, column) : editable;
      }
      function hasChange(rowKeyValue, columnKey) {
        return activeChanges().some((change) => change.rowKey === rowKeyValue && change.columnKey === columnKey);
      }
      function setFilters(columnKey, query) {
        const next = { ...activeFilters(), [columnKey]: query };
        localFilters = next;
        localPage = 1;
        onfilterschange?.(next);
        onFilters?.(next);
        if (controlledPage !== void 0) reportPage(1);
      }
      function toggleColumn(columnKey) {
        visibility = { ...visibility, [columnKey]: visibility[columnKey] === false };
        active = {
          row: active.row,
          column: Math.min(active.column, visibleColumns().length - 1)
        };
      }
      function toggleSort(column) {
        if (!column.sortable) return;
        let next;
        if (activeSort()?.key !== column.key) next = { key: column.key, direction: "ascending" };
        else if (activeSort().direction === "ascending") {
          next = { key: column.key, direction: "descending" };
        } else next = null;
        localSort = next;
        localPage = 1;
        onsortchange?.(next);
        onSort?.(next);
      }
      function sortValue(column) {
        return activeSort()?.key === column.key ? activeSort().direction : "none";
      }
      function focusCell(row, column) {
        const rowCount = windowed().items.length;
        if (rowCount === 0 || visibleColumns().length === 0) return;
        const next = {
          row: Math.min(rowCount - 1, Math.max(0, row)),
          column: Math.min(visibleColumns().length - 1, Math.max(0, column))
        };
        active = next;
        grid?.querySelector(`[data-cell-row="${next.row}"][data-cell-column="${next.column}"]`)?.focus();
      }
      function beginEdit(row, rowPosition, column, columnPosition, value) {
        if (!canEdit(row, column)) return;
        const dataIndex = pagination().start + windowed().start + rowPosition;
        editing = {
          rowKey: keyFor(row, dataIndex),
          columnKey: column.key,
          row,
          rowPosition,
          columnPosition,
          previous: row[column.key],
          input: textFor(column, value, row)
        };
        void tick().then(() => {
          editor?.focus();
          editor?.select();
        });
      }
      function finishEdit(commit, restoreFocus = true) {
        if (!editing) return;
        const current = editing;
        if (commit) {
          const column = columns.find((candidate) => candidate.key === current.columnKey);
          let value = current.input;
          if (column.parse) value = column.parse(current.input, current.previous, current.row);
          else if (typeof current.previous === "number" && current.input.trim() !== "") {
            const numeric = Number(current.input);
            if (Number.isFinite(numeric)) value = numeric;
          }
          const next = stageChange(activeChanges(), {
            rowKey: current.rowKey,
            columnKey: current.columnKey,
            previous: current.previous,
            value
          });
          localChanges = next;
          onchangeschange?.(next);
          onChanges?.(next);
        }
        editing = null;
        if (restoreFocus) focusCell(current.rowPosition, current.columnPosition);
      }
      function handleCellKeydown(event, row, rowPosition, column, columnPosition, value) {
        if (event.target !== event.currentTarget) return;
        let destination;
        if (event.key === "ArrowRight") destination = { row: rowPosition, column: columnPosition + 1 };
        else if (event.key === "ArrowLeft") destination = { row: rowPosition, column: columnPosition - 1 };
        else if (event.key === "ArrowDown") destination = { row: rowPosition + 1, column: columnPosition };
        else if (event.key === "ArrowUp") destination = { row: rowPosition - 1, column: columnPosition };
        else if (event.key === "Home") destination = { row: rowPosition, column: 0 };
        else if (event.key === "End") {
          destination = { row: rowPosition, column: visibleColumns().length - 1 };
        } else if (event.key === "Enter" || event.key === "F2") {
          if (canEdit(row, column)) {
            event.preventDefault();
            beginEdit(row, rowPosition, column, columnPosition, value);
          } else if (event.key === "Enter" && selectable()) {
            event.preventDefault();
            selectRow(row, rowPosition);
          }
          return;
        } else if (event.key === " " && selectable() && !canEdit(row, column)) {
          event.preventDefault();
          selectRow(row, rowPosition);
          return;
        }
        if (destination) {
          event.preventDefault();
          focusCell(destination.row, destination.column);
        }
      }
      function handleEditorKeydown(event) {
        if (event.key === "Enter") {
          event.preventDefault();
          finishEdit(true);
        } else if (event.key === "Escape") {
          event.preventDefault();
          finishEdit(false);
        }
      }
      function alignClass(column) {
        return column.align === "end" ? "text-end tabular-nums" : "text-start";
      }
      function goToPage(page) {
        const next = Math.min(pagination().pageCount, Math.max(1, page));
        localPage = next;
        active = { row: 0, column: 0 };
        reportPage(next);
      }
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        $$renderer3.push(`<div data-data-table=""${$.attr_class($.clsx(`${appearance.root} ${containerClass}`.trim()))}>`);
        $.push_element($$renderer3, "div", 389, 0);
        if (filterableColumns().length > 0 || columnVisibility || actions) {
          $$renderer3.push(`<!--[0--><div${$.attr_class($.clsx(appearance.tools))} data-table-tools="">`);
          $.push_element($$renderer3, "div", 394, 2);
          $$renderer3.push(`<!--[-->`);
          const each_array = $.ensure_array_like(filterableColumns());
          for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
            let column = each_array[$$index];
            $$renderer3.push(`<label class="grid gap-[var(--reddb-spatial-gap-sm)] text-sm font-medium">`);
            $.push_element($$renderer3, "label", 396, 6);
            $$renderer3.push(`<span>`);
            $.push_element($$renderer3, "span", 397, 8);
            $$renderer3.push(`Filter ${$.escape(column.header)}</span>`);
            $.pop_element();
            $$renderer3.push(` `);
            Input($$renderer3, {
              type: "search",
              "aria-label": `Filter ${column.header}`,
              placeholder: column.filterPlaceholder,
              value: activeFilters()[column.key] ?? "",
              oninput: (event) => setFilters(column.key, event.currentTarget.value)
            });
            $$renderer3.push(`<!----></label>`);
            $.pop_element();
          }
          $$renderer3.push(`<!--]--> `);
          if (columnVisibility) {
            $$renderer3.push(`<!--[0--><details class="relative text-sm [&amp;:not([open])>fieldset]:hidden" data-column-visibility="">`);
            $.push_element($$renderer3, "details", 409, 4);
            $$renderer3.push(`<summary class="inline-flex h-[var(--reddb-spatial-control-height-md)] cursor-pointer list-none items-center rounded-md border border-control-edge px-[var(--reddb-spatial-inset-md)] text-foreground hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">`);
            $.push_element($$renderer3, "summary", 412, 6);
            $$renderer3.push(`Column visibility</summary>`);
            $.pop_element();
            $$renderer3.push(` <fieldset class="absolute z-10 grid min-w-max gap-[var(--reddb-spatial-gap-sm)] rounded-md border border-elevation-overlay-border bg-elevation-overlay-surface p-[var(--reddb-spatial-inset-sm)] text-elevation-overlay-foreground shadow-elevation-overlay">`);
            $.push_element($$renderer3, "fieldset", 415, 6);
            $$renderer3.push(`<legend class="sr-only">`);
            $.push_element($$renderer3, "legend", 418, 8);
            $$renderer3.push(`Visible columns</legend>`);
            $.pop_element();
            $$renderer3.push(` <!--[-->`);
            const each_array_1 = $.ensure_array_like(columns);
            for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
              let column = each_array_1[$$index_1];
              Checkbox($$renderer3, {
                label: column.header,
                "aria-label": `Show ${column.header} column`,
                checked: visibility[column.key] !== false,
                disabled: visibility[column.key] !== false && visibleColumns().length === 1,
                oncheckedchange: () => toggleColumn(column.key)
              });
            }
            $$renderer3.push(`<!--]--></fieldset>`);
            $.pop_element();
            $$renderer3.push(`</details>`);
            $.pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--> `);
          if (actions) {
            $$renderer3.push(`<!--[0--><div data-table-actions="" role="group"${$.attr("aria-label", `${caption} actions`)} class="ms-auto flex min-w-0 flex-wrap items-center gap-[var(--reddb-spatial-gap-sm)]">`);
            $.push_element($$renderer3, "div", 432, 6);
            actions($$renderer3, {
              rows: sortedRows(),
              pageRows: pagination().rows,
              selectedRow,
              changes: activeChanges(),
              filters: activeFilters(),
              sort: activeSort()
            });
            $$renderer3.push(`<!----></div>`);
            $.pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></div>`);
          $.pop_element();
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> <div data-table-scroll=""${$.attr("data-row-height", virtualize ? measuredRowHeight : void 0)} role="region"${$.attr("aria-label", `${caption} data`)} tabindex="0"${$.attr_class($.clsx(`${appearance.scroll} ${virtualize ? "relative" : ""}`.trim()))}${$.attr_style("", {
          "max-height": virtualize ? `${virtualize.viewportHeight}px` : void 0
        })}>`);
        $.push_element($$renderer3, "div", 440, 2);
        $$renderer3.push(`<table role="grid"${$.attr("aria-rowcount", pagination().rows.length + 1)}${$.attr("aria-colcount", visibleColumns().length)}${$.attr_class($.clsx(`w-full min-w-max border-collapse text-left text-sm ${className}`.trim()))} data-table="">`);
        $.push_element($$renderer3, "table", 450, 4);
        $$renderer3.push(`<caption${$.attr_class($.clsx(captionHidden ? "sr-only" : "caption-top px-[var(--reddb-spatial-inset-md)] pb-[var(--reddb-spatial-inset-sm)] text-left font-medium"))}>`);
        $.push_element($$renderer3, "caption", 458, 6);
        $$renderer3.push(`${$.escape(caption)}</caption>`);
        $.pop_element();
        $$renderer3.push(`<thead${$.attr_class($.clsx(appearance.header))}>`);
        $.push_element($$renderer3, "thead", 463, 6);
        $$renderer3.push(`<tr>`);
        $.push_element($$renderer3, "tr", 464, 8);
        $$renderer3.push(`<!--[-->`);
        const each_array_2 = $.ensure_array_like(visibleColumns());
        for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
          let column = each_array_2[$$index_2];
          $$renderer3.push(`<th scope="col"${$.attr("aria-sort", sortValue(column))}${$.attr("data-align", column.align ?? "start")}${$.attr_class($.clsx(`${appearance.head} px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-sm)] align-middle font-medium ${alignClass(column)}`.trim()))}>`);
          $.push_element($$renderer3, "th", 466, 12);
          if (column.sortable) {
            $$renderer3.push(`<!--[0--><button type="button"${$.attr_class($.clsx(quietControl({
              ink: "inherit",
              class: "-mx-[var(--reddb-spatial-gap-sm)] inline-flex min-h-[var(--reddb-spatial-control-height-sm)] items-center rounded-sm px-[var(--reddb-spatial-gap-sm)]"
            })))}>`);
            $.push_element($$renderer3, "button", 473, 16);
            $$renderer3.push(`${$.escape(column.header)}</button>`);
            $.pop_element();
          } else {
            $$renderer3.push(`<!--[-1-->${$.escape(column.header)}`);
          }
          $$renderer3.push(`<!--]--></th>`);
          $.pop_element();
        }
        $$renderer3.push(`<!--]--></tr>`);
        $.pop_element();
        $$renderer3.push(`</thead>`);
        $.pop_element();
        $$renderer3.push(`<tbody>`);
        $.push_element($$renderer3, "tbody", 488, 6);
        if (windowed().offsetTop > 0) {
          $$renderer3.push(`<!--[0--><tr aria-hidden="true">`);
          $.push_element($$renderer3, "tr", 490, 10);
          $$renderer3.push(`<td${$.attr("colspan", visibleColumns().length)}${$.attr_style("", { height: `${windowed().offsetTop}px` })}>`);
          $.push_element($$renderer3, "td", 491, 12);
          $$renderer3.push(`</td>`);
          $.pop_element();
          $$renderer3.push(`</tr>`);
          $.pop_element();
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]-->`);
        const each_array_3 = $.ensure_array_like(windowed().items);
        if (each_array_3.length !== 0) {
          $$renderer3.push("<!--[-->");
          for (let rowPosition = 0, $$length = each_array_3.length; rowPosition < $$length; rowPosition++) {
            let row = each_array_3[rowPosition];
            const dataIndex = pagination().start + windowed().start + rowPosition;
            const rowKeyValue = keyFor(row, dataIndex);
            const rowSelected = selectable() && selectedRow !== null && selectedRow === rowKeyValue;
            $$renderer3.push(`<tr data-table-row=""${$.attr("data-table-row-selected", rowSelected ? "" : void 0)}${$.attr("aria-rowindex", dataIndex + 2)}${$.attr("aria-selected", selectable() ? rowSelected : void 0)}${$.attr_class($.clsx(`${appearance.row} ${selectable() ? "cursor-pointer" : ""} ${rowSelected ? "bg-foreground/10 font-medium" : "hover:bg-foreground/8"}`.trim()))}>`);
            $.push_element($$renderer3, "tr", 498, 10);
            $$renderer3.push(`<!--[-->`);
            const each_array_4 = $.ensure_array_like(visibleColumns());
            for (let columnPosition = 0, $$length2 = each_array_4.length; columnPosition < $$length2; columnPosition++) {
              let column = each_array_4[columnPosition];
              const original = row[column.key];
              const value = valueWithChanges(original, activeChanges(), rowKeyValue, column.key);
              $$renderer3.push(`<td data-table-cell=""${$.attr("data-cell-row", rowPosition)}${$.attr("data-cell-column", columnPosition)}${$.attr("aria-colindex", columnPosition + 1)}${$.attr("aria-readonly", !canEdit(row, column))}${$.attr("data-align", column.align ?? "start")}${$.attr("tabindex", active.row === rowPosition && active.column === columnPosition ? 0 : -1)}${$.attr_class($.clsx(`${appearance.cell} px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-sm)] align-middle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus ${alignClass(column)}`.trim()))}>`);
              $.push_element($$renderer3, "td", 508, 14);
              if (editing?.rowKey === rowKeyValue && editing.columnKey === column.key) {
                $$renderer3.push("<!--[0-->");
                Input($$renderer3, {
                  "data-table-editor": true,
                  onclick: (event) => event.stopPropagation(),
                  "aria-label": `Edit ${column.header} for row ${dataIndex + 1}`,
                  value: editing.input,
                  oninput: (event) => {
                    if (editing) editing.input = event.currentTarget.value;
                  },
                  onkeydown: handleEditorKeydown,
                  onblur: () => finishEdit(true, false),
                  class: "h-[var(--reddb-spatial-control-height-sm)] w-full px-[var(--reddb-spatial-inset-sm)]",
                  get ref() {
                    return editor;
                  },
                  set ref($$value) {
                    editor = $$value;
                    $$settled = false;
                  }
                });
              } else if (hasChange(rowKeyValue, column.key)) {
                $$renderer3.push(`<!--[1--><span data-table-pending="">`);
                $.push_element($$renderer3, "span", 548, 18);
                $$renderer3.push(`${$.escape(textFor(column, value, row))}</span>`);
                $.pop_element();
              } else if (cell) {
                $$renderer3.push("<!--[2-->");
                cell($$renderer3, { row, column, value, text: textFor(column, value, row) });
                $$renderer3.push(`<!---->`);
              } else {
                $$renderer3.push(`<!--[-1-->${$.escape(textFor(column, value, row))}`);
              }
              $$renderer3.push(`<!--]--></td>`);
              $.pop_element();
            }
            $$renderer3.push(`<!--]--></tr>`);
            $.pop_element();
          }
        } else {
          $$renderer3.push(`<!--[!--><tr>`);
          $.push_element($$renderer3, "tr", 558, 10);
          $$renderer3.push(`<td${$.attr("colspan", visibleColumns().length)} data-table-empty="" class="px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-md)] text-center text-ink-muted">`);
          $.push_element($$renderer3, "td", 559, 12);
          if (empty) {
            $$renderer3.push("<!--[0-->");
            empty($$renderer3);
            $$renderer3.push(`<!---->`);
          } else {
            $$renderer3.push(`<!--[-1-->${$.escape(emptyMessage)}`);
          }
          $$renderer3.push(`<!--]--></td>`);
          $.pop_element();
          $$renderer3.push(`</tr>`);
          $.pop_element();
        }
        $$renderer3.push(`<!--]-->`);
        if (windowed().offsetBottom > 0) {
          $$renderer3.push(`<!--[0--><tr aria-hidden="true">`);
          $.push_element($$renderer3, "tr", 567, 10);
          $$renderer3.push(`<td${$.attr("colspan", visibleColumns().length)}${$.attr_style("", { height: `${windowed().offsetBottom}px` })}>`);
          $.push_element($$renderer3, "td", 568, 12);
          $$renderer3.push(`</td>`);
          $.pop_element();
          $$renderer3.push(`</tr>`);
          $.pop_element();
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></tbody>`);
        $.pop_element();
        $$renderer3.push(`</table>`);
        $.pop_element();
        $$renderer3.push(`</div>`);
        $.pop_element();
        $$renderer3.push(` `);
        if (pagination().pageCount > 1) {
          $$renderer3.push(`<!--[0--><nav${$.attr("aria-label", `${caption} pages`)} class="flex items-center justify-end gap-[var(--reddb-spatial-gap-md)] text-sm">`);
          $.push_element($$renderer3, "nav", 576, 4);
          Button($$renderer3, {
            variant: "secondary",
            size: "sm",
            disabled: pagination().page === 1,
            onclick: () => goToPage(pagination().page - 1),
            children: $.prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!---->Previous`);
            }),
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----> <span aria-live="polite">`);
          $.push_element($$renderer3, "span", 583, 6);
          $$renderer3.push(`Page ${$.escape(pagination().page)} of ${$.escape(pagination().pageCount)}</span>`);
          $.pop_element();
          $$renderer3.push(` `);
          Button($$renderer3, {
            variant: "secondary",
            size: "sm",
            disabled: pagination().page === pagination().pageCount,
            onclick: () => goToPage(pagination().page + 1),
            children: $.prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!---->Next`);
            }),
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----></nav>`);
          $.pop_element();
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></div>`);
        $.pop_element();
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
    },
    Table
  );
}
Table.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Table_default = Table;
export {
  applyChanges,
  Table_default as default,
  filterRows2 as filterRows,
  paginateRows2 as paginateRows,
  sortRows2 as sortRows,
  stageChange2 as stageChange,
  valueWithChanges2 as valueWithChanges,
  virtualWindow2 as virtualWindow
};
