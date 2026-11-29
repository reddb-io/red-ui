import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Button, Input, quietControl } from "@reddb-io/design-system/base";
import TreeView from "./TreeView.svelte-component.js";
import {
  filterKvEntries,
  kvTreeNodes,
  kvExpandedIds,
  kvEntryAt,
  materializeKvJson,
  formatValue
} from "./key-value-explorer.js";
import { explorerClasses as styles } from "./diff-explorer.variants.js";
var root = $.from_html(`<button type="button"> </button>`);
var root_1 = $.from_html(`<p> </p>`);
var root_2 = $.from_html(`<p>No keys match prefix.</p>`);
var root_3 = $.from_html(`<pre> </pre>`);
var root_4 = $.from_html(`<p> </p> <pre> </pre>`, 1);
var root_5 = $.from_html(`<p>Select a key to inspect its value.</p>`);
var root_6 = $.from_html(`<div><div role="region" aria-label="Keys" tabindex="0"><!></div> <div role="region" aria-label="Value" tabindex="0"><!></div></div>`);
var root_7 = $.from_html(`<section data-key-value-explorer=""><div><!> <label>Key prefix <!></label> <!> <span> </span></div> <!></section>`);
function KeyValueExplorer($$anchor, $$props) {
  $.push($$props, true);
  let emptyLabel = $.prop($$props, "emptyLabel", 3, "No keys to inspect."), className = $.prop($$props, "class", 3, "");
  let mode = $.state("tree");
  let prefix = $.state("");
  let selected = $.state(null);
  let input = $.state(void 0);
  let expanded = $.state(void 0);
  const filtered = $.derived(() => filterKvEntries($$props.entries, $.get(prefix)));
  const nodes = $.derived(() => kvTreeNodes($.get(filtered)));
  const active = $.derived(() => kvEntryAt($.get(filtered), $.get(selected)));
  const json = $.derived(() => materializeKvJson($$props.entries, $.get(prefix).trim()));
  var section = root_7();
  var div = $.child(section);
  var node = $.child(div);
  $.each(node, 16, () => ["tree", "json"], $.index, ($$anchor2, view) => {
    var button = root();
    var text = $.only_child(button, true);
    $.template_effect(
      ($0) => {
        $.set_attribute(button, "aria-pressed", $.get(mode) === view);
        $.set_class(button, 1, $0);
        $.set_text(text, view === "tree" ? "Tree" : "JSON");
      },
      [
        () => $.clsx(quietControl({
          selected: $.get(mode) === view,
          class: "px-[var(--reddb-spatial-inset-sm)]"
        }))
      ]
    );
    $.delegated("click", button, () => $.set(mode, view, true));
    $.append($$anchor2, button);
  });
  var label_1 = $.sibling(node, 2);
  var node_1 = $.sibling($.child(label_1));
  Input(node_1, {
    "aria-label": "Key prefix",
    get value() {
      return $.get(prefix);
    },
    set value($$value) {
      $.set(prefix, $$value, true);
    },
    get ref() {
      return $.get(input);
    },
    set ref($$value) {
      $.set(input, $$value, true);
    }
  });
  $.reset(label_1);
  var node_2 = $.sibling(label_1, 2);
  {
    var consequent = ($$anchor2) => {
      Button($$anchor2, {
        onclick: () => {
          $.set(prefix, "");
          $.get(input)?.focus();
        },
        children: ($$anchor3, $$slotProps) => {
          $.next();
          var text_1 = $.text("Clear prefix");
          $.append($$anchor3, text_1);
        },
        $$slots: { default: true }
      });
    };
    $.if(node_2, ($$render) => {
      if ($.get(prefix)) $$render(consequent);
    });
  }
  var span = $.sibling(node_2, 2);
  var text_2 = $.only_child(span);
  $.reset(div);
  var node_3 = $.sibling(div, 2);
  {
    var consequent_1 = ($$anchor2) => {
      var p = root_1();
      var text_3 = $.only_child(p, true);
      $.template_effect(() => {
        $.set_class(p, 1, $.clsx(styles.detail));
        $.set_text(text_3, emptyLabel());
      });
      $.append($$anchor2, p);
    };
    var consequent_2 = ($$anchor2) => {
      var p_1 = root_2();
      $.template_effect(() => $.set_class(p_1, 1, $.clsx(styles.detail)));
      $.append($$anchor2, p_1);
    };
    var consequent_3 = ($$anchor2) => {
      var pre = root_3();
      var text_4 = $.only_child(pre, true);
      $.template_effect(
        ($0) => {
          $.set_class(pre, 1, $.clsx(styles.raw));
          $.set_text(text_4, $0);
        },
        [() => JSON.stringify($.get(json), null, 2)]
      );
      $.append($$anchor2, pre);
    };
    var alternate_1 = ($$anchor2) => {
      var div_1 = root_6();
      var div_2 = $.child(div_1);
      var node_4 = $.child(div_2);
      {
        let $0 = $.derived(() => $.get(expanded) ?? kvExpandedIds($.get(nodes)));
        let $1 = $.derived(() => $.get(active) ? $.get(selected) : null);
        TreeView(node_4, {
          label: "Keys",
          get nodes() {
            return $.get(nodes);
          },
          get expanded() {
            return $.get($0);
          },
          onexpandedchange: (value) => $.set(expanded, value, true),
          get selected() {
            return $.get($1);
          },
          onselectedchange: (id) => $.set(selected, id, true),
          renamable: false,
          reorderable: false
        });
      }
      $.reset(div_2);
      var div_3 = $.sibling(div_2, 2);
      var node_5 = $.child(div_3);
      {
        var consequent_4 = ($$anchor3) => {
          var fragment_1 = root_4();
          var p_2 = $.first_child(fragment_1);
          var text_5 = $.only_child(p_2, true);
          var pre_1 = $.sibling(p_2, 2);
          var text_6 = $.only_child(pre_1, true);
          $.template_effect(
            ($0) => {
              $.set_text(text_5, $.get(active).key);
              $.set_class(pre_1, 1, $.clsx(styles.value));
              $.set_text(text_6, $0);
            },
            [() => formatValue($.get(active).value)]
          );
          $.append($$anchor3, fragment_1);
        };
        var alternate = ($$anchor3) => {
          var p_3 = root_5();
          $.append($$anchor3, p_3);
        };
        $.if(node_5, ($$render) => {
          if ($.get(active)) $$render(consequent_4);
          else $$render(alternate, -1);
        });
      }
      $.reset(div_3);
      $.reset(div_1);
      $.template_effect(() => {
        $.set_class(div_1, 1, $.clsx(styles.content));
        $.set_class(div_2, 1, $.clsx(styles.list));
        $.set_class(div_3, 1, $.clsx(styles.detail));
      });
      $.append($$anchor2, div_1);
    };
    $.if(node_3, ($$render) => {
      if (!$$props.entries.length) $$render(consequent_1);
      else if (!$.get(filtered).length) $$render(consequent_2, 1);
      else if ($.get(mode) === "json") $$render(consequent_3, 2);
      else $$render(alternate_1, -1);
    });
  }
  $.reset(section);
  $.template_effect(() => {
    $.set_attribute(section, "aria-label", $$props.label);
    $.set_class(section, 1, `@container ${styles.root} ${className()}`);
    $.set_class(div, 1, $.clsx(styles.toolbar));
    $.set_text(text_2, `${$.get(filtered).length ?? ""} of ${$$props.entries.length ?? ""} keys${$$props.context ? ` \xB7 ${$$props.context}` : ""}`);
  });
  $.append($$anchor, section);
  $.pop();
}
$.delegate(["click"]);
export {
  KeyValueExplorer as default
};
