import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { container } from "./container.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "size",
  "class",
  "children"
]);
var root = $.from_html(`<div><!></div>`);
function Container($$anchor, $$props) {
  $.push($$props, true);
  const size = $.prop($$props, "size", 3, "wide"), rest = $.rest_props($$props, rest_excludes);
  var div = root();
  $.attribute_effect(
    div,
    ($0) => ({
      ...rest,
      "data-container": true,
      "data-container-size": size(),
      class: $0
    }),
    [() => container({ size: size(), class: $$props.class })]
  );
  var node = $.child(div);
  $.snippet(node, () => $$props.children ?? $.noop);
  $.reset(div);
  $.append($$anchor, div);
  $.pop();
}
export {
  Container as default
};
