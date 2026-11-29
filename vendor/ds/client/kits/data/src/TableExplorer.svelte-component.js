import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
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
var root_1 = $.from_html(`<p role="alert"> </p>`);
var root_2 = $.from_html(`<!><!><!>`, 1);
var root_3 = $.from_html(`<pre> </pre>`);
var root_4 = $.from_html(`<div><div><span>Columns</span><!><!><label>Limit <!></label></div> <div></div> <!></div>`);
var root_5 = $.from_html(`<label> <!></label>`);
var root_6 = $.from_html(`<div data-table-filters=""></div>`);
var root_7 = $.from_html(`<div data-renderer-empty="table" data-empty-reason="empty"><!></div>`);
var root_8 = $.from_html(`<span class="italic text-ink-muted">NULL</span>`);
var root_9 = $.from_html(`<span class="block max-w-prose truncate"> </span>`);
var root_10 = $.from_html(`<div data-renderer-empty="table" data-empty-reason="filtered"><!></div>`);
var root_11 = $.from_html(`<div><!> <button type="button" data-table-filter-toggle=""> </button> <!><span> </span></div> <!> <!> <!> <!> <p> </p>`, 1);
var root_12 = $.from_html(`<section data-table-explorer=""><!></section>`);
function TableExplorer($$anchor, $$props) {
  $.push($$props, true);
  let editable = $.prop($$props, "editable", 3, false), changes = $.prop($$props, "changes", 19, () => []), queryColumns = $.prop($$props, "queryColumns", 19, () => []), className = $.prop($$props, "class", 3, "");
  let filters = $.state($.proxy({}));
  let filtersOpen = $.state(false);
  let projectionOpen = $.state(false);
  let projection = $.state($.proxy({}));
  let limit = $.state(200);
  let busy = $.state(false);
  let queryError = $.state(null);
  let root;
  let controller;
  $.user_effect(() => {
    void $$props.context;
    controller?.abort();
    $.set(filters, {}, true);
    $.set(projection, {}, true);
    $.set(queryError, null);
    $.set(busy, false);
    return () => controller?.abort();
  });
  const visible = $.derived(() => filterTableRows($$props.rows, $.get(filters)));
  const gridColumns = $.derived(() => explorerTableColumns($$props.columns, $.get(visible)));
  const count = $.derived(() => Object.values($.get(filters)).filter((value) => value.trim()).length);
  const request = $.derived(() => tableQueryRequest(queryColumns().filter((key) => $.get(projection)[key] !== false), $.get(limit)));
  function reset() {
    controller?.abort();
    $.set(busy, false);
    $$props.onreset?.();
    clear();
    $.set(queryError, null);
  }
  function clear() {
    $.set(filters, {}, true);
    root.querySelector("[data-table-filter-toggle]")?.focus();
  }
  async function run() {
    if (!$$props.onquery || $.get(busy)) return;
    controller?.abort();
    const task = new AbortController();
    controller = task;
    $.set(busy, true);
    $.set(queryError, null);
    try {
      await $$props.onquery($.get(request), task.signal);
      if (!task.signal.aborted) $.set(filters, {}, true);
    } catch (cause) {
      if (!task.signal.aborted) $.set(queryError, cause instanceof Error ? cause.message : String(cause), true);
    } finally {
      if (controller === task && !task.signal.aborted) {
        $.set(busy, false);
        root.querySelector("[data-table-run-select]")?.focus();
      }
    }
  }
  function sourceKey(row) {
    return typeof $$props.rowKey === "function" ? $$props.rowKey(row, $$props.rows.indexOf(row)) : row[$$props.rowKey];
  }
  var section = root_12();
  var node = $.child(section);
  {
    var consequent = ($$anchor2) => {
      var p = root_1();
      var text_1 = $.only_child(p, true);
      $.template_effect(() => {
        $.set_class(p, 1, $.clsx(styles.detail));
        $.set_text(text_1, $$props.error);
      });
      $.append($$anchor2, p);
    };
    var alternate_2 = ($$anchor2) => {
      var fragment = root_11();
      var div = $.first_child(fragment);
      var node_1 = $.child(div);
      {
        var consequent_2 = ($$anchor3) => {
          var fragment_1 = root_2();
          var node_2 = $.first_child(fragment_1);
          Button(node_2, {
            get "aria-pressed"() {
              return $.get(projectionOpen);
            },
            onclick: () => $.set(projectionOpen, !$.get(projectionOpen)),
            children: ($$anchor4, $$slotProps) => {
              $.next();
              var text_2 = $.text("select");
              $.append($$anchor4, text_2);
            },
            $$slots: { default: true }
          });
          var node_3 = $.sibling(node_2);
          Button(node_3, {
            "data-table-run-select": true,
            get disabled() {
              return $.get(busy);
            },
            onclick: run,
            children: ($$anchor4, $$slotProps) => {
              $.next();
              var text_3 = $.text();
              $.template_effect(() => $.set_text(text_3, $.get(busy) ? "Running\u2026" : "run"));
              $.append($$anchor4, text_3);
            },
            $$slots: { default: true }
          });
          var node_4 = $.sibling(node_3);
          {
            var consequent_1 = ($$anchor4) => {
              Button($$anchor4, {
                onclick: reset,
                children: ($$anchor5, $$slotProps) => {
                  $.next();
                  var text_4 = $.text("reset");
                  $.append($$anchor5, text_4);
                },
                $$slots: { default: true }
              });
            };
            $.if(node_4, ($$render) => {
              if ($$props.onreset) $$render(consequent_1);
            });
          }
          $.append($$anchor3, fragment_1);
        };
        $.if(node_1, ($$render) => {
          if ($$props.onquery) $$render(consequent_2);
        });
      }
      var button = $.sibling(node_1, 2);
      var text_5 = $.only_child(button);
      var node_5 = $.sibling(button, 2);
      {
        var consequent_3 = ($$anchor3) => {
          Button($$anchor3, {
            title: "Clear all filters",
            onclick: clear,
            children: ($$anchor4, $$slotProps) => {
              $.next();
              var text_6 = $.text("clear");
              $.append($$anchor4, text_6);
            },
            $$slots: { default: true }
          });
        };
        $.if(node_5, ($$render) => {
          if ($.get(count)) $$render(consequent_3);
        });
      }
      var span = $.sibling(node_5);
      var text_7 = $.only_child(span);
      $.reset(div);
      var node_6 = $.sibling(div, 2);
      {
        var consequent_5 = ($$anchor3) => {
          var div_1 = root_4();
          var div_2 = $.child(div_1);
          var node_7 = $.sibling($.child(div_2));
          Button(node_7, {
            onclick: () => $.set(projection, {}, true),
            children: ($$anchor4, $$slotProps) => {
              $.next();
              var text_8 = $.text("all");
              $.append($$anchor4, text_8);
            },
            $$slots: { default: true }
          });
          var node_8 = $.sibling(node_7);
          Button(node_8, {
            onclick: () => $.set(projection, Object.fromEntries(queryColumns().map((key) => [key, false])), true),
            children: ($$anchor4, $$slotProps) => {
              $.next();
              var text_9 = $.text("none");
              $.append($$anchor4, text_9);
            },
            $$slots: { default: true }
          });
          var label_1 = $.sibling(node_8);
          var node_9 = $.sibling($.child(label_1));
          Input(node_9, {
            "aria-label": "Limit",
            type: "number",
            min: "1",
            max: "1000",
            get value() {
              return $.get(limit);
            },
            set value($$value) {
              $.set(limit, $$value, true);
            }
          });
          $.reset(label_1);
          $.reset(div_2);
          var div_3 = $.sibling(div_2, 2);
          $.each(div_3, 20, queryColumns, (key) => key, ($$anchor4, key) => {
            {
              let $0 = $.derived(() => $.get(projection)[key] !== false);
              Checkbox($$anchor4, {
                get label() {
                  return key;
                },
                get checked() {
                  return $.get($0);
                },
                oncheckedchange: (value) => $.set(projection, { ...$.get(projection), [key]: value }, true)
              });
            }
          });
          $.reset(div_3);
          var node_10 = $.sibling(div_3, 2);
          {
            var consequent_4 = ($$anchor4) => {
              var pre = root_3();
              var text_10 = $.only_child(pre, true);
              $.template_effect(
                ($0) => {
                  $.set_class(pre, 1, $.clsx(styles.value));
                  $.set_text(text_10, $0);
                },
                [() => $$props.describequery($.get(request))]
              );
              $.append($$anchor4, pre);
            };
            $.if(node_10, ($$render) => {
              if ($$props.describequery) $$render(consequent_4);
            });
          }
          $.reset(div_1);
          $.template_effect(() => {
            $.set_class(div_1, 1, $.clsx(styles.detail));
            $.set_class(div_2, 1, $.clsx(chrome.toolbar));
            $.set_class(div_3, 1, $.clsx(chrome.toolbar));
          });
          $.append($$anchor3, div_1);
        };
        $.if(node_6, ($$render) => {
          if ($.get(projectionOpen) && $$props.onquery) $$render(consequent_5);
        });
      }
      var node_11 = $.sibling(node_6, 2);
      {
        var consequent_6 = ($$anchor3) => {
          var p_1 = root_1();
          var text_11 = $.only_child(p_1, true);
          $.template_effect(() => {
            $.set_class(p_1, 1, $.clsx(styles.detail));
            $.set_text(text_11, $.get(queryError));
          });
          $.append($$anchor3, p_1);
        };
        $.if(node_11, ($$render) => {
          if ($.get(queryError)) $$render(consequent_6);
        });
      }
      var node_12 = $.sibling(node_11, 2);
      {
        var consequent_7 = ($$anchor3) => {
          var div_4 = root_6();
          $.each(div_4, 21, () => $$props.columns, (column) => column.key, ($$anchor4, column) => {
            var label_2 = root_5();
            var text_12 = $.child(label_2, true);
            var node_13 = $.sibling(text_12);
            {
              let $0 = $.derived(() => `Filter ${$.get(column).key}`);
              let $1 = $.derived(() => $.get(filters)[$.get(column).key] ?? "");
              Input(node_13, {
                get "aria-label"() {
                  return $.get($0);
                },
                get value() {
                  return $.get($1);
                },
                onvaluechange: (value) => $.set(filters, { ...$.get(filters), [$.get(column).key]: String(value ?? "") }, true)
              });
            }
            $.reset(label_2);
            $.template_effect(() => {
              $.set_class(label_2, 1, $.clsx(chrome.filter));
              $.set_text(text_12, $.get(column).header);
            });
            $.append($$anchor4, label_2);
          });
          $.reset(div_4);
          $.template_effect(() => $.set_class(div_4, 1, $.clsx(chrome.filters)));
          $.append($$anchor3, div_4);
        };
        $.if(node_12, ($$render) => {
          if ($.get(filtersOpen)) $$render(consequent_7);
        });
      }
      var node_14 = $.sibling(node_12, 2);
      {
        var consequent_9 = ($$anchor3) => {
          var div_5 = root_7();
          var node_15 = $.child(div_5);
          {
            const media = ($$anchor4) => {
              StateIllustration($$anchor4, {
                get art() {
                  return tableEmptyCompact;
                },
                size: "md"
              });
            };
            const actions = ($$anchor4) => {
              var fragment_7 = $.comment();
              var node_16 = $.first_child(fragment_7);
              {
                var consequent_8 = ($$anchor5) => {
                  Button($$anchor5, {
                    get disabled() {
                      return $.get(busy);
                    },
                    onclick: run,
                    children: ($$anchor6, $$slotProps) => {
                      $.next();
                      var text_13 = $.text("Run SELECT again");
                      $.append($$anchor6, text_13);
                    },
                    $$slots: { default: true }
                  });
                };
                $.if(node_16, ($$render) => {
                  if ($$props.onquery) $$render(consequent_8);
                });
              }
              $.append($$anchor4, fragment_7);
            };
            EmptyState(node_15, {
              title: "No rows returned",
              description: "This query returned no rows. Adjust the query or run it again.",
              bordered: false,
              media,
              actions,
              $$slots: { media: true, actions: true }
            });
          }
          $.reset(div_5);
          $.template_effect(() => $.set_class(div_5, 1, $.clsx(styles.detail)));
          $.append($$anchor3, div_5);
        };
        var alternate_1 = ($$anchor3) => {
          {
            const cell = ($$anchor4, $$arg0) => {
              let column = () => ($$arg0?.()).column;
              let value = () => ($$arg0?.()).value;
              let text = () => ($$arg0?.()).text;
              var fragment_10 = $.comment();
              var node_17 = $.first_child(fragment_10);
              {
                var consequent_10 = ($$anchor5) => {
                  var span_1 = root_8();
                  $.append($$anchor5, span_1);
                };
                var alternate = ($$anchor5) => {
                  var span_2 = root_9();
                  var text_14 = $.only_child(span_2, true);
                  $.template_effect(() => $.set_text(text_14, text()));
                  $.append($$anchor5, span_2);
                };
                $.if(node_17, ($$render) => {
                  if (column().key !== $.get(gridColumns)[0]?.key && value() == null) $$render(consequent_10);
                  else $$render(alternate, -1);
                });
              }
              $.append($$anchor4, fragment_10);
            };
            const empty = ($$anchor4) => {
              var div_6 = root_10();
              var node_18 = $.child(div_6);
              {
                const media = ($$anchor5) => {
                  StateIllustration($$anchor5, {
                    get art() {
                      return searchEmpty;
                    },
                    size: "sm"
                  });
                };
                const actions = ($$anchor5) => {
                  Button($$anchor5, {
                    onclick: clear,
                    children: ($$anchor6, $$slotProps) => {
                      $.next();
                      var text_15 = $.text("Clear filters");
                      $.append($$anchor6, text_15);
                    },
                    $$slots: { default: true }
                  });
                };
                EmptyState(node_18, {
                  title: "No rows match these filters",
                  description: "Clear the column filters to show the returned rows.",
                  bordered: false,
                  media,
                  actions,
                  $$slots: { media: true, actions: true }
                });
              }
              $.reset(div_6);
              $.append($$anchor4, div_6);
            };
            Table($$anchor3, {
              get caption() {
                return $$props.label;
              },
              class: "font-mono",
              get containerClass() {
                return chrome.grid;
              },
              captionHidden: true,
              get columns() {
                return $.get(gridColumns);
              },
              get rows() {
                return $.get(visible);
              },
              rowKey: sourceKey,
              get editable() {
                return editable();
              },
              get changes() {
                return changes();
              },
              get onchangeschange() {
                return $$props.onchangeschange;
              },
              pageSize: 80,
              columnVisibility: false,
              cell,
              empty,
              $$slots: { cell: true, empty: true }
            });
          }
        };
        $.if(node_14, ($$render) => {
          if (!$$props.rows.length) $$render(consequent_9);
          else $$render(alternate_1, -1);
        });
      }
      var p_2 = $.sibling(node_14, 2);
      var text_16 = $.only_child(p_2);
      $.template_effect(
        ($0) => {
          $.set_class(div, 1, $.clsx(chrome.toolbar));
          $.set_class(button, 1, $0);
          $.set_attribute(button, "aria-expanded", $.get(filtersOpen));
          $.set_attribute(button, "aria-pressed", $.get(filtersOpen));
          $.set_text(text_5, `filters${$.get(count) ? ` ${$.get(count)}` : ""}`);
          $.set_text(text_7, `${$.get(visible).length ?? ""} of ${$$props.total ?? $$props.rows.length ?? ""} rows`);
          $.set_class(p_2, 1, $.clsx(chrome.footer));
          $.set_text(text_16, `${$.get(visible).length ?? ""} of ${$$props.total ?? $$props.rows.length ?? ""} rows${$$props.context ? ` \xB7 ${$$props.context}` : ""}${$$props.identityLabel ? ` \xB7 ${$$props.identityLabel}` : ""}${editable() ? " \xB7 double-click or press Enter to stage an edit" : ""}`);
        },
        [
          () => $.clsx(quietControl({
            selected: $.get(filtersOpen),
            class: "min-h-[var(--reddb-spatial-control-height-sm)] rounded-sm border border-control-edge px-[var(--reddb-spatial-inset-sm)]"
          }))
        ]
      );
      $.delegated("click", button, () => $.set(filtersOpen, !$.get(filtersOpen)));
      $.append($$anchor2, fragment);
    };
    $.if(node, ($$render) => {
      if ($$props.error) $$render(consequent);
      else $$render(alternate_2, -1);
    });
  }
  $.reset(section);
  $.bind_this(section, ($$value) => root = $$value, () => root);
  $.template_effect(() => {
    $.set_attribute(section, "aria-label", $$props.label);
    $.set_class(section, 1, `${chrome.root} ${className()}`);
  });
  $.append($$anchor, section);
  $.pop();
}
$.delegate(["click"]);
export {
  TableExplorer as default
};
