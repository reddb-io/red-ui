import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Checkbox, Input, quietControl } from "@reddb-io/design-system/base";
import {
  explorerFields,
  filterExplorerEntries,
  formatExplorerValue,
  summarizeExplorerEntries
} from "./diff-explorer.js";
import { explorerClasses as styles } from "./diff-explorer.variants.js";
import {
  explorerFields as explorerFields2,
  filterExplorerEntries as filterExplorerEntries2,
  formatExplorerValue as formatExplorerValue2,
  summarizeExplorerEntries as summarizeExplorerEntries2
} from "./diff-explorer.js";
var root = $.from_html(`<p> </p>`);
var root_1 = $.from_html(`<button type="button">Clear filter</button>`);
var root_2 = $.from_html(`<span> </span>`);
var root_3 = $.from_html(`<p>No changes match the filter.</p>`);
var root_4 = $.from_html(`<pre> </pre>`);
var root_5 = $.from_html(`<button type="button"><span> </span><span> </span><!><!></button>`);
var root_6 = $.from_html(`<p>No changed fields in this row.</p>`);
var root_7 = $.from_html(`<tr><td> </td><th scope="row"> </th><td><pre> </pre></td><td><pre> </pre></td></tr>`);
var root_8 = $.from_html(`<div role="region" aria-label="Field comparison" tabindex="0" class="max-w-full shrink-0 overflow-x-auto"><table class="w-full min-w-max text-left"><caption class="sr-only">Field comparison</caption><thead><tr><th scope="col">Status</th><th scope="col">Field</th><th scope="col">Before</th><th scope="col">After</th></tr></thead><tbody></tbody></table></div>`);
var root_9 = $.from_html(`<!> <p> </p> <!>`, 1);
var root_10 = $.from_html(`<div role="region" aria-label="Change details" tabindex="0"><p> <!></p> <!> <!> <p>Full before</p><pre> </pre> <p>Full after</p><pre> </pre></div>`);
var root_11 = $.from_html(`<div><div role="region" aria-label="Changes" tabindex="0"></div> <!></div>`);
var root_12 = $.from_html(`<div><button type="button">Diff</button> <button type="button">Raw</button> <label>Filter <!></label> <!> <!> <!></div> <!>`, 1);
var root_13 = $.from_html(`<section data-diff-explorer=""><!></section>`);
function DiffExplorer($$anchor, $$props) {
  $.push($$props, true);
  let emptyLabel = $.prop($$props, "emptyLabel", 3, "No changes to inspect."), className = $.prop($$props, "class", 3, "");
  let mode = $.state("summary");
  let filter = $.state("");
  let filterInput = $.state(void 0);
  let selected = $.state(null);
  let showUnchanged = $.state(false);
  const filtered = $.derived(() => filterExplorerEntries($$props.entries, $.get(filter)));
  const summary = $.derived(() => summarizeExplorerEntries($$props.entries));
  const active = $.derived(() => $.get(filtered).find((entry) => entry.id === $.get(selected)) ?? $.get(filtered)[0] ?? null);
  const fields = $.derived(() => $.get(active) ? explorerFields($.get(active)) : []);
  const visible = $.derived(() => $.get(showUnchanged) ? $.get(fields) : $.get(fields).filter((field) => field.status !== "unchanged"));
  var section = root_13();
  var node = $.child(section);
  {
    var consequent = ($$anchor2) => {
      var p = root();
      var text = $.only_child(p, true);
      $.template_effect(() => {
        $.set_class(p, 1, $.clsx(styles.detail));
        $.set_text(text, emptyLabel());
      });
      $.append($$anchor2, p);
    };
    var alternate_2 = ($$anchor2) => {
      var fragment = root_12();
      var div = $.first_child(fragment);
      var button = $.child(div);
      var button_1 = $.sibling(button, 2);
      var label_1 = $.sibling(button_1, 2);
      var node_1 = $.sibling($.child(label_1));
      Input(node_1, {
        type: "search",
        "aria-label": "Filter",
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
      $.reset(label_1);
      var node_2 = $.sibling(label_1, 2);
      {
        var consequent_1 = ($$anchor3) => {
          var button_2 = root_1();
          $.template_effect(($0) => $.set_class(button_2, 1, $0), [
            () => $.clsx(quietControl({ class: "px-[var(--reddb-spatial-inset-sm)]" }))
          ]);
          $.delegated("click", button_2, () => {
            $.set(filter, "");
            $.get(filterInput)?.focus();
          });
          $.append($$anchor3, button_2);
        };
        $.if(node_2, ($$render) => {
          if ($.get(filter)) $$render(consequent_1);
        });
      }
      var node_3 = $.sibling(node_2, 2);
      $.each(node_3, 17, () => $.get(summary), ([change, count]) => change, ($$anchor3, $$item) => {
        var $$array = $.derived(() => $.to_array($.get($$item), 2));
        let change = () => $.get($$array)[0];
        let count = () => $.get($$array)[1];
        var span = root_2();
        var text_1 = $.only_child(span);
        $.template_effect(() => $.set_text(text_1, `${change() ?? ""} ${count() ?? ""}`));
        $.append($$anchor3, span);
      });
      var node_4 = $.sibling(node_3, 2);
      {
        var consequent_2 = ($$anchor3) => {
          var span_1 = root_2();
          var text_2 = $.only_child(span_1, true);
          $.template_effect(() => {
            $.set_class(span_1, 1, $.clsx(styles.muted));
            $.set_text(text_2, $$props.context);
          });
          $.append($$anchor3, span_1);
        };
        $.if(node_4, ($$render) => {
          if ($$props.context) $$render(consequent_2);
        });
      }
      $.reset(div);
      var node_5 = $.sibling(div, 2);
      {
        var consequent_3 = ($$anchor3) => {
          var p_1 = root_3();
          $.template_effect(() => $.set_class(p_1, 1, $.clsx(styles.detail)));
          $.append($$anchor3, p_1);
        };
        var consequent_4 = ($$anchor3) => {
          var pre = root_4();
          var text_3 = $.only_child(pre, true);
          $.template_effect(
            ($0) => {
              $.set_class(pre, 1, $.clsx(styles.raw));
              $.set_text(text_3, $0);
            },
            [
              () => formatExplorerValue($.get(filtered).map((entry) => entry.raw))
            ]
          );
          $.append($$anchor3, pre);
        };
        var alternate_1 = ($$anchor3) => {
          var div_1 = root_11();
          var div_2 = $.child(div_1);
          $.each(div_2, 21, () => $.get(filtered), (entry) => entry.id, ($$anchor4, entry) => {
            var button_3 = root_5();
            var span_2 = $.child(button_3);
            var text_4 = $.only_child(span_2, true);
            var span_3 = $.sibling(span_2);
            var text_5 = $.only_child(span_3, true);
            var node_6 = $.sibling(span_3);
            {
              var consequent_5 = ($$anchor5) => {
                var span_4 = root_2();
                var text_6 = $.only_child(span_4, true);
                $.template_effect(() => {
                  $.set_class(span_4, 1, $.clsx(styles.muted));
                  $.set_text(text_6, $.get(entry).group);
                });
                $.append($$anchor5, span_4);
              };
              $.if(node_6, ($$render) => {
                if ($.get(entry).group) $$render(consequent_5);
              });
            }
            var node_7 = $.sibling(node_6);
            {
              var consequent_6 = ($$anchor5) => {
                var span_5 = root_2();
                var text_7 = $.only_child(span_5, true);
                $.template_effect(() => $.set_text(text_7, $.get(entry).note));
                $.append($$anchor5, span_5);
              };
              $.if(node_7, ($$render) => {
                if ($.get(entry).note) $$render(consequent_6);
              });
            }
            $.reset(button_3);
            $.template_effect(
              ($0) => {
                $.set_class(button_3, 1, $0);
                $.set_attribute(button_3, "aria-pressed", $.get(active)?.id === $.get(entry).id);
                $.set_text(text_4, $.get(entry).change);
                $.set_text(text_5, $.get(entry).entityId ?? $.get(entry).id);
              },
              [
                () => $.clsx(quietControl({
                  selected: $.get(active)?.id === $.get(entry).id,
                  focus: "inset",
                  class: styles.row
                }))
              ]
            );
            $.delegated("click", button_3, () => $.set(selected, $.get(entry).id, true));
            $.append($$anchor4, button_3);
          });
          $.reset(div_2);
          var node_8 = $.sibling(div_2, 2);
          {
            var consequent_11 = ($$anchor4) => {
              var div_3 = root_10();
              var p_2 = $.child(div_3);
              var text_8 = $.child(p_2);
              var node_9 = $.sibling(text_8);
              {
                var consequent_7 = ($$anchor5) => {
                  var text_9 = $.text();
                  $.template_effect(() => $.set_text(text_9, `\xB7 ${$.get(active).group ?? ""}`));
                  $.append($$anchor5, text_9);
                };
                $.if(node_9, ($$render) => {
                  if ($.get(active).group) $$render(consequent_7);
                });
              }
              $.reset(p_2);
              var node_10 = $.sibling(p_2, 2);
              {
                var consequent_8 = ($$anchor5) => {
                  var p_3 = root();
                  var text_10 = $.only_child(p_3, true);
                  $.template_effect(() => $.set_text(text_10, $.get(active).note));
                  $.append($$anchor5, p_3);
                };
                $.if(node_10, ($$render) => {
                  if ($.get(active).note) $$render(consequent_8);
                });
              }
              var node_11 = $.sibling(node_10, 2);
              {
                var consequent_10 = ($$anchor5) => {
                  var fragment_2 = root_9();
                  var node_12 = $.first_child(fragment_2);
                  Checkbox(node_12, {
                    label: "Show unchanged fields",
                    get checked() {
                      return $.get(showUnchanged);
                    },
                    set checked($$value) {
                      $.set(showUnchanged, $$value, true);
                    }
                  });
                  var p_4 = $.sibling(node_12, 2);
                  var text_11 = $.only_child(p_4);
                  var node_13 = $.sibling(p_4, 2);
                  {
                    var consequent_9 = ($$anchor6) => {
                      var p_5 = root_6();
                      $.append($$anchor6, p_5);
                    };
                    var alternate = ($$anchor6) => {
                      var div_4 = root_8();
                      var table = $.child(div_4);
                      var thead = $.sibling($.child(table));
                      var tr = $.child(thead);
                      var th = $.child(tr);
                      var th_1 = $.sibling(th);
                      var th_2 = $.sibling(th_1);
                      var th_3 = $.sibling(th_2);
                      $.reset(tr);
                      $.reset(thead);
                      var tbody = $.sibling(thead);
                      $.each(tbody, 21, () => $.get(visible), (field) => field.field, ($$anchor7, field) => {
                        var tr_1 = root_7();
                        var td = $.child(tr_1);
                        var text_12 = $.only_child(td, true);
                        var th_4 = $.sibling(td);
                        var text_13 = $.only_child(th_4, true);
                        var td_1 = $.sibling(th_4);
                        var pre_1 = $.child(td_1);
                        var text_14 = $.only_child(pre_1, true);
                        $.reset(td_1);
                        var td_2 = $.sibling(td_1);
                        var pre_2 = $.child(td_2);
                        var text_15 = $.only_child(pre_2, true);
                        $.reset(td_2);
                        $.reset(tr_1);
                        $.template_effect(
                          ($0, $1) => {
                            $.set_class(td, 1, $.clsx(styles.cell));
                            $.set_text(text_12, $.get(field).status);
                            $.set_class(th_4, 1, $.clsx(styles.cell));
                            $.set_text(text_13, $.get(field).field);
                            $.set_class(td_1, 1, $.clsx(styles.cell));
                            $.set_class(pre_1, 1, $.clsx(styles.value));
                            $.set_text(text_14, $0);
                            $.set_class(td_2, 1, $.clsx(styles.cell));
                            $.set_class(pre_2, 1, $.clsx(styles.value));
                            $.set_text(text_15, $1);
                          },
                          [
                            () => formatExplorerValue($.get(field).before),
                            () => formatExplorerValue($.get(field).after)
                          ]
                        );
                        $.append($$anchor7, tr_1);
                      });
                      $.reset(tbody);
                      $.reset(table);
                      $.reset(div_4);
                      $.template_effect(() => {
                        $.set_class(th, 1, $.clsx(styles.cell));
                        $.set_class(th_1, 1, $.clsx(styles.cell));
                        $.set_class(th_2, 1, $.clsx(styles.cell));
                        $.set_class(th_3, 1, $.clsx(styles.cell));
                      });
                      $.append($$anchor6, div_4);
                    };
                    $.if(node_13, ($$render) => {
                      if ($.get(visible).length === 0) $$render(consequent_9);
                      else $$render(alternate, -1);
                    });
                  }
                  $.template_effect(() => $.set_text(text_11, `${$.get(visible).length ?? ""}/${$.get(fields).length ?? ""} fields`));
                  $.append($$anchor5, fragment_2);
                };
                $.if(node_11, ($$render) => {
                  if ($.get(fields).length > 0) $$render(consequent_10);
                });
              }
              var pre_3 = $.sibling(node_11, 3);
              var text_16 = $.only_child(pre_3, true);
              var pre_4 = $.sibling(pre_3, 3);
              var text_17 = $.only_child(pre_4, true);
              $.reset(div_3);
              $.template_effect(
                ($0, $1) => {
                  $.set_class(div_3, 1, $.clsx(styles.detail));
                  $.set_text(text_8, `${$.get(active).change ?? ""} \xB7 ${$.get(active).entityId ?? $.get(active).id ?? ""}`);
                  $.set_class(pre_3, 1, $.clsx(styles.value));
                  $.set_text(text_16, $0);
                  $.set_class(pre_4, 1, $.clsx(styles.value));
                  $.set_text(text_17, $1);
                },
                [
                  () => formatExplorerValue($.get(active).before),
                  () => formatExplorerValue($.get(active).after)
                ]
              );
              $.append($$anchor4, div_3);
            };
            $.if(node_8, ($$render) => {
              if ($.get(active)) $$render(consequent_11);
            });
          }
          $.reset(div_1);
          $.template_effect(() => {
            $.set_class(div_1, 1, $.clsx(styles.content));
            $.set_class(div_2, 1, $.clsx(styles.list));
          });
          $.append($$anchor3, div_1);
        };
        $.if(node_5, ($$render) => {
          if ($.get(filtered).length === 0) $$render(consequent_3);
          else if ($.get(mode) === "raw") $$render(consequent_4, 1);
          else $$render(alternate_1, -1);
        });
      }
      $.template_effect(
        ($0, $1) => {
          $.set_class(div, 1, $.clsx(styles.toolbar));
          $.set_class(button, 1, $0);
          $.set_attribute(button, "aria-pressed", $.get(mode) === "summary");
          $.set_class(button_1, 1, $1);
          $.set_attribute(button_1, "aria-pressed", $.get(mode) === "raw");
        },
        [
          () => $.clsx(quietControl({
            selected: $.get(mode) === "summary",
            class: "px-[var(--reddb-spatial-inset-sm)]"
          })),
          () => $.clsx(quietControl({
            selected: $.get(mode) === "raw",
            class: "px-[var(--reddb-spatial-inset-sm)]"
          }))
        ]
      );
      $.delegated("click", button, () => $.set(mode, "summary"));
      $.delegated("click", button_1, () => $.set(mode, "raw"));
      $.append($$anchor2, fragment);
    };
    $.if(node, ($$render) => {
      if ($$props.entries.length === 0) $$render(consequent);
      else $$render(alternate_2, -1);
    });
  }
  $.reset(section);
  $.template_effect(() => {
    $.set_attribute(section, "aria-label", $$props.label);
    $.set_class(section, 1, `@container ${styles.root} ${className()}`);
  });
  $.append($$anchor, section);
  $.pop();
}
$.delegate(["click"]);
export {
  DiffExplorer as default,
  explorerFields2 as explorerFields,
  filterExplorerEntries2 as filterExplorerEntries,
  formatExplorerValue2 as formatExplorerValue,
  summarizeExplorerEntries2 as summarizeExplorerEntries
};
