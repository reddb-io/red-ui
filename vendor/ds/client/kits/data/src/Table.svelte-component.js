import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Button, Checkbox, Input } from "@reddb-io/design-system/base";
import { tick } from "svelte";
import { quietControl, warnDeprecated } from "@reddb-io/design-system/base";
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
var root = $.from_html(`<label class="grid gap-[var(--reddb-spatial-gap-sm)] text-sm font-medium"><span> </span> <!></label>`);
var root_1 = $.from_html(`<details class="relative text-sm [&amp;:not([open])>fieldset]:hidden" data-column-visibility=""><summary class="inline-flex h-[var(--reddb-spatial-control-height-md)] cursor-pointer list-none items-center rounded-md border border-control-edge px-[var(--reddb-spatial-inset-md)] text-foreground hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">Column visibility</summary> <fieldset class="absolute z-10 grid min-w-max gap-[var(--reddb-spatial-gap-sm)] rounded-md border border-elevation-overlay-border bg-elevation-overlay-surface p-[var(--reddb-spatial-inset-sm)] text-elevation-overlay-foreground shadow-elevation-overlay"><legend class="sr-only">Visible columns</legend> <!></fieldset></details>`);
var root_2 = $.from_html(`<div data-table-actions="" role="group" class="ms-auto flex min-w-0 flex-wrap items-center gap-[var(--reddb-spatial-gap-sm)]"><!></div>`);
var root_3 = $.from_html(`<div data-table-tools=""><!> <!> <!></div>`);
var root_4 = $.from_html(`<button type="button"> </button>`);
var root_5 = $.from_html(`<th scope="col"><!></th>`);
var root_6 = $.from_html(`<tr aria-hidden="true"><td></td></tr>`);
var root_7 = $.from_html(`<span data-table-pending=""> </span>`);
var root_8 = $.from_html(`<td data-table-cell=""><!></td>`);
var root_9 = $.from_html(`<tr data-table-row=""></tr>`);
var root_10 = $.from_html(`<tr><td data-table-empty="" class="px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-md)] text-center text-ink-muted"><!></td></tr>`);
var root_11 = $.from_html(`<nav class="flex items-center justify-end gap-[var(--reddb-spatial-gap-md)] text-sm"><!> <span aria-live="polite"> </span> <!></nav>`);
var root_12 = $.from_html(`<div data-data-table=""><!> <div data-table-scroll="" role="region" tabindex="0"><table role="grid" data-table=""><caption> </caption><thead><tr></tr></thead><tbody><!><!><!></tbody></table></div> <!></div>`);
function Table($$anchor, $$props) {
  $.push($$props, true);
  let editable = $.prop($$props, "editable", 3, false), pageSize = $.prop($$props, "pageSize", 3, 25), virtualize = $.prop($$props, "virtualize", 3, false), captionHidden = $.prop($$props, "captionHidden", 3, false), columnVisibility = $.prop($$props, "columnVisibility", 3, true), emptyMessage = $.prop($$props, "emptyMessage", 3, "No rows"), selectedRow = $.prop($$props, "selectedRow", 3, null), className = $.prop($$props, "class", 3, ""), containerClass = $.prop($$props, "containerClass", 3, "");
  $.user_effect(() => {
    if ($$props.onChanges) warnDeprecated("Table", "onChanges", "onchangeschange");
    if ($$props.onSort) warnDeprecated("Table", "onSort", "onsortchange");
    if ($$props.onFilters) warnDeprecated("Table", "onFilters", "onfilterschange");
    if ($$props.onPage) warnDeprecated("Table", "onPage", "onpagechange");
    if ($$props.onRowSelect) warnDeprecated("Table", "onRowSelect", "onselect");
  });
  function reportPage(page) {
    $$props.onpagechange?.(page);
    $$props.onPage?.(page);
  }
  let localChanges = $.state($.proxy([]));
  let localSort = $.state(null);
  let localFilters = $.state($.proxy({}));
  let localPage = $.state(1);
  let visibility = $.state($.proxy({}));
  let scrollTop = $.state(0);
  let measuredRowHeight = $.state(void 0);
  let active = $.state($.proxy({ row: 0, column: 0 }));
  let grid = $.state(void 0);
  let editor = $.state(void 0);
  let editing = $.state(null);
  const activeChanges = $.derived(() => $$props.changes ?? $.get(localChanges));
  const activeSort = $.derived(() => $$props.sort === void 0 ? $.get(localSort) : $$props.sort);
  const activeFilters = $.derived(() => $$props.filters ?? $.get(localFilters));
  const requestedPage = $.derived(() => $$props.page ?? $.get(localPage));
  const visibleColumns = $.derived(() => $$props.columns.filter((column) => $.get(visibility)[column.key] !== false));
  const filteredRows = $.derived(() => filterRows($$props.rows, $$props.columns, $.get(activeFilters)));
  const sortedRows = $.derived(() => sortRows($.get(filteredRows), $$props.columns, $.get(activeSort)));
  const pagination = $.derived(() => paginateRows($.get(sortedRows), { page: $.get(requestedPage), pageSize: pageSize() }));
  const windowed = $.derived(() => virtualize() ? virtualWindow($.get(pagination).rows, {
    ...virtualize(),
    rowHeight: $.get(measuredRowHeight) ?? virtualize().rowHeight,
    scrollTop: $.get(scrollTop)
  }) : {
    items: $.get(pagination).rows,
    start: 0,
    end: $.get(pagination).rows.length,
    offsetTop: 0,
    offsetBottom: 0,
    totalHeight: $.get(pagination).rows.length
  });
  function keyFor(row, index) {
    if (typeof $$props.rowKey === "function") return $$props.rowKey(row, index);
    if (typeof $$props.rowKey === "string") {
      const value = row[$$props.rowKey];
      if (typeof value === "string" || typeof value === "number") return value;
    }
    return index;
  }
  const filterableColumns = $.derived(() => $$props.columns.filter((column) => column.filterable));
  const selectable = $.derived(() => $$props.onselect !== void 0 || $$props.onRowSelect !== void 0);
  function selectRow(row, rowPosition) {
    const key = keyFor(row, $.get(pagination).start + $.get(windowed).start + rowPosition);
    $$props.onselect?.(key, row);
    $$props.onRowSelect?.(key, row);
  }
  function textFor(column, value, row) {
    return column.format ? column.format(value, row) : String(value ?? "");
  }
  function canEdit(row, column) {
    if (column.editable !== true) return false;
    return typeof editable() === "function" ? editable()(row, column) : editable();
  }
  function hasChange(rowKeyValue, columnKey) {
    return $.get(activeChanges).some((change) => change.rowKey === rowKeyValue && change.columnKey === columnKey);
  }
  function setFilters(columnKey, query) {
    const next = { ...$.get(activeFilters), [columnKey]: query };
    $.set(localFilters, next, true);
    $.set(localPage, 1);
    $$props.onfilterschange?.(next);
    $$props.onFilters?.(next);
    if ($$props.page !== void 0) reportPage(1);
  }
  function toggleColumn(columnKey) {
    $.set(
      visibility,
      {
        ...$.get(visibility),
        [columnKey]: $.get(visibility)[columnKey] === false
      },
      true
    );
    $.set(
      active,
      {
        row: $.get(active).row,
        column: Math.min($.get(active).column, $.get(visibleColumns).length - 1)
      },
      true
    );
  }
  function toggleSort(column) {
    if (!column.sortable) return;
    let next;
    if ($.get(activeSort)?.key !== column.key) next = { key: column.key, direction: "ascending" };
    else if ($.get(activeSort).direction === "ascending") {
      next = { key: column.key, direction: "descending" };
    } else next = null;
    $.set(localSort, next, true);
    $.set(localPage, 1);
    $$props.onsortchange?.(next);
    $$props.onSort?.(next);
  }
  function sortValue(column) {
    return $.get(activeSort)?.key === column.key ? $.get(activeSort).direction : "none";
  }
  function focusCell(row, column) {
    const rowCount = $.get(windowed).items.length;
    if (rowCount === 0 || $.get(visibleColumns).length === 0) return;
    const next = {
      row: Math.min(rowCount - 1, Math.max(0, row)),
      column: Math.min($.get(visibleColumns).length - 1, Math.max(0, column))
    };
    $.set(active, next, true);
    $.get(grid)?.querySelector(`[data-cell-row="${next.row}"][data-cell-column="${next.column}"]`)?.focus();
  }
  function beginEdit(row, rowPosition, column, columnPosition, value) {
    if (!canEdit(row, column)) return;
    const dataIndex = $.get(pagination).start + $.get(windowed).start + rowPosition;
    $.set(
      editing,
      {
        rowKey: keyFor(row, dataIndex),
        columnKey: column.key,
        row,
        rowPosition,
        columnPosition,
        previous: row[column.key],
        input: textFor(column, value, row)
      },
      true
    );
    void tick().then(() => {
      $.get(editor)?.focus();
      $.get(editor)?.select();
    });
  }
  function finishEdit(commit, restoreFocus = true) {
    if (!$.get(editing)) return;
    const current = $.get(editing);
    if (commit) {
      const column = $$props.columns.find((candidate) => candidate.key === current.columnKey);
      let value = current.input;
      if (column.parse) value = column.parse(current.input, current.previous, current.row);
      else if (typeof current.previous === "number" && current.input.trim() !== "") {
        const numeric = Number(current.input);
        if (Number.isFinite(numeric)) value = numeric;
      }
      const next = stageChange($.get(activeChanges), {
        rowKey: current.rowKey,
        columnKey: current.columnKey,
        previous: current.previous,
        value
      });
      $.set(localChanges, next, true);
      $$props.onchangeschange?.(next);
      $$props.onChanges?.(next);
    }
    $.set(editing, null);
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
      destination = { row: rowPosition, column: $.get(visibleColumns).length - 1 };
    } else if (event.key === "Enter" || event.key === "F2") {
      if (canEdit(row, column)) {
        event.preventDefault();
        beginEdit(row, rowPosition, column, columnPosition, value);
      } else if (event.key === "Enter" && $.get(selectable)) {
        event.preventDefault();
        selectRow(row, rowPosition);
      }
      return;
    } else if (event.key === " " && $.get(selectable) && !canEdit(row, column)) {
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
  $.user_effect(() => {
    void $.get(windowed).start;
    if (!virtualize() || !$.get(grid) || typeof ResizeObserver === "undefined") return;
    const row = $.get(grid).querySelector("[data-table-row]");
    if (!row) return;
    const measure = () => {
      const height = row.getBoundingClientRect().height;
      if (height > 0) $.set(measuredRowHeight, height, true);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    return () => observer.disconnect();
  });
  function goToPage(page) {
    const next = Math.min($.get(pagination).pageCount, Math.max(1, page));
    $.set(localPage, next, true);
    $.set(active, { row: 0, column: 0 }, true);
    reportPage(next);
  }
  var div = root_12();
  var node = $.child(div);
  {
    var consequent_2 = ($$anchor2) => {
      var div_1 = root_3();
      var node_1 = $.child(div_1);
      $.each(node_1, 17, () => $.get(filterableColumns), (column) => column.key, ($$anchor3, column) => {
        var label = root();
        var span = $.child(label);
        var text = $.only_child(span);
        var node_2 = $.sibling(span, 2);
        {
          let $0 = $.derived(() => `Filter ${$.get(column).header}`);
          let $1 = $.derived(() => $.get(activeFilters)[$.get(column).key] ?? "");
          Input(node_2, {
            type: "search",
            get "aria-label"() {
              return $.get($0);
            },
            get placeholder() {
              return $.get(column).filterPlaceholder;
            },
            get value() {
              return $.get($1);
            },
            oninput: (event) => setFilters($.get(column).key, event.currentTarget.value)
          });
        }
        $.reset(label);
        $.template_effect(() => $.set_text(text, `Filter ${$.get(column).header ?? ""}`));
        $.append($$anchor3, label);
      });
      var node_3 = $.sibling(node_1, 2);
      {
        var consequent = ($$anchor3) => {
          var details = root_1();
          var fieldset = $.sibling($.child(details), 2);
          var node_4 = $.sibling($.child(fieldset), 2);
          $.each(node_4, 17, () => $$props.columns, (column) => column.key, ($$anchor4, column) => {
            {
              let $0 = $.derived(() => `Show ${$.get(column).header} column`);
              let $1 = $.derived(() => $.get(visibility)[$.get(column).key] !== false);
              let $2 = $.derived(() => $.get(visibility)[$.get(column).key] !== false && $.get(visibleColumns).length === 1);
              Checkbox($$anchor4, {
                get label() {
                  return $.get(column).header;
                },
                get "aria-label"() {
                  return $.get($0);
                },
                get checked() {
                  return $.get($1);
                },
                get disabled() {
                  return $.get($2);
                },
                oncheckedchange: () => toggleColumn($.get(column).key)
              });
            }
          });
          $.reset(fieldset);
          $.reset(details);
          $.append($$anchor3, details);
        };
        $.if(node_3, ($$render) => {
          if (columnVisibility()) $$render(consequent);
        });
      }
      var node_5 = $.sibling(node_3, 2);
      {
        var consequent_1 = ($$anchor3) => {
          var div_2 = root_2();
          var node_6 = $.child(div_2);
          $.snippet(node_6, () => $$props.actions, () => ({
            rows: $.get(sortedRows),
            pageRows: $.get(pagination).rows,
            selectedRow: selectedRow(),
            changes: $.get(activeChanges),
            filters: $.get(activeFilters),
            sort: $.get(activeSort)
          }));
          $.reset(div_2);
          $.template_effect(() => $.set_attribute(div_2, "aria-label", `${$$props.caption} actions`));
          $.append($$anchor3, div_2);
        };
        $.if(node_5, ($$render) => {
          if ($$props.actions) $$render(consequent_1);
        });
      }
      $.reset(div_1);
      $.template_effect(() => $.set_class(div_1, 1, $.clsx(appearance.tools)));
      $.append($$anchor2, div_1);
    };
    $.if(node, ($$render) => {
      if ($.get(filterableColumns).length > 0 || columnVisibility() || $$props.actions) $$render(consequent_2);
    });
  }
  var div_3 = $.sibling(node, 2);
  let styles;
  var table = $.child(div_3);
  var caption_1 = $.child(table);
  var text_1 = $.only_child(caption_1, true);
  var thead = $.sibling(caption_1);
  var tr = $.child(thead);
  $.each(tr, 21, () => $.get(visibleColumns), (column) => column.key, ($$anchor2, column) => {
    var th = root_5();
    var node_7 = $.child(th);
    {
      var consequent_3 = ($$anchor3) => {
        var button = root_4();
        var text_2 = $.only_child(button, true);
        $.template_effect(
          ($0) => {
            $.set_class(button, 1, $0);
            $.set_text(text_2, $.get(column).header);
          },
          [
            () => $.clsx(quietControl({
              ink: "inherit",
              class: "-mx-[var(--reddb-spatial-gap-sm)] inline-flex min-h-[var(--reddb-spatial-control-height-sm)] items-center rounded-sm px-[var(--reddb-spatial-gap-sm)]"
            }))
          ]
        );
        $.delegated("click", button, () => toggleSort($.get(column)));
        $.append($$anchor3, button);
      };
      var alternate = ($$anchor3) => {
        var text_3 = $.text();
        $.template_effect(() => $.set_text(text_3, $.get(column).header));
        $.append($$anchor3, text_3);
      };
      $.if(node_7, ($$render) => {
        if ($.get(column).sortable) $$render(consequent_3);
        else $$render(alternate, -1);
      });
    }
    $.reset(th);
    $.template_effect(
      ($0, $1) => {
        $.set_attribute(th, "aria-sort", $0);
        $.set_attribute(th, "data-align", $.get(column).align ?? "start");
        $.set_class(th, 1, $1);
      },
      [
        () => sortValue($.get(column)),
        () => $.clsx(`${appearance.head} px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-sm)] align-middle font-medium ${alignClass($.get(column))}`.trim())
      ]
    );
    $.append($$anchor2, th);
  });
  $.reset(tr);
  $.reset(thead);
  var tbody = $.sibling(thead);
  var node_8 = $.child(tbody);
  {
    var consequent_4 = ($$anchor2) => {
      var tr_1 = root_6();
      var td = $.child(tr_1);
      let styles_1;
      $.reset(tr_1);
      $.template_effect(() => {
        $.set_attribute(td, "colspan", $.get(visibleColumns).length);
        styles_1 = $.set_style(td, "", styles_1, { height: `${$.get(windowed).offsetTop}px` });
      });
      $.append($$anchor2, tr_1);
    };
    $.if(node_8, ($$render) => {
      if ($.get(windowed).offsetTop > 0) $$render(consequent_4);
    });
  }
  var node_9 = $.sibling(node_8);
  $.each(
    node_9,
    19,
    () => $.get(windowed).items,
    (row, rowPosition) => keyFor(row, $.get(pagination).start + $.get(windowed).start + rowPosition),
    ($$anchor2, row, rowPosition) => {
      const dataIndex = $.derived(() => $.get(pagination).start + $.get(windowed).start + $.get(rowPosition));
      const rowKeyValue = $.derived(() => keyFor($.get(row), $.get(dataIndex)));
      const rowSelected = $.derived(() => $.get(selectable) && selectedRow() !== null && selectedRow() === $.get(rowKeyValue));
      var tr_2 = root_9();
      $.each(tr_2, 23, () => $.get(visibleColumns), (column) => column.key, ($$anchor3, column, columnPosition) => {
        const original = $.derived(() => $.get(row)[$.get(column).key]);
        const value = $.derived(() => valueWithChanges($.get(original), $.get(activeChanges), $.get(rowKeyValue), $.get(column).key));
        var td_1 = root_8();
        var node_10 = $.child(td_1);
        {
          var consequent_5 = ($$anchor4) => {
            {
              let $0 = $.derived(() => `Edit ${$.get(column).header} for row ${$.get(dataIndex) + 1}`);
              Input($$anchor4, {
                "data-table-editor": true,
                onclick: (event) => event.stopPropagation(),
                get "aria-label"() {
                  return $.get($0);
                },
                get value() {
                  return $.get(editing).input;
                },
                oninput: (event) => {
                  if ($.get(editing)) $.get(editing).input = event.currentTarget.value;
                },
                onkeydown: handleEditorKeydown,
                onblur: () => finishEdit(true, false),
                class: "h-[var(--reddb-spatial-control-height-sm)] w-full px-[var(--reddb-spatial-inset-sm)]",
                get ref() {
                  return $.get(editor);
                },
                set ref($$value) {
                  $.set(editor, $$value, true);
                }
              });
            }
          };
          var consequent_6 = ($$anchor4) => {
            var span_1 = root_7();
            var text_4 = $.only_child(span_1, true);
            $.template_effect(($0) => $.set_text(text_4, $0), [() => textFor($.get(column), $.get(value), $.get(row))]);
            $.append($$anchor4, span_1);
          };
          var d = $.derived(() => hasChange($.get(rowKeyValue), $.get(column).key));
          var consequent_7 = ($$anchor4) => {
            var fragment_3 = $.comment();
            var node_11 = $.first_child(fragment_3);
            {
              let $0 = $.derived(() => ({
                row: $.get(row),
                column: $.get(column),
                value: $.get(value),
                text: textFor($.get(column), $.get(value), $.get(row))
              }));
              $.snippet(node_11, () => $$props.cell, () => $.get($0));
            }
            $.append($$anchor4, fragment_3);
          };
          var alternate_1 = ($$anchor4) => {
            var text_5 = $.text();
            $.template_effect(($0) => $.set_text(text_5, $0), [() => textFor($.get(column), $.get(value), $.get(row))]);
            $.append($$anchor4, text_5);
          };
          $.if(node_10, ($$render) => {
            if ($.get(editing)?.rowKey === $.get(rowKeyValue) && $.get(editing).columnKey === $.get(column).key) $$render(consequent_5);
            else if ($.get(d)) $$render(consequent_6, 1);
            else if ($$props.cell) $$render(consequent_7, 2);
            else $$render(alternate_1, -1);
          });
        }
        $.reset(td_1);
        $.template_effect(
          ($0, $1) => {
            $.set_attribute(td_1, "data-cell-row", $.get(rowPosition));
            $.set_attribute(td_1, "data-cell-column", $.get(columnPosition));
            $.set_attribute(td_1, "aria-colindex", $.get(columnPosition) + 1);
            $.set_attribute(td_1, "aria-readonly", $0);
            $.set_attribute(td_1, "data-align", $.get(column).align ?? "start");
            $.set_attribute(td_1, "tabindex", $.get(active).row === $.get(rowPosition) && $.get(active).column === $.get(columnPosition) ? 0 : -1);
            $.set_class(td_1, 1, $1);
          },
          [
            () => !canEdit($.get(row), $.get(column)),
            () => $.clsx(`${appearance.cell} px-[var(--reddb-spatial-inset-md)] py-[var(--reddb-spatial-inset-sm)] align-middle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus ${alignClass($.get(column))}`.trim())
          ]
        );
        $.delegated("click", td_1, (event) => {
          $.set(active, { row: $.get(rowPosition), column: $.get(columnPosition) }, true);
          event.currentTarget.focus();
          if (!canEdit($.get(row), $.get(column))) selectRow($.get(row), $.get(rowPosition));
        });
        $.delegated("dblclick", td_1, () => beginEdit($.get(row), $.get(rowPosition), $.get(column), $.get(columnPosition), $.get(value)));
        $.delegated("keydown", td_1, (event) => handleCellKeydown(event, $.get(row), $.get(rowPosition), $.get(column), $.get(columnPosition), $.get(value)));
        $.append($$anchor3, td_1);
      });
      $.reset(tr_2);
      $.template_effect(
        ($0) => {
          $.set_attribute(tr_2, "data-table-row-selected", $.get(rowSelected) ? "" : void 0);
          $.set_attribute(tr_2, "aria-rowindex", $.get(dataIndex) + 2);
          $.set_attribute(tr_2, "aria-selected", $.get(selectable) ? $.get(rowSelected) : void 0);
          $.set_class(tr_2, 1, $0);
        },
        [
          () => $.clsx(`${appearance.row} ${$.get(selectable) ? "cursor-pointer" : ""} ${$.get(rowSelected) ? "bg-foreground/10 font-medium" : "hover:bg-foreground/8"}`.trim())
        ]
      );
      $.append($$anchor2, tr_2);
    },
    ($$anchor2) => {
      var tr_3 = root_10();
      var td_2 = $.child(tr_3);
      var node_12 = $.child(td_2);
      {
        var consequent_8 = ($$anchor3) => {
          var fragment_5 = $.comment();
          var node_13 = $.first_child(fragment_5);
          $.snippet(node_13, () => $$props.empty);
          $.append($$anchor3, fragment_5);
        };
        var alternate_2 = ($$anchor3) => {
          var text_6 = $.text();
          $.template_effect(() => $.set_text(text_6, emptyMessage()));
          $.append($$anchor3, text_6);
        };
        $.if(node_12, ($$render) => {
          if ($$props.empty) $$render(consequent_8);
          else $$render(alternate_2, -1);
        });
      }
      $.reset(td_2);
      $.reset(tr_3);
      $.template_effect(() => $.set_attribute(td_2, "colspan", $.get(visibleColumns).length));
      $.append($$anchor2, tr_3);
    }
  );
  var node_14 = $.sibling(node_9);
  {
    var consequent_9 = ($$anchor2) => {
      var tr_4 = root_6();
      var td_3 = $.child(tr_4);
      let styles_2;
      $.reset(tr_4);
      $.template_effect(() => {
        $.set_attribute(td_3, "colspan", $.get(visibleColumns).length);
        styles_2 = $.set_style(td_3, "", styles_2, { height: `${$.get(windowed).offsetBottom}px` });
      });
      $.append($$anchor2, tr_4);
    };
    $.if(node_14, ($$render) => {
      if ($.get(windowed).offsetBottom > 0) $$render(consequent_9);
    });
  }
  $.reset(tbody);
  $.reset(table);
  $.bind_this(table, ($$value) => $.set(grid, $$value), () => $.get(grid));
  $.reset(div_3);
  var node_15 = $.sibling(div_3, 2);
  {
    var consequent_10 = ($$anchor2) => {
      var nav = root_11();
      var node_16 = $.child(nav);
      {
        let $0 = $.derived(() => $.get(pagination).page === 1);
        Button(node_16, {
          variant: "secondary",
          size: "sm",
          get disabled() {
            return $.get($0);
          },
          onclick: () => goToPage($.get(pagination).page - 1),
          children: ($$anchor3, $$slotProps) => {
            $.next();
            var text_7 = $.text("Previous");
            $.append($$anchor3, text_7);
          },
          $$slots: { default: true }
        });
      }
      var span_2 = $.sibling(node_16, 2);
      var text_8 = $.only_child(span_2);
      var node_17 = $.sibling(span_2, 2);
      {
        let $0 = $.derived(() => $.get(pagination).page === $.get(pagination).pageCount);
        Button(node_17, {
          variant: "secondary",
          size: "sm",
          get disabled() {
            return $.get($0);
          },
          onclick: () => goToPage($.get(pagination).page + 1),
          children: ($$anchor3, $$slotProps) => {
            $.next();
            var text_9 = $.text("Next");
            $.append($$anchor3, text_9);
          },
          $$slots: { default: true }
        });
      }
      $.reset(nav);
      $.template_effect(() => {
        $.set_attribute(nav, "aria-label", `${$$props.caption} pages`);
        $.set_text(text_8, `Page ${$.get(pagination).page ?? ""} of ${$.get(pagination).pageCount ?? ""}`);
      });
      $.append($$anchor2, nav);
    };
    $.if(node_15, ($$render) => {
      if ($.get(pagination).pageCount > 1) $$render(consequent_10);
    });
  }
  $.reset(div);
  $.template_effect(
    ($0, $1, $2) => {
      $.set_class(div, 1, $0);
      $.set_attribute(div_3, "data-row-height", virtualize() ? $.get(measuredRowHeight) : void 0);
      $.set_attribute(div_3, "aria-label", `${$$props.caption} data`);
      $.set_class(div_3, 1, $1);
      styles = $.set_style(div_3, "", styles, {
        "max-height": virtualize() ? `${virtualize().viewportHeight}px` : void 0
      });
      $.set_attribute(table, "aria-rowcount", $.get(pagination).rows.length + 1);
      $.set_attribute(table, "aria-colcount", $.get(visibleColumns).length);
      $.set_class(table, 1, $2);
      $.set_class(caption_1, 1, $.clsx(captionHidden() ? "sr-only" : "caption-top px-[var(--reddb-spatial-inset-md)] pb-[var(--reddb-spatial-inset-sm)] text-left font-medium"));
      $.set_text(text_1, $$props.caption);
      $.set_class(thead, 1, $.clsx(appearance.header));
    },
    [
      () => $.clsx(`${appearance.root} ${containerClass()}`.trim()),
      () => $.clsx(`${appearance.scroll} ${virtualize() ? "relative" : ""}`.trim()),
      () => $.clsx(`w-full min-w-max border-collapse text-left text-sm ${className()}`.trim())
    ]
  );
  $.event("scroll", div_3, (event) => $.set(scrollTop, event.currentTarget.scrollTop, true));
  $.append($$anchor, div);
  $.pop();
}
$.delegate(["click", "dblclick", "keydown"]);
export {
  applyChanges,
  Table as default,
  filterRows2 as filterRows,
  paginateRows2 as paginateRows,
  sortRows2 as sortRows,
  stageChange2 as stageChange,
  valueWithChanges2 as valueWithChanges,
  virtualWindow2 as virtualWindow
};
