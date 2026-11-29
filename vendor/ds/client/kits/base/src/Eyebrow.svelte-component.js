import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { eyebrow } from "./eyebrow.variants.js";
var rest_excludes = /* @__PURE__ */ new Set(["$$slots", "$$events", "$$legacy", "as", "class", "children"]);
function Eyebrow($$anchor, $$props) {
  $.push($$props, true);
  const as = $.prop($$props, "as", 3, "p"), rest = $.rest_props($$props, rest_excludes);
  var fragment = $.comment();
  var node = $.first_child(fragment);
  $.element(node, as, false, ($$element, $$anchor2) => {
    $.attribute_effect(
      $$element,
      ($0) => ({
        ...rest,
        "data-eyebrow": true,
        "data-type-role": "eyebrow",
        class: $0
      }),
      [() => eyebrow({ class: $$props.class })]
    );
    var fragment_1 = $.comment();
    var node_1 = $.first_child(fragment_1);
    $.snippet(node_1, () => $$props.children);
    $.append($$anchor2, fragment_1);
  });
  $.append($$anchor, fragment);
  $.pop();
}
export {
  Eyebrow as default
};
