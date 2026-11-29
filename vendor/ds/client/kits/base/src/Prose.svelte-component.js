import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { prose } from "./prose.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "measure",
  "striped",
  "as",
  "class",
  "children"
]);
function Prose($$anchor, $$props) {
  $.push($$props, true);
  const measure = $.prop($$props, "measure", 3, "prose"), striped = $.prop($$props, "striped", 3, false), as = $.prop($$props, "as", 3, "div"), rest = $.rest_props($$props, rest_excludes);
  var fragment = $.comment();
  var node = $.first_child(fragment);
  $.element(node, as, false, ($$element, $$anchor2) => {
    $.attribute_effect(
      $$element,
      ($0) => ({
        ...rest,
        "data-prose": true,
        "data-prose-measure": measure(),
        class: $0
      }),
      [
        () => prose({ measure: measure(), striped: striped(), class: $$props.class })
      ]
    );
    var fragment_1 = $.comment();
    var node_1 = $.first_child(fragment_1);
    $.snippet(node_1, () => $$props.children ?? $.noop);
    $.append($$anchor2, fragment_1);
  });
  $.append($$anchor, fragment);
  $.pop();
}
export {
  Prose as default
};
