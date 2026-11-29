import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { list } from "./list.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "ordered",
  "gap",
  "class",
  "children"
]);
var root = $.from_html(`<ol><!></ol>`);
var root_1 = $.from_html(`<ul><!></ul>`);
function List($$anchor, $$props) {
  $.push($$props, true);
  let ordered = $.prop($$props, "ordered", 3, false), gap = $.prop($$props, "gap", 3, "md"), rest = $.rest_props($$props, rest_excludes);
  var fragment = $.comment();
  var node = $.first_child(fragment);
  {
    var consequent = ($$anchor2) => {
      var ol = root();
      $.attribute_effect(ol, ($0) => ({ ...rest, "data-list": true, class: $0 }), [() => list({ gap: gap(), class: $$props.class })]);
      var node_1 = $.child(ol);
      $.snippet(node_1, () => $$props.children ?? $.noop);
      $.reset(ol);
      $.append($$anchor2, ol);
    };
    var alternate = ($$anchor2) => {
      var ul = root_1();
      $.attribute_effect(ul, ($0) => ({ ...rest, "data-list": true, class: $0 }), [() => list({ gap: gap(), class: $$props.class })]);
      var node_2 = $.child(ul);
      $.snippet(node_2, () => $$props.children ?? $.noop);
      $.reset(ul);
      $.append($$anchor2, ul);
    };
    $.if(node, ($$render) => {
      if (ordered()) $$render(consequent);
      else $$render(alternate, -1);
    });
  }
  $.append($$anchor, fragment);
  $.pop();
}
export {
  List as default
};
