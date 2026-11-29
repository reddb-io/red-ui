import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { stack } from "./stack.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "gap",
  "direction",
  "align",
  "justify",
  "wrap",
  "class",
  "children"
]);
var root = $.from_html(`<div><!></div>`);
function Stack($$anchor, $$props) {
  $.push($$props, true);
  const gap = $.prop($$props, "gap", 3, "layout-md"), direction = $.prop($$props, "direction", 3, "column"), align = $.prop($$props, "align", 3, "stretch"), justify = $.prop($$props, "justify", 3, "start"), wrap = $.prop($$props, "wrap", 3, false), rest = $.rest_props($$props, rest_excludes);
  var div = root();
  $.attribute_effect(
    div,
    ($0) => ({
      ...rest,
      "data-stack": true,
      "data-stack-direction": direction(),
      class: $0
    }),
    [
      () => stack({
        gap: gap(),
        direction: direction(),
        align: align(),
        justify: justify(),
        wrap: wrap(),
        class: $$props.class
      })
    ]
  );
  var node = $.child(div);
  $.snippet(node, () => $$props.children ?? $.noop);
  $.reset(div);
  $.append($$anchor, div);
  $.pop();
}
export {
  Stack as default
};
