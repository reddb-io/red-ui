import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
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
var root = $.from_html(`<button type="button"> </button>`);
var root_1 = $.from_html(`<label>Search text <!></label>`);
var root_2 = $.from_html(`<label>Query vector <!></label>`);
var root_3 = $.from_html(`<p>Search is not available for this dataset.</p>`);
var root_4 = $.from_html(`<p role="alert"> </p>`);
var root_5 = $.from_html(`<p> </p>`);
var root_6 = $.from_html(`<form><!> <!> <label>Limit <!></label> <!> <!> <!></form> <!> <!>`, 1);
var root_7 = $.from_html(`<button type="button"><span> </span><span> </span><span> </span></button>`);
var root_8 = $.from_html(`<dt class="text-ink-muted"> </dt> <dd> </dd>`, 1);
var root_9 = $.from_html(`<p> </p> <!> <dl></dl>`, 1);
var root_10 = $.from_html(`<div class="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-[var(--reddb-spatial-gap-md)]"><span></span> <div role="meter"><div></div></div> <span> </span></div>`);
var root_11 = $.from_html(`<p>Showing first 256 dimensions.</p>`);
var root_12 = $.from_html(`<p> </p> <!><!> <details><summary>Full coordinates</summary> <pre> </pre></details>`, 1);
var root_13 = $.from_html(`<p> </p> <!>`, 1);
var root_14 = $.from_html(`<div><div role="region" aria-label="Vectors" tabindex="0"></div> <div role="region" aria-label="Vector details" tabindex="0"><!></div></div>`);
var root_15 = $.from_html(`<section data-vector-explorer=""><div><!> <span> </span></div> <!> <div><!> <label>Filter vectors <!></label> <!><span> </span></div> <!></section>`);
function VectorExplorer($$anchor, $$props) {
  $.push($$props, true);
  let className = $.prop($$props, "class", 3, "");
  let surface = $.state("browse");
  let mode = $.state("metadata");
  let kind = $.state("text");
  let text = $.state("");
  let vector = $.state("");
  let limit = $.state(20);
  let filter = $.state("");
  let selected = $.state(null);
  let response = $.state(void 0);
  let busy = $.state(false);
  let error = $.state(null);
  let filterInput = $.state(void 0);
  let controller;
  $.user_effect(() => {
    void $$props.context;
    void $$props.rows;
    controller?.abort();
    $.set(response, void 0);
    $.set(busy, false);
    $.set(error, null);
    $.set(selected, null);
    return () => controller?.abort();
  });
  const incoming = $.derived(() => $.get(response) ?? $$props.searchResults);
  const visible = $.derived(() => filterVectorRows($.get(surface) === "search" ? $.get(incoming)?.rows ?? [] : $$props.rows, $.get(filter)));
  const active = $.derived(() => $.get(visible).find((row) => row.index === $.get(selected)) ?? $.get(visible)[0]);
  const scoreRows = $.derived(() => $.get(visible).map((row) => ({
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
    if (!$$props.onsearch) return;
    controller?.abort();
    const task = new AbortController();
    controller = task;
    $.set(error, null);
    $.set(busy, true);
    try {
      const request = vectorSearchRequest($.get(kind), $.get(kind) === "text" ? $.get(text) : $.get(vector), $.get(limit));
      const next = await $$props.onsearch(request, task.signal);
      if (task.signal.aborted) return;
      $.set(response, next, true);
      $.set(selected, null);
      $.set(mode, "metadata");
    } catch (cause) {
      if (!task.signal.aborted) $.set(error, cause instanceof Error ? cause.message : String(cause), true);
    } finally {
      if (controller === task && !task.signal.aborted) $.set(busy, false);
    }
  }
  var section = root_15();
  var div = $.child(section);
  var node = $.child(div);
  $.each(node, 16, () => ["browse", "search"], $.index, ($$anchor2, view) => {
    var button = root();
    var text_1 = $.only_child(button, true);
    $.template_effect(
      ($0) => {
        $.set_class(button, 1, $0);
        $.set_attribute(button, "aria-pressed", $.get(surface) === view);
        $.set_text(text_1, view);
      },
      [
        () => $.clsx(quietControl({
          selected: $.get(surface) === view,
          class: "px-[var(--reddb-spatial-inset-sm)]"
        }))
      ]
    );
    $.delegated("click", button, () => {
      $.set(surface, view, true);
      $.set(selected, null);
    });
    $.append($$anchor2, button);
  });
  var span = $.sibling(node, 2);
  var text_2 = $.only_child(span);
  $.reset(div);
  var node_1 = $.sibling(div, 2);
  {
    var consequent_5 = ($$anchor2) => {
      var fragment = root_6();
      var form = $.first_child(fragment);
      var node_2 = $.child(form);
      $.each(node_2, 16, () => ["text", "vector"], $.index, ($$anchor3, source) => {
        var button_1 = root();
        var text_3 = $.only_child(button_1, true);
        $.template_effect(
          ($0) => {
            $.set_class(button_1, 1, $0);
            $.set_attribute(button_1, "aria-pressed", $.get(kind) === source);
            $.set_text(text_3, source);
          },
          [
            () => $.clsx(quietControl({
              selected: $.get(kind) === source,
              class: "px-[var(--reddb-spatial-inset-sm)]"
            }))
          ]
        );
        $.delegated("click", button_1, () => $.set(kind, source, true));
        $.append($$anchor3, button_1);
      });
      var node_3 = $.sibling(node_2, 2);
      {
        var consequent = ($$anchor3) => {
          var label_1 = root_1();
          var node_4 = $.sibling($.child(label_1));
          Input(node_4, {
            "aria-label": "Search text",
            get value() {
              return $.get(text);
            },
            set value($$value) {
              $.set(text, $$value, true);
            }
          });
          $.reset(label_1);
          $.append($$anchor3, label_1);
        };
        var alternate = ($$anchor3) => {
          var label_2 = root_2();
          var node_5 = $.sibling($.child(label_2));
          Input(node_5, {
            "aria-label": "Query vector",
            get value() {
              return $.get(vector);
            },
            set value($$value) {
              $.set(vector, $$value, true);
            }
          });
          $.reset(label_2);
          $.append($$anchor3, label_2);
        };
        $.if(node_3, ($$render) => {
          if ($.get(kind) === "text") $$render(consequent);
          else $$render(alternate, -1);
        });
      }
      var label_3 = $.sibling(node_3, 2);
      var node_6 = $.sibling($.child(label_3));
      Input(node_6, {
        "aria-label": "Limit",
        type: "number",
        min: "1",
        max: "200",
        get value() {
          return $.get(limit);
        },
        set value($$value) {
          $.set(limit, $$value, true);
        }
      });
      $.reset(label_3);
      var node_7 = $.sibling(label_3, 2);
      {
        let $0 = $.derived(() => $.get(busy) || !$$props.onsearch);
        Button(node_7, {
          type: "submit",
          get disabled() {
            return $.get($0);
          },
          children: ($$anchor3, $$slotProps) => {
            $.next();
            var text_4 = $.text();
            $.template_effect(() => $.set_text(text_4, $.get(busy) ? "Searching\u2026" : "Run search"));
            $.append($$anchor3, text_4);
          },
          $$slots: { default: true }
        });
      }
      var node_8 = $.sibling(node_7, 2);
      {
        var consequent_1 = ($$anchor3) => {
          Button($$anchor3, {
            onclick: () => {
              controller?.abort();
              $.set(busy, false);
            },
            children: ($$anchor4, $$slotProps) => {
              $.next();
              var text_5 = $.text("Cancel search");
              $.append($$anchor4, text_5);
            },
            $$slots: { default: true }
          });
        };
        $.if(node_8, ($$render) => {
          if ($.get(busy)) $$render(consequent_1);
        });
      }
      var node_9 = $.sibling(node_8, 2);
      {
        var consequent_2 = ($$anchor3) => {
          var p = root_3();
          $.append($$anchor3, p);
        };
        $.if(node_9, ($$render) => {
          if (!$$props.onsearch) $$render(consequent_2);
        });
      }
      $.reset(form);
      var node_10 = $.sibling(form, 2);
      {
        var consequent_3 = ($$anchor3) => {
          var p_1 = root_4();
          var text_6 = $.only_child(p_1, true);
          $.template_effect(() => {
            $.set_class(p_1, 1, $.clsx(styles.detail));
            $.set_text(text_6, $.get(error));
          });
          $.append($$anchor3, p_1);
        };
        $.if(node_10, ($$render) => {
          if ($.get(error)) $$render(consequent_3);
        });
      }
      var node_11 = $.sibling(node_10, 2);
      {
        var consequent_4 = ($$anchor3) => {
          var p_2 = root_5();
          var text_7 = $.only_child(p_2, true);
          $.template_effect(() => {
            $.set_class(p_2, 1, $.clsx(styles.detail));
            $.set_text(text_7, $.get(incoming).note);
          });
          $.append($$anchor3, p_2);
        };
        $.if(node_11, ($$render) => {
          if ($.get(incoming)?.note) $$render(consequent_4);
        });
      }
      $.template_effect(() => $.set_class(form, 1, $.clsx(styles.toolbar)));
      $.event("submit", form, (event) => {
        event.preventDefault();
        void search();
      });
      $.append($$anchor2, fragment);
    };
    $.if(node_1, ($$render) => {
      if ($.get(surface) === "search") $$render(consequent_5);
    });
  }
  var div_1 = $.sibling(node_1, 2);
  var node_12 = $.child(div_1);
  $.each(node_12, 16, () => ["metadata", "vector", "scores"], $.index, ($$anchor2, view) => {
    var button_2 = root();
    var text_8 = $.only_child(button_2, true);
    $.template_effect(
      ($0) => {
        $.set_class(button_2, 1, $0);
        $.set_attribute(button_2, "aria-pressed", $.get(mode) === view);
        $.set_text(text_8, view);
      },
      [
        () => $.clsx(quietControl({
          selected: $.get(mode) === view,
          class: "px-[var(--reddb-spatial-inset-sm)]"
        }))
      ]
    );
    $.delegated("click", button_2, () => $.set(mode, view, true));
    $.append($$anchor2, button_2);
  });
  var label_4 = $.sibling(node_12, 2);
  var node_13 = $.sibling($.child(label_4));
  Input(node_13, {
    type: "search",
    "aria-label": "Filter vectors",
    get value() {
      return $.get(filter);
    },
    set value($$value) {
      $.set(filter, $$value, true);
    },
    get ref() {
      return $.get(filterInput);
    },
    set ref($$value) {
      $.set(filterInput, $$value, true);
    }
  });
  $.reset(label_4);
  var node_14 = $.sibling(label_4, 2);
  {
    var consequent_6 = ($$anchor2) => {
      Button($$anchor2, {
        onclick: () => {
          $.set(filter, "");
          $.get(filterInput)?.focus();
        },
        children: ($$anchor3, $$slotProps) => {
          $.next();
          var text_9 = $.text("Clear filter");
          $.append($$anchor3, text_9);
        },
        $$slots: { default: true }
      });
    };
    $.if(node_14, ($$render) => {
      if ($.get(filter)) $$render(consequent_6);
    });
  }
  var span_1 = $.sibling(node_14);
  var text_10 = $.only_child(span_1);
  $.reset(div_1);
  var node_15 = $.sibling(div_1, 2);
  {
    var consequent_7 = ($$anchor2) => {
      var p_3 = root_5();
      var text_11 = $.only_child(p_3, true);
      $.template_effect(() => {
        $.set_class(p_3, 1, $.clsx(styles.detail));
        $.set_text(text_11, $.get(filter) ? "No vectors match the filter." : $.get(surface) === "search" && !$.get(incoming) ? "No vector search has been run." : "No vector rows returned.");
      });
      $.append($$anchor2, p_3);
    };
    var consequent_8 = ($$anchor2) => {
      Table($$anchor2, {
        caption: "Vector scores",
        captionHidden: true,
        get columns() {
          return columns;
        },
        get rows() {
          return $.get(scoreRows);
        },
        rowKey: "index",
        pageSize: 80,
        columnVisibility: false
      });
    };
    var alternate_2 = ($$anchor2) => {
      var div_2 = root_14();
      var div_3 = $.child(div_2);
      $.each(div_3, 21, () => $.get(visible), (row) => row.index, ($$anchor3, row) => {
        var button_3 = root_7();
        var span_2 = $.child(button_3);
        var text_12 = $.only_child(span_2, true);
        var span_3 = $.sibling(span_2);
        var text_13 = $.only_child(span_3);
        var span_4 = $.sibling(span_3);
        var text_14 = $.only_child(span_4, true);
        $.reset(button_3);
        $.template_effect(
          ($0, $1) => {
            $.set_class(button_3, 1, $0);
            $.set_attribute(button_3, "aria-pressed", $.get(active)?.index === $.get(row).index);
            $.set_text(text_12, $.get(row).id);
            $.set_text(text_13, `${$.get(row).dimension ?? ""}d`);
            $.set_text(text_14, $1);
          },
          [
            () => $.clsx(quietControl({
              selected: $.get(active)?.index === $.get(row).index,
              focus: "inset",
              class: styles.row
            })),
            () => Object.entries($.get(row).metadata).slice(0, 3).map(([key, value]) => `${key}=${compactValue(value)}`).join(" \xB7 ")
          ]
        );
        $.delegated("click", button_3, () => $.set(selected, $.get(row).index, true));
        $.append($$anchor3, button_3);
      });
      $.reset(div_3);
      var div_4 = $.sibling(div_3, 2);
      var node_16 = $.child(div_4);
      {
        var consequent_13 = ($$anchor3) => {
          var fragment_5 = root_13();
          var p_4 = $.first_child(fragment_5);
          var text_15 = $.only_child(p_4);
          var node_17 = $.sibling(p_4, 2);
          {
            var consequent_10 = ($$anchor4) => {
              var fragment_6 = root_9();
              var p_5 = $.first_child(fragment_6);
              var text_16 = $.only_child(p_5);
              var node_18 = $.sibling(p_5, 2);
              {
                var consequent_9 = ($$anchor5) => {
                  var p_6 = root_5();
                  var text_17 = $.only_child(p_6);
                  $.template_effect(($0) => $.set_text(text_17, `${$0 ?? ""}: ${$.get(active).scalar ?? "n/a" ?? ""}`), [() => scalarLabel($.get(active))]);
                  $.append($$anchor5, p_6);
                };
                $.if(node_18, ($$render) => {
                  if ($.get(active).scalarColumn) $$render(consequent_9);
                });
              }
              var dl = $.sibling(node_18, 2);
              $.each(dl, 21, () => Object.entries($.get(active).metadata), $.index, ($$anchor5, $$item) => {
                var $$array = $.derived(() => $.to_array($.get($$item), 2));
                let key = () => $.get($$array)[0];
                let value = () => $.get($$array)[1];
                var fragment_7 = root_8();
                var dt = $.first_child(fragment_7);
                var text_18 = $.only_child(dt, true);
                var dd = $.sibling(dt, 2);
                var text_19 = $.only_child(dd, true);
                $.template_effect(
                  ($0) => {
                    $.set_text(text_18, key());
                    $.set_class(dd, 1, $.clsx(styles.value));
                    $.set_text(text_19, $0);
                  },
                  [() => compactValue(value())]
                );
                $.append($$anchor5, fragment_7);
              });
              $.reset(dl);
              $.template_effect(() => $.set_text(text_16, `coordinates: ${$.get(active).vector.length ? "returned" : "not returned"}${$.get(active).vectorColumn ? ` \xB7 ${$.get(active).vectorColumn}` : ""}`));
              $.append($$anchor4, fragment_6);
            };
            var consequent_11 = ($$anchor4) => {
              var p_7 = root_5();
              var text_20 = $.only_child(p_7);
              $.template_effect(() => $.set_text(text_20, `This result reports a ${$.get(active).dimension ?? ""}d vector, but the
              coordinate array was not returned.`));
              $.append($$anchor4, p_7);
            };
            var alternate_1 = ($$anchor4) => {
              var fragment_8 = root_12();
              var p_8 = $.first_child(fragment_8);
              var text_21 = $.only_child(p_8);
              var node_19 = $.sibling(p_8, 2);
              $.each(node_19, 17, () => $.get(active).vector.slice(0, 256), $.index, ($$anchor5, value, index) => {
                var div_5 = root_10();
                var span_5 = $.child(div_5);
                span_5.textContent = index;
                var div_6 = $.sibling(span_5, 2);
                $.set_attribute(div_6, "aria-valuemin", 0);
                $.set_attribute(div_6, "aria-valuemax", 100);
                $.set_attribute(div_6, "aria-label", `Coordinate ${index} magnitude`);
                var div_7 = $.child(div_6);
                let styles_1;
                $.reset(div_6);
                var span_6 = $.sibling(div_6, 2);
                var text_22 = $.only_child(span_6, true);
                $.reset(div_5);
                $.template_effect(
                  ($0, $1, $2) => {
                    $.set_class(div_6, 1, $.clsx(styles.coordinateTrack));
                    $.set_attribute(div_6, "aria-valuenow", $0);
                    $.set_class(div_7, 1, $.clsx(styles.coordinateBar));
                    styles_1 = $.set_style(div_7, "", styles_1, { width: $1 });
                    $.set_text(text_22, $2);
                  },
                  [
                    () => vectorCoordinatePercent($.get(value), $.get(active).vector),
                    () => `${vectorCoordinatePercent($.get(value), $.get(active).vector)}%`,
                    () => $.get(value).toFixed(5)
                  ]
                );
                $.append($$anchor5, div_5);
              });
              var node_20 = $.sibling(node_19);
              {
                var consequent_12 = ($$anchor5) => {
                  var p_9 = root_11();
                  $.append($$anchor5, p_9);
                };
                $.if(node_20, ($$render) => {
                  if ($.get(active).vector.length > 256) $$render(consequent_12);
                });
              }
              var details = $.sibling(node_20, 2);
              var pre = $.sibling($.child(details), 2);
              var text_23 = $.only_child(pre, true);
              $.reset(details);
              $.template_effect(
                ($0) => {
                  $.set_text(text_21, `${$.get(active).vector.length ?? ""} dimensions`);
                  $.set_class(pre, 1, $.clsx(styles.value));
                  $.set_text(text_23, $0);
                },
                [() => JSON.stringify($.get(active).vector)]
              );
              $.append($$anchor4, fragment_8);
            };
            $.if(node_17, ($$render) => {
              if ($.get(mode) === "metadata") $$render(consequent_10);
              else if (!$.get(active).vector.length) $$render(consequent_11, 1);
              else $$render(alternate_1, -1);
            });
          }
          $.template_effect(($0) => $.set_text(text_15, `${$.get(active).id ?? ""} \xB7 ${$.get(active).dimension ?? ""}d \xB7 magnitude ${$0 ?? ""}`), [
            () => $.get(active).vector.length ? vectorMagnitude($.get(active).vector).toFixed(6) : "n/a"
          ]);
          $.append($$anchor3, fragment_5);
        };
        $.if(node_16, ($$render) => {
          if ($.get(active)) $$render(consequent_13);
        });
      }
      $.reset(div_4);
      $.reset(div_2);
      $.template_effect(() => {
        $.set_class(div_2, 1, $.clsx(styles.content));
        $.set_class(div_3, 1, $.clsx(styles.list));
        $.set_class(div_4, 1, $.clsx(styles.detail));
      });
      $.append($$anchor2, div_2);
    };
    $.if(node_15, ($$render) => {
      if (!$.get(visible).length) $$render(consequent_7);
      else if ($.get(mode) === "scores") $$render(consequent_8, 1);
      else $$render(alternate_2, -1);
    });
  }
  $.reset(section);
  $.template_effect(
    ($0) => {
      $.set_attribute(section, "aria-label", $$props.label);
      $.set_class(section, 1, `@container ${styles.root} ${className()}`);
      $.set_class(div, 1, $.clsx(styles.toolbar));
      $.set_text(text_2, `${$0 ?? ""}d${$$props.context ? ` \xB7 ${$$props.context}` : ""}`);
      $.set_class(div_1, 1, $.clsx(styles.toolbar));
      $.set_text(text_10, `${$.get(visible).length ?? ""} rows`);
    },
    [
      () => $$props.rows.find((row) => row.dimension > 0)?.dimension ?? 0
    ]
  );
  $.append($$anchor, section);
  $.pop();
}
$.delegate(["click"]);
export {
  VectorExplorer as default
};
