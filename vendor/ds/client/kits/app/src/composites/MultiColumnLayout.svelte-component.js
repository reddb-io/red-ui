import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Stack } from "@reddb-io/design-system/base";
import { multiColumnLayout } from "./multi-column-layout.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "start",
  "children",
  "end",
  "gap",
  "class"
]);
var root = $.from_html(`<div><!> <!> <!></div>`);
function MultiColumnLayout($$anchor, $$props) {
  $.push($$props, true);
  let gap = $.prop($$props, "gap", 3, "layout-md"), rest = $.rest_props($$props, rest_excludes);
  const columns = $.derived(() => $$props.end ? "three" : "two");
  const slots = $.derived(() => multiColumnLayout({ columns: $.get(columns) }));
  var div = root();
  $.attribute_effect(
    div,
    ($0) => ({
      ...rest,
      "data-multi-column-layout": true,
      "data-columns": $.get(columns),
      class: $0
    }),
    [() => $.get(slots).root({ class: $$props.class })]
  );
  var node = $.child(div);
  {
    let $0 = $.derived(() => $.get(slots).column({ class: $.get(slots).start() }));
    Stack(node, {
      get gap() {
        return gap();
      },
      get class() {
        return $.get($0);
      },
      "data-column": "start",
      children: ($$anchor2, $$slotProps) => {
        var fragment = $.comment();
        var node_1 = $.first_child(fragment);
        $.snippet(node_1, () => $$props.start ?? $.noop);
        $.append($$anchor2, fragment);
      },
      $$slots: { default: true }
    });
  }
  var node_2 = $.sibling(node, 2);
  {
    let $0 = $.derived(() => $.get(slots).column({ class: $.get(slots).main() }));
    Stack(node_2, {
      get gap() {
        return gap();
      },
      get class() {
        return $.get($0);
      },
      "data-column": "main",
      children: ($$anchor2, $$slotProps) => {
        var fragment_1 = $.comment();
        var node_3 = $.first_child(fragment_1);
        $.snippet(node_3, () => $$props.children ?? $.noop);
        $.append($$anchor2, fragment_1);
      },
      $$slots: { default: true }
    });
  }
  var node_4 = $.sibling(node_2, 2);
  {
    var consequent = ($$anchor2) => {
      {
        let $0 = $.derived(() => $.get(slots).column({ class: $.get(slots).end() }));
        Stack($$anchor2, {
          get gap() {
            return gap();
          },
          get class() {
            return $.get($0);
          },
          "data-column": "end",
          children: ($$anchor3, $$slotProps) => {
            var fragment_3 = $.comment();
            var node_5 = $.first_child(fragment_3);
            $.snippet(node_5, () => $$props.end);
            $.append($$anchor3, fragment_3);
          },
          $$slots: { default: true }
        });
      }
    };
    $.if(node_4, ($$render) => {
      if ($$props.end) $$render(consequent);
    });
  }
  $.reset(div);
  $.append($$anchor, div);
  $.pop();
}
export {
  MultiColumnLayout as default
};
