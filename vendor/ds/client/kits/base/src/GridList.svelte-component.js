import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import List from "./List.svelte-component.js";
import { gridList } from "./grid-list.variants.js";
import { list as listAppearance } from "./list.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "columns",
  "gap",
  "list",
  "class",
  "children"
]);
var root = $.from_html(`<div><!></div>`);
function GridList($$anchor, $$props) {
  $.push($$props, true);
  let columns = $.prop($$props, "columns", 3, 1), gap = $.prop($$props, "gap", 3, "md"), list = $.prop($$props, "list", 3, true), rest = $.rest_props($$props, rest_excludes);
  var fragment = $.comment();
  var node = $.first_child(fragment);
  {
    var consequent = ($$anchor2) => {
      {
        let $0 = $.derived(() => gridList({ columns: columns(), class: $$props.class }));
        List($$anchor2, $.spread_props(() => rest, {
          "data-grid-list": true,
          get gap() {
            return gap();
          },
          get class() {
            return $.get($0);
          },
          children: ($$anchor3, $$slotProps) => {
            var fragment_2 = $.comment();
            var node_1 = $.first_child(fragment_2);
            $.snippet(node_1, () => $$props.children ?? $.noop);
            $.append($$anchor3, fragment_2);
          },
          $$slots: { default: true }
        }));
      }
    };
    var alternate = ($$anchor2) => {
      var div = root();
      $.attribute_effect(div, ($0) => ({ ...rest, "data-grid-list": true, class: $0 }), [
        () => listAppearance({
          gap: gap(),
          class: gridList({ columns: columns(), class: $$props.class })
        })
      ]);
      var node_2 = $.child(div);
      $.snippet(node_2, () => $$props.children ?? $.noop);
      $.reset(div);
      $.append($$anchor2, div);
    };
    $.if(node, ($$render) => {
      if (list()) $$render(consequent);
      else $$render(alternate, -1);
    });
  }
  $.append($$anchor, fragment);
  $.pop();
}
export {
  GridList as default
};
